// One A4 quotation drawing, shared by the 3D story and the price section. All names and figures are examples.
export const W = 1000, H = 1414;
export const naira = n => "₦" + Math.round(n).toLocaleString("en-NG");
const items = prices => [["Base cabinets", "HDF board, soft-close hinges", 12, prices[0]], ["Wall cabinets", "HDF board, white finish", 10, prices[1]],
  ["Granite worktop", "Supply and fitting", 1, prices[2]], ["Sink, tap and handles", "Stainless steel", 1, prices[3]]];
export const QUOTES = {
  t: { name: "Ngozi Stitches", initials: "NS", no: "Q-0018", trade: "Tailoring and fashion", customer: "Madam Kemi", project: "Aso ebi, 10 gowns", projectSub: "Sewing and finishing",
    items: [["Lining", "One per gown", 10, 8000], ["Beads and stones", "Neckline and sleeves", 10, 7000]], work: 380000, transport: 20000, words: "Five hundred and fifty thousand naira only" },
  b: { name: "Bayo Woodworks", initials: "BW", no: "Q-0042", items: items([150000, 110000, 700000, 300000]), work: 950000, transport: 150000, words: "Five million naira only" }
};
export function drawQuote(q, canvas = document.createElement("canvas")) {
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d"), L = 70, R = W - 70;
  const ink = "#0E1F16", muted = "#5A6E63", deep = "#063D23", green = "#0B7A3B", line = "#D5E3DB";
  const t = (s, x, y, size = 22, color = ink, weight = 400, align = "left", face = "Noto") => { g.font = `${weight} ${size}px ${face}`; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); };
  const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const sub = q.items.reduce((s, i) => s + i[2] * i[3], 0), total = sub + q.work + q.transport;
  box(0, 0, W, H, "#fff"); box(0, 0, W, 16, deep);
  box(L, 70, 92, 92, deep); t(q.initials, L + 46, 129, 36, "#fff", 800, "center", "Manrope");
  t(q.name, L + 116, 102, 36, deep, 800, "left", "Manrope");
  t(q.trade || "Carpentry and furniture", L + 116, 136, 21, muted);
  t("12 Sample Street, Ikeja, Lagos", L + 116, 166, 21, muted);
  t("0800 000 0000", L + 116, 196, 21, muted);
  t("QUOTATION", R, 108, 50, green, 800, "right", "Manrope");
  [["Quote no.", q.no], ["Date", "28 Dec 2026"], ["Currency", "NGN"]].forEach(([k, v], i) => { t(k, R - 180, 150 + i * 32, 21, muted); t(v, R, 150 + i * 32, 21, ink, 700, "right"); });
  box(L, 250, R - L, 2, deep);
  t("BILL TO", L, 296, 19, muted, 700); t(q.customer || "Mr Tunde", L, 334, 30, ink, 700); t("Ikeja, Lagos", L, 366, 21, muted);
  t("PROJECT", 560, 296, 19, muted, 700); t(q.project || "Kitchen cabinets", 560, 334, 30, ink, 700); t(q.projectSub || "Supply and installation", 560, 366, 21, muted);
  box(L, 405, R - L, 54, deep);
  t("#", L + 18, 440, 19, "#fff", 700); t("DESCRIPTION", L + 62, 440, 19, "#fff", 700); t("QTY", 555, 440, 19, "#fff", 700, "center");
  t("UNIT PRICE", 735, 440, 19, "#fff", 700, "right"); t("AMOUNT", R - 18, 440, 19, "#fff", 700, "right");
  q.items.forEach(([name, detail, qty, price], i) => {
    const y = 459 + i * 82;
    if (i % 2) box(L, y, R - L, 82, "#F4F9F6");
    t(String(i + 1), L + 18, y + 35, 21, muted); t(name, L + 62, y + 35, 23, ink, 700); t(detail, L + 62, y + 64, 18, muted);
    t(String(qty), 555, y + 35, 22, ink, 400, "center"); t(naira(price), 735, y + 35, 22, ink, 400, "right"); t(naira(qty * price), R - 18, y + 35, 22, ink, 700, "right");
    box(L, y + 81, R - L, 1, line);
  });
  [["Subtotal", sub], ["Workmanship", q.work], ["Transport", q.transport]].forEach(([k, v], i) => { t(k, 500, 832 + i * 42, 22, muted); t(naira(v), R - 18, 832 + i * 42, 22, ink, 700, "right"); });
  if (q.was && q.was !== q.work) { // the earlier figure, struck through
    t(naira(q.was), 778, 874, 19, muted, 400, "right"); box(778 - g.measureText(naira(q.was)).width, 867, g.measureText(naira(q.was)).width, 2, muted); }
  box(540, 943, R - 540, 78, deep); t("TOTAL", 562, 992, 23, "#B9D8C6", 700); t(naira(total), R - 18, 996, 40, "#fff", 700, "right");
  t("AMOUNT IN WORDS", L, 1068, 18, muted, 700); t(q.words, L, 1102, 23, ink, 700); box(L, 1125, R - L, 1, line);
  t("PAYMENT DETAILS", L, 1168, 18, muted, 700);
  [["Bank", "Sample Bank"], ["Account name", q.name], ["Account no.", "0000000000"]].forEach(([k, v], i) => { t(k, L, 1204 + i * 31, 20, muted); t(v, L + 165, 1204 + i * 31, 20, ink, 700); });
  box(640, 1240, R - 640, 2, ink); t("Authorised signature", (640 + R) / 2, 1272, 19, muted, 400, "center");
  box(L, 1325, R - L, 1, line); t("Thank you for your business.", L, 1362, 19, muted); t(`${q.no}  ·  Page 1 of 1`, R, 1362, 19, muted, 400, "right");
  return canvas;
}
export const fontsReady = () => Promise.all([document.fonts.load("800 40px Manrope"), document.fonts.load("400 30px Noto"), document.fonts.load("700 30px Noto")]).catch(() => {});
