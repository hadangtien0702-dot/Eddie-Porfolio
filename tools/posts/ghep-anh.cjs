// Nguyên liệu cho cảnh 3D khu Design (src/components/02-Work/posts/).
// 1. tam-24.webp / tam-24-dt.webp: 24 bài đăng cắt vuông, xếp 6 cột x 4 hàng (thứ tự = src/data/posts3d.ts)
// 2. chan-dung.webp / chan-dung-dt.webp: chân dung trên nền cam, cảnh cuối ghép ô theo tấm này
// Chạy: node tools/posts/ghep-anh.cjs
const sharp = require("sharp"), path = require("path");
const G = path.join(__dirname, "../../public/images/");
const RA = path.join(G, "03-Work/posts-3d/");
const { BAI } = require("./bai.cjs");

(async () => {
  for (const [ten, o, q] of [["tam-24", 400, 80], ["tam-24-dt", 256, 78]]) {
    const lop = await Promise.all(BAI.map(async (f, i) => ({
      input: await sharp(G + "work/social-post/" + f).resize(o, o, { fit: "cover", position: "centre" }).toBuffer(),
      left: (i % 6) * o, top: Math.floor(i / 6) * o,
    })));
    const r = await sharp({ create: { width: o * 6, height: o * 4, channels: 3, background: "#111" } }).composite(lop).webp({ quality: q, effort: 6 }).toFile(RA + ten + ".webp");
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
