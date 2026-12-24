// Nguyên liệu cho cảnh 3D khu Design (src/components/02-Work/posts/).
// 1. tam-36.webp / tam-36-dt.webp: 36 tấm cắt vuông, xếp 6 cột x 6 hàng (thứ tự = src/data/posts3d.ts)
// 2. chan-dung.webp / chan-dung-dt.webp: chân dung trên nền cam, cảnh cuối ghép ô theo tấm này
// Chạy: node tools/posts/ghep-anh.cjs
const sharp = require("sharp"), path = require("path");
const G = path.join(__dirname, "../../public/images/");
const RA = path.join(G, "03-Work/posts-3d/");
const { BAI } = require("./bai.cjs");

(async () => {
  const COT = 6, HANG = Math.ceil(BAI.length / COT), W = path.join(G, "work/");
  // Cắt vuông 800 điểm trước, rồi thu về cỡ ô
  const vuong = await Promise.all(BAI.map(async (b) => {
    const m = await sharp(W + b.f).metadata();
    if (b.kieu === "lot") {
      const t = Math.round(m.height * b.cat[0]), h = Math.round(m.height * b.cat[1]) - t;
      const p = await sharp(W + b.f).extract({ left: 0, top: t, width: m.width, height: h }).toBuffer();
      const nen = await sharp(p).resize(800, 800, { fit: "fill" }).blur(34).modulate({ brightness: 0.82 }).toBuffer(), truoc = await sharp(p).resize({ height: 800 }).toBuffer({ resolveWithObject: true });
      return sharp(nen).composite([{ input: truoc.data, left: Math.round((800 - truoc.info.width) / 2), top: 0 }]).removeAlpha().toBuffer();
    }
    const c = Math.min(m.width, m.height);
    return sharp(W + b.f).extract({ left: Math.round((m.width - c) / 2), top: Math.round((m.height - c) * (b.vi ?? 0.5)), width: c, height: c }).resize(800, 800).flatten({ background: "#111" }).toBuffer();
  }));
  for (const [ten, o, q] of [["tam-36", 400, 78], ["tam-36-dt", 256, 74]]) {
    const lop = await Promise.all(vuong.map(async (b, i) => ({ input: await sharp(b).resize(o, o).toBuffer(), left: (i % COT) * o, top: Math.floor(i / COT) * o })));
    const r = await sharp({ create: { width: o * COT, height: o * HANG, channels: 3, background: "#111" } }).composite(lop).webp({ quality: q, effort: 6 }).toFile(RA + ten + ".webp");
    console.log(ten, r.width + "x" + r.height, (r.size / 1024) | 0, "KB");
  }
  // Chân dung: đầu và vai, phóng to; nền cam sáng sau gáy để tóc đen tách ra
  for (const [ten, W, H, cx, cao, y0] of [["chan-dung", 1600, 1000, 0.66, 1.62, 0.05], ["chan-dung-dt", 720, 1440, 0.5, 1.42, 0.3]]) {
    const c = Math.round(H * cao), nguoi = await sharp(G + "01-Overview/hero.png").resize({ height: Math.round(c) }).modulate({ brightness: 1.35, saturation: 1.12 }).linear(1.12, 6).toBuffer({ resolveWithObject: true });
    const w = nguoi.info.width, x = Math.round(W * cx - w * 0.46), y = Math.round(H * y0);
    const cat = { left: Math.max(0, -x), top: 0, width: Math.min(w, W - x) - Math.max(0, -x), height: Math.min(nguoi.info.height, H - y) };
    const n2 = await sharp(nguoi.data).extract(cat).toBuffer();
    const nen = Buffer.from(`<svg width="${W}" height="${H}"><defs><radialGradient id="a" cx="${cx * 100 + 6}%" cy="34%" r="75%"><stop offset="0" stop-color="#ff9a5c"/><stop offset=".34" stop-color="#ff5a1c"/><stop offset=".7" stop-color="#d63200"/><stop offset="1" stop-color="#7c1a00"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#a)"/></svg>`);
    const r = await sharp(nen).composite([{ input: n2, left: Math.max(0, x), top: y }]).flatten({ background: "#d63200" }).webp({ quality: 84 }).toFile(RA + ten + ".webp");
    console.log(ten, r.width + "x" + r.height, (r.size / 1024) | 0, "KB");
  }
})();
