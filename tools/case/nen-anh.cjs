// Nguyên liệu cho hai cánh cửa Case Study (src/components/04-CaseStudy/CaseStudy.tsx)
const sharp = require("sharp"), path = require("path"), G = path.join(__dirname, "../../public/images/02-CaseStudy/"), RA = G + "cua/";
(async () => {
  let t = 0;
  for (const n of ["ebtp", "iul-max-funded", "iul", "kaizen", "term-life"]) {
    const r = await sharp(await sharp(G + `thinksmart/05-ProductLine/${n}.webp`).trim().toBuffer()).resize({ width: 560, height: 620, fit: "inside" }).webp({ quality: 84 }).toFile(RA + `sach-${n}.webp`);
    t += r.size; console.log(n, r.width, r.height);
  }
  for (const [n, f, w, h] of [["tiec", "dreamtalent/yep-polaroid-2-new.web.webp", 900, 600], ["keo-co", "dreamtalent/sportsday/sports-1.web.webp", 720, 480], ["doi", "dreamtalent/sportsday/sports-2.web.webp", 720, 480], ["san", "dreamtalent/yep-1-v2.web.webp", 760, 443], ["vuong-mien", "dreamtalent/yep-2-v2.web.webp", 760, 443], ["nen", "dreamtalent/yep-thumbnail.web.webp", 1600, 858]]) {
    const r = await sharp(G + f).resize(w, h, { fit: "cover" }).webp({ quality: n === "nen" ? 70 : 78 }).toFile(RA + `anh-${n}.webp`); t += r.size;
  }
  // Tường quảng cáo sau cửa cam: 24 bài đăng, đổi sang một tông cam, hơi nghiêng và nhoè nhẹ
  const tuong = await sharp(path.join(__dirname, "nguon-tuong.webp")).rotate(-7, { background: "#5a1400" }).toBuffer({ resolveWithObject: true });
  const cw = Math.round(tuong.info.width * 0.74), ch = Math.round(tuong.info.height * 0.66);
  const xam = await sharp(tuong.data).extract({ left: Math.round((tuong.info.width - cw) / 2), top: Math.round((tuong.info.height - ch) / 2), width: cw, height: ch }).resize(1500, 940, { fit: "cover" }).greyscale().linear(0.9, 6).blur(1.6).toBuffer();
  const cam = await sharp(xam).toColourspace("srgb").composite([{ input: { create: { width: 1500, height: 940, channels: 3, background: "#ff5416" } }, blend: "multiply" }]).webp({ quality: 66 }).toFile(RA + "anh-nen-cam.webp"); t += cam.size;
  // Ánh sáng hai trang web hắt lên phòng ở khu UI/UX
  for (const [n, f, tu] of [["ux-nen-1", "thinksmart-desktop", 0], ["ux-nen-2", "dreamtalent-desktop", 0.55]]) {
    const W2 = G + "../03-Work/web-forum-design/", m = await sharp(W2 + f + ".webp").metadata();
    const r = await sharp(await sharp(W2 + f + ".webp").extract({ left: 0, top: Math.round(m.height * tu), width: m.width, height: Math.round(m.width * 0.34) }).resize(240, 150, { fit: "fill" }).toBuffer()).blur(26).modulate({ saturation: 1.6, brightness: 0.8 }).webp({ quality: 80 }).toFile(W2 + n + ".webp"); t += r.size;
  }
  console.log((t / 1024) | 0, "KB tong");
})();
