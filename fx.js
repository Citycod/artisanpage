import * as THREE from "./vendor/three.module.min.js";
import { QUOTES, drawQuote, fontsReady, naira } from "./doc.js";

/* ---------- the quotation in the price section (works with motion off too) ---------- */
const paper = document.getElementById("quoteDoc");
if (paper) {
  let from = QUOTES.b.work, raf = 0;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const show = work => drawQuote({ ...QUOTES.b, was: QUOTES.b.work, work, words: work === 750000 ? "Four million, eight hundred thousand naira only" : work === 950000 ? "Five million naira only" : "" }, paper);
  fontsReady().then(() => show(from));
  addEventListener("price", e => {
    cancelAnimationFrame(raf);
    const a = from, b = e.detail, s = performance.now();
    (function tick(n) { const k = still ? 1 : Math.min(1, Math.max(0, (n - s) / 600)); from = k === 1 ? b : Math.round(a + (b - a) * k); show(from); if (k < 1) raf = requestAnimationFrame(tick); })(s);
  });
}

/* ---------- one small three.js scene per section, running only while on screen ---------- */
function mount(host, setup, front = false) {
  if (!host) return;
  let api = null, on = false;
  const loop = ms => { if (!on) return; api.frame(ms / 1000); requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) {
      try { api ||= build(); } catch { return; }
      on = true; requestAnimationFrame(loop);
    } else if (!e.isIntersecting) on = false;
  }, { rootMargin: "120px" }).observe(host);
  function build() {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const c = r.domElement; c.className = front ? "fx front" : "fx"; c.setAttribute("aria-hidden", "true");
    host.classList.add("fxhost"); host.prepend(c);
    const scene = new THREE.Scene();
    // one world unit is one CSS pixel, origin at the centre of the host
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000); cam.position.z = 1000;
    const size = { w: 0, h: 0 };
    const update = setup(scene, size, host);
    return { frame(t) {
      const w = host.clientWidth, h = host.clientHeight;
      if (w !== size.w || h !== size.h) { size.w = w; size.h = h; r.setSize(w, h, false); Object.assign(cam, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 }); cam.updateProjectionMatrix(); }
      update(t); r.render(scene, cam);
    } };
  }
}
// centre of an element, in the host's scene coordinates
function spot(el, host) {
  const a = el.getBoundingClientRect(), b = host.getBoundingClientRect();
  return { x: a.left - b.left + a.width / 2 - b.width / 2, y: b.height / 2 - (a.top - b.top + a.height / 2), w: a.width, h: a.height };
}
function points(n, color, size, opacity = 1) {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, sizeAttenuation: false, transparent: true, opacity, depthWrite: false }));
  p.frustumCulled = false; return p;
}
const rnd = i => { const v = Math.sin(i * 91.7) * 43758.5453; return v - Math.floor(v); };
const green = () => getComputedStyle(document.body).getPropertyValue("--brand").trim() || "#0B7A3B";

/* how it works: voice wave, then written lines, then sent */
function how(scene, size, host) {
  const N = 54, bars = [];
  const mat = new THREE.MeshBasicMaterial({ color: green(), transparent: true, opacity: .55 });
  for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); scene.add(m); bars.push(m); }
  const steps = [...document.querySelectorAll("#how .step")];
  return t => {
    const step = Math.max(0, steps.findIndex(s => s.classList.contains("on")));
    const side = Math.max(70, (size.w - 300) / 2);
    bars.forEach((b, i) => {
      let x, y, sx, sy, rz = 0;
      if (step === 0) { // ring of sound
        const a = i / N * Math.PI * 2, len = 18 + 46 * Math.abs(Math.sin(t * 3 + i * .9) * Math.sin(t * 1.3 + i * .35)), rad = Math.min(size.w, size.h) * .4;
        x = Math.cos(a) * rad; y = Math.sin(a) * rad; sx = len; sy = 5; rz = a;
      } else if (step === 1) { // lines of a list
        const left = i % 2 === 0, row = Math.floor(i / 2);
        const len = side * (.35 + .5 * rnd(i));
        x = (left ? -1 : 1) * (155 + len / 2); y = 230 - row * 17; sx = len * (.9 + .1 * Math.sin(t * 2 + row)); sy = 6;
      } else { // flying out to the customer
        const k = (rnd(i) + t * (.12 + rnd(i + 7) * .12)) % 1;
        x = -size.w / 2 + k * size.w; y = -size.h * .4 + k * size.h * .8 + (rnd(i + 3) - .5) * 240 * (1 - k * .5);
        sx = 10 + 26 * k; sy = 5; rz = .6;
      }
      b.position.x += (x - b.position.x) * .08; b.position.y += (y - b.position.y) * .08;
      b.scale.x += (sx - b.scale.x) * .12; b.scale.y += (sy - b.scale.y) * .12; b.scale.z = 4;
      b.rotation.z += (rz - b.rotation.z) * .1;
    });
  };
}

