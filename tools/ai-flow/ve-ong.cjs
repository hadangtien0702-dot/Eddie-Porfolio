// Vẽ sẵn ống kính thành ảnh trong suốt (ống có lớp nhoè, vẽ trực tiếp mỗi khung hình thì nặng).
// Chạy: node tools/ai-flow/ve-ong.cjs   Đường cong phải khớp src/components/02-Work/aiPath.ts
const { chromium } = require("@playwright/test");
const sharp = require("sharp");
const BAN = [
  { ten: "ong-may", W: 1416, H: 876, day: 138, ti: 1.6, dau: [0, 0], cuoi: [0.74, 1], d: "M 176 930 L 176 560 C 176 300 390 170 708 170 S 1240 300 1240 560 L 1240 930", g: "0 0 1 0" },
  { ten: "ong-dt", W: 360, H: 800, day: 82, ti: 3, dau: [0.07, 0.17], cuoi: [0.86, 0.95], d: "M 62 60 L 62 190 C 62 300 298 260 298 380 C 298 500 62 450 62 560 C 62 660 180 620 180 740", g: "0 0 0 1" },
];
(async () => {
  const b = await chromium.launch();
  for (const x of BAN) {
    const [x1, y1, x2, y2] = x.g.split(" ");
    const p = await b.newPage({ viewport: { width: x.W, height: x.H }, deviceScaleFactor: x.ti });
    const k = x.day / 138;
    await p.setContent(`<body style="margin:0;background:transparent"><svg width="${x.W}" height="${x.H}" style="display:block"><defs>
    <linearGradient id="g" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".45" stop-color="#ffd9c4" stop-opacity=".88"/><stop offset="1" stop-color="#ff7a3c" stop-opacity=".94"/></linearGradient>
    <linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="${x.dau[0]}" stop-color="${x.dau[1] ? "#000" : "#fff"}"/><stop offset="${x.dau[1]}" stop-color="#fff"/><stop offset="${x.cuoi[0]}" stop-color="#fff"/><stop offset="${x.cuoi[1]}" stop-color="#000"/></linearGradient>
    <mask id="mv"><rect width="${x.W}" height="${x.H}" fill="url(#v)"/></mask>
    <mask id="vien"><path d="${x.d}" fill="none" stroke="#fff" stroke-width="${x.day}"/><path d="${x.d}" fill="none" stroke="#000" stroke-width="${x.day - 5 * Math.max(k, 0.7)}"/></mask>
    <filter id="m1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${9 * k}"/></filter><filter id="m2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${26 * k}"/></filter></defs>
    <g mask="url(#mv)"><path d="${x.d}" fill="none" stroke="rgba(120,60,25,.2)" stroke-width="${120 * k}" filter="url(#m2)" transform="translate(0,${34 * k})"/>
    <path d="${x.d}" fill="none" stroke="url(#g)" stroke-width="${x.day}"/>
    <path d="${x.d}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="${66 * k}" filter="url(#m1)"/>
    <rect width="${x.W}" height="${x.H}" fill="#fff" fill-opacity=".95" mask="url(#vien)"/></g></svg></body>`);
    const a = await p.screenshot({ omitBackground: true });
    await sharp(a).webp({ quality: 88, alphaQuality: 90 }).toFile(`public/images/05-AI/flow/${x.ten}.webp`);
    console.log(x.ten, require("fs").statSync(`public/images/05-AI/flow/${x.ten}.webp`).size);
  }
  await b.close();
})();
