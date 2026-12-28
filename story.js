import * as THREE from "./vendor/three.module.min.js";
import { W as QW, H as QH, QUOTES, drawQuote, fontsReady } from "./doc.js";

const root = document.getElementById("story");
const stage = root.querySelector(".stage");
const chapters = [...root.querySelectorAll(".ch")];
const dots = [...root.querySelectorAll(".dots i")];

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) start().catch(() => root.classList.remove("three"));

async function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  await fontsReady();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 12;
  const world = new THREE.Group();
  scene.add(world);

  /* ---------- paper and voice-note textures ---------- */
  const W = 600, H = 800;
  function canvas(draw) {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    draw(c.getContext("2d")); return c;
  }
  const round = (g, x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
  function text(g, str, x, y, font, color, align = "left") { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(str, x, y); }

  const quoteB = drawQuote(QUOTES.t);

  const bars = Array.from({ length: 29 }, (_, i) => 30 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * .45)) * 190);
  const voice = canvas(g => {
    round(g, 0, 100, W, 600, 56, "#E8F7EE");
    text(g, "Ngozi, tailor", 48, 188, "800 46px Manrope", "#063D23");
    text(g, "Voice note  0:14", 48, 234, "400 28px Noto", "#4B6355");
    bars.forEach((h, i) => round(g, 48 + i * 17.4, 380 - h / 2, 9, h, 5, "#0B7A3B"));
    ["“Madam, the ten", "gowns go be like", "five-fifty.”"].forEach((l, i) => text(g, l, 48, 545 + i * 56, "700 44px Noto", "#0E1F16"));
  });
  const reply = (lines, when) => canvas(g => {
    round(g, 0, 200, W, 400, 56, "#ffffff");
    text(g, "Madam Kemi", 48, 290, "800 46px Manrope", "#063D23");
    lines.forEach((l, i) => text(g, l, 48, 390 + i * 66, "700 48px Noto", "#0E1F16"));
    text(g, when, W - 48, 560, "400 28px Noto", "#4B6355", "right");
  });
  const okay = reply(["“Okay, no wahala.", "Start work.”"], "Saturday");
  const agreed = reply(["“I don see am.", "Make we start.”"], "Read");
  const memories = canvas(g => {
    const side = (y, who, said, sum, bg, ink) => {
      round(g, 0, y, W, 330, 40, bg);
      text(g, who, 48, y + 76, "700 34px Noto", ink);
      text(g, sum, 48, y + 195, "700 92px Noto", ink);
      text(g, said, 48, y + 270, "400 36px Noto", ink);
    };
    side(40, "Madam Kemi remembers", "“Na four-fifty you talk.”", "₦450,000", "#FFF0C2", "#3B2A00");
    side(430, "Ngozi remembers", "“I talk five-fifty!”", "₦550,000", "#E8F7EE", "#063D23");
  });

  function card(source, w = 3.6, h = 4.8) {
    const map = new THREE.CanvasTexture(source);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    world.add(m); return m;
  }
  const PW = 3.6, PH = PW * QH / QW;
  const vCard = card(voice), kCard = card(okay), mCard = card(memories), bCard = card(quoteB, PW, PH), rCard = card(agreed);

  /* the questions a bare price leaves behind */
  const doubts = [["Na per gown?", -2.2, 2.0], ["Lining dey inside?", 1.8, 0.45], ["Which beads?", -1.8, -2.4], ["Na which price?", 1.9, -1.7]].map(([s, x, y]) => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 112;
    const g = c.getContext("2d");
    round(g, 4, 4, 504, 104, 52, "#F4C542");
    text(g, s, 256, 70, "700 40px Noto", "#0E1F16", "center");
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false }));
    sp.userData = { x, y }; sp.renderOrder = 20; world.add(sp); return sp;
  });

  /* ---------- particles: the voice wave becomes the quotation ---------- */
  const px = quoteB.getContext("2d").getImageData(0, 0, QW, QH).data;
  const from = [], to = [], col = [], seed = [];
  for (let y = 6; y < QH; y += 11) for (let x = 6; x < QW; x += 11) {
    const k = (y * QW + x) * 4;
    if (px[k + 3] < 200) continue;
    const b = Math.floor(Math.random() * bars.length);
    from.push((48 + b * 17.4 + Math.random() * 9 - 300) / 600 * 3.6 * 1.35, (Math.random() - .5) * bars[b] / 800 * 4.8 * 1.6, (Math.random() - .5) * .3);
    to.push((x - QW / 2) / QW * PW, (QH / 2 - y) / QH * PH, 0);
    const white = px[k] > 235 && px[k + 1] > 235;
    col.push(white ? .72 : px[k] / 255, white ? .93 : Math.max(px[k + 1] / 255, .45), white ? .8 : px[k + 2] / 255);
    seed.push(Math.random());
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(from, 3));
  geo.setAttribute("aTo", new THREE.Float32BufferAttribute(to, 3));
  geo.setAttribute("aColor", new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  const pmat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { m: { value: 0 }, t: { value: 0 }, a: { value: 0 }, size: { value: 4 } },
    vertexShader: `attribute vec3 aTo,aColor;attribute float aSeed;uniform float m,t,size;varying vec3 c;
      void main(){float k=smoothstep(aSeed*.35,.65+aSeed*.35,m);vec3 p=mix(position,aTo,k);
      float s=sin(k*3.14159);float an=aSeed*6.283+t*.8+k*5.;
      p+=vec3(cos(an),sin(an*1.3),sin(an))*s*(.5+aSeed*1.6);
      p.y+=sin(t*6.+position.x*5.)*.12*(1.-k)*position.y*3.;
      c=mix(vec3(.36,.88,.54),aColor,k);
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=size*(12./-mv.z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float a;varying vec3 c;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(c,a);}`
  });
  const cloud = new THREE.Points(geo, pmat);
  cloud.frustumCulled = false; cloud.renderOrder = 5; world.add(cloud);

  const dust = new Float32Array(900).map((_, i) => (Math.random() - .5) * [30, 18, 14][i % 3]);
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const dustPts = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x5BE08A, size: .045, transparent: true, opacity: .5 }));
  scene.add(dustPts);

  /* ---------- timeline: [x, y, z, turn, scale, opacity] per chapter ---------- */
  const V = [[-2, .1, 0, .28, 1, 1], [0, 0, .6, 0, 1.12, 1], [0, 0, -5, 0, .6, 0], [0, 0, 0, 0, 1, 0], [0, 0, -5, 0, .5, 0]];
  const K = [[2.1, -.3, 0, -.28, .95, 1], [4.2, -.6, -5, -.7, .8, .1], [0, 0, -6, 0, .5, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 1, 0]];
  const M = [[0, 0, -6, 0, .5, 0], [0, 0, -6, 0, .5, 0], [0, 0, .8, 0, 1.12, 1], [4.5, 0, -7, -.6, .6, 0], [0, 0, -6, 0, .5, 0]];
  const B = [[0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 1, 0], [0, 0, .8, 0, 1.15, 1], [-2.1, -.05, .3, .24, 1.04, 1]];
  const R = [[5, 0, -3, -.6, .8, 0], [5, 0, -3, -.6, .8, 0], [5, 0, -3, -.6, .8, 0], [5, -.4, -2, -.6, .8, 0], [2.1, -.4, 0, -.24, .97, 1]];
  const clamp = v => Math.min(1, Math.max(0, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  function place(mesh, keys, u, bob, fade) {
    const i = Math.min(3, Math.floor(u)), f = smooth(.22, .82, u - i);
    const k = keys[i].map((v, n) => v + (keys[i + 1][n] - v) * f);
    mesh.position.set(k[0], k[1] + Math.sin(bob) * .07, k[2]);
    mesh.rotation.y = k[3] + Math.sin(bob * .6) * .03;
    mesh.scale.setScalar(k[4]);
    mesh.material.opacity = fade ?? k[5];
    mesh.visible = mesh.material.opacity > .01;
    mesh.renderOrder = Math.round(k[2] * 10);
  }

  let fit = 1;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const vh = 2 * 12 * Math.tan(THREE.MathUtils.degToRad(20)), vw = vh * camera.aspect;
    const wide = camera.aspect > 1.05;
    fit = wide ? Math.min(vw * .52 / 8.2, vh * .74 / 5.2) : Math.min(vw * .9 / 7.8, vh * .5 / 5.2);
    world.position.set(wide ? vw * .21 : 0, wide ? -.1 : vh * .17, 0);
    pmat.uniforms.size.value = Math.max(2, h * fit * 7 / 600 * 4.8 / 4.8 / vh * renderer.getPixelRatio() * .8);
    fit = Math.min(fit, 1.15);
  }

  let target = 0, u = 0, mx = 0, my = 0, running = false;
  const read = () => {
    const r = root.getBoundingClientRect();
    target = clamp(-(r.top - 68) / (r.height - stage.clientHeight)) * 4;
  };
  function frame(ms) {
    if (!running) return;
    const t = ms / 1000;
    u += (target - u) * .09;
    const narrow = camera.aspect <= 1.05;
    // on tall screens a lone card can be larger than a pair
    const solo = narrow ? smooth(.3, .9, u) * (1 - smooth(3.3, 3.9, u)) : 0;
    world.scale.setScalar(fit * (1 + solo * .45));
    place(vCard, V, u, t * 1.3);
    place(kCard, K, u, t * 1.1 + 2);
    place(mCard, M, u, t * .9 + 1);
    place(rCard, R, u, t * 1.4 + 3);
    place(bCard, B, u, t * 1.2 + 4, smooth(2.82, 3.0, u));
    const d = smooth(.55, .95, u) * (1 - smooth(1.3, 1.65, u));
    doubts.forEach((s, i) => {
      s.visible = d > .01; s.material.opacity = d;
      const sx = s.userData.x * (narrow ? .42 : 1);
      s.position.set(sx * (.6 + d * .4), s.userData.y + Math.sin(t * 1.5 + i) * .12, 1.6);
      const k = narrow ? .72 : .92;
      s.scale.set(2.5 * d * k + .01, .55 * d * k + .01, 1);
    });
    pmat.uniforms.m.value = smooth(2.38, 2.95, u);
    pmat.uniforms.a.value = smooth(2.18, 2.4, u) * (1 - smooth(2.9, 3.08, u));
    pmat.uniforms.t.value = t;
    cloud.visible = pmat.uniforms.a.value > .01;
    cloud.position.set(0, 0, .85); cloud.scale.setScalar(1.15);
    dustPts.rotation.y = t * .015 + u * .12;
    dustPts.position.y = u * .35;
    camera.position.x += (mx * .5 - camera.position.x) * .05;
    camera.position.y += (-my * .35 - camera.position.y) * .05;
    camera.lookAt(0, 0, 0);
    chapters.forEach((c, i) => {
      const o = 1 - smooth(.3, .58, Math.abs(u - i));
      c.style.opacity = o; c.style.transform = `translateY(${(i - u) * 36}px)`;
      c.style.visibility = o < .03 ? "hidden" : "visible";
    });
    dots.forEach((dot, i) => dot.classList.toggle("on", i === Math.round(u)));
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  root.classList.add("three");
  stage.prepend(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  resize(); read(); u = target;
  addEventListener("resize", () => { resize(); read(); });
  addEventListener("scroll", read, { passive: true });
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; requestAnimationFrame(frame); }
    else if (!e.isIntersecting) running = false;
  }).observe(root);
}