/* ways to start: a turning 3D object on each card */
function ways(scene, size, host) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x0b3d23, 2.2));
  const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(1, 1, 2); scene.add(d);
  const m = new THREE.MeshLambertMaterial({ color: 0x17a353 }), dk = new THREE.MeshLambertMaterial({ color: 0x0a5c31 }), wh = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const mesh = (g, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); return o; };
  const Box = (w, h, dp) => new THREE.BoxGeometry(w, h, dp);
  const group = (...c) => { const g = new THREE.Group(); g.add(...c); scene.add(g); return g; };
  const lens = mesh(new THREE.CylinderGeometry(10, 10, 9, 28), dk, 0, -2, 10); lens.rotation.x = Math.PI / 2;
  const glass = mesh(new THREE.SphereGeometry(5, 20, 12), wh, 0, -2, 13);
  const arc = mesh(new THREE.TorusGeometry(14, 2.6, 10, 28, Math.PI), dk, 0, 2); arc.rotation.z = Math.PI;
  const corners = [];
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => corners.push(mesh(Box(16, 5, 6), m, sx * 14, sy * 22), mesh(Box(5, 16, 6), m, sx * 20, sy * 16)));
  const keys = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) keys.push(mesh(Box(9, 9, 6), wh, c * 12 - 18, 10 - r * 12, 6));
  const icons = [
    group(mesh(new THREE.CapsuleGeometry(8, 18, 6, 18), m, 0, 9), arc, mesh(Box(4, 10, 4), dk, 0, -16), mesh(Box(20, 4, 6), dk, 0, -21)),
    group(mesh(Box(56, 42, 8), dk), ...keys),
    group(mesh(Box(52, 36, 16), m, 0, -2), mesh(Box(18, 8, 12), m, -8, 19), lens, glass),
    group(...corners, mesh(Box(24, 30, 3), dk)),
    group(mesh(new THREE.SphereGeometry(24, 28, 18), m), mesh(new THREE.ConeGeometry(9, 18, 16), m, -17, -18), ...[-10, 0, 10].map(x => mesh(new THREE.SphereGeometry(3.4, 14, 10), wh, x, 0, 23)))
  ];
  icons[4].children[0].scale.set(1, .86, .8); icons[4].children[1].rotation.z = 2.4;
  const cards = [...host.querySelectorAll(".card")];
  return t => cards.forEach((c, i) => {
    const p = spot(c, host), hot = c.matches(":hover");
    icons[i].visible = !c.classList.contains("pre");
    icons[i].position.set(p.x + p.w / 2 - 48, p.y + p.h / 2 - 44 + Math.sin(t * 2 + i) * 3, 0);
    icons[i].rotation.y = hot ? t * 3 : Math.sin(t * 1.2 + i * 1.3) * .6;
    icons[i].rotation.x = -.18;
    icons[i].scale.setScalar(hot ? 1.15 : .95);
  });
}

/* trades: sawdust, thread and welding sparks over the three photos */
function trades(scene, size, host) {
  const dust = points(150, 0xe0b36a, 3.5, .9), sparks = points(170, 0xffc247, 3, 1), heart = points(30, 0xffffff, 4, .9);
  const thread = [0, 1, 2].map(i => { const g = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 60 }, () => new THREE.Vector3())); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: [0xf4c542, 0x5be08a, 0xffffff][i], transparent: true, opacity: .85 })); l.frustumCulled = false; scene.add(l); return l; });
  scene.add(dust, sparks, heart);
  const figs = [...host.querySelectorAll("figure")];
  return t => {
    const [c, s, w] = figs.map(f => spot(f, host));
    figs.forEach((f, i) => { const hidden = f.classList.contains("pre"); if (i === 0) dust.visible = !hidden; if (i === 1) thread.forEach(l => l.visible = !hidden); if (i === 2) sparks.visible = heart.visible = !hidden; });
    const d = dust.geometry.attributes.position;
    for (let i = 0; i < d.count; i++) { const k = (rnd(i) + t * (.08 + rnd(i + 1) * .12)) % 1; d.setXY(i, c.x + (rnd(i + 2) - .5) * c.w * .85 + Math.sin(t * 2 + i) * 8, c.y + c.h * (.05 - k * .5)); }
    d.needsUpdate = true;
    thread.forEach((l, n) => { const p = l.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = i / (p.count - 1); p.setXY(i, s.x - s.w / 2 + k * s.w, s.y - s.h * (.2 + n * .03) + Math.sin(k * 9 - t * 2.2 + n * 2) * 16 * Math.sin(k * Math.PI)); } p.needsUpdate = true; });
    // sparks fly from the gate beside the welder
    const ox = w.x + w.w * .24, oy = w.y + w.h * .02, a = sparks.geometry.attributes.position, h = heart.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { const life = (t * (.9 + rnd(i) * .8) + rnd(i + 4)) % 1, ang = rnd(i + 9) * Math.PI * 2, v = w.w * (.1 + rnd(i + 5) * .34);
      a.setXY(i, ox + Math.cos(ang) * v * life, oy + Math.sin(ang) * v * life * .7 - w.h * .22 * life * life); }
    for (let i = 0; i < h.count; i++) h.setXY(i, ox + (rnd(i + Math.floor(t * 18)) - .5) * 12, oy + (rnd(i + 30 + Math.floor(t * 18)) - .5) * 12);
    a.needsUpdate = h.needsUpdate = true;
  };
}

/* price section: drifting naira signs that burst when the price changes */
function money(scene, size) {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"); g.font = "700 52px Noto, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#5BE08A"; g.fillText("₦", 32, 34);
  const map = new THREE.CanvasTexture(c);
  const signs = Array.from({ length: 34 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, opacity: .12 + rnd(i) * .2, depthWrite: false })); s.scale.setScalar(18 + rnd(i + 1) * 34); scene.add(s); return s; });
  let kick = 0; addEventListener("price", () => kick = 1);
  return t => {
    kick *= .95;
    signs.forEach((s, i) => {
      const k = (rnd(i + 2) + t * (.015 + rnd(i + 3) * .02)) % 1;
      const x = (rnd(i + 4) - .5) * size.w, y = -size.h / 2 + k * size.h;
      s.position.set(x * (1 + kick * .25), y + Math.sin(i) * kick * 90, 0);
      s.material.rotation = Math.sin(t * .6 + i) * .4 + kick * 4;
    });
  };
}

/* pricing: a gentle field of dots */
function field(scene, size) {
  const cols = 60, rows = 16, p = points(cols * rows, green(), 3, .45); scene.add(p);
  return t => {
    const a = p.geometry.attributes.position;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const depth = r / rows, x = (c / (cols - 1) - .5) * size.w * (1.5 - depth * .5);
      a.setXY(r * cols + c, x, -size.h / 2 + r * size.h * .02 + Math.sin(c * .28 + t * 1.3 + r * .4) * (26 - r) + 40);
    }
    a.needsUpdate = true;
  };
}

/* final call: quotations flying off like paper planes */
function planes(scene, size) {
  const shape = v => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); return g; };
  const wing = shape([30, 0, 0, -22, 16, 0, -12, 0, 0]), keel = shape([30, 0, 0, -12, 0, 0, -22, -11, 0]);
  const light = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: .4 });
  const shade = new THREE.MeshBasicMaterial({ color: 0x5be08a, side: THREE.DoubleSide, transparent: true, opacity: .4 });
  const fleet = Array.from({ length: 9 }, () => { const g = new THREE.Group(); g.add(new THREE.Mesh(wing, light), new THREE.Mesh(keel, shade)); scene.add(g); return g; });
  return t => fleet.forEach((p, i) => {
    const k = (rnd(i) + t * (.035 + rnd(i + 1) * .035)) % 1;
    const y = (rnd(i + 2) - .5) * size.h * .8 + Math.sin(k * 7 + i) * 26 + k * 60;
    p.position.set(-size.w / 2 - 60 + k * (size.w + 120), y, 0);
    p.rotation.z = Math.cos(k * 7 + i) * .22 + .12; p.rotation.x = Math.sin(t * 1.4 + i) * .5;
    p.scale.setScalar(.6 + rnd(i + 3) * .8);
  });
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) fontsReady().then(() => {
  mount(document.querySelector("#how .stick"), how);
  mount(document.querySelector("#ways .grid"), ways, true);
  mount(document.querySelector("#trades .trades"), trades, true);
  mount(document.getElementById("bargain"), money);
  mount(document.getElementById("pricing"), field);
  mount(document.getElementById("get"), planes);
});
