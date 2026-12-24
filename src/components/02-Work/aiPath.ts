// ─── Đường ống A.I Flow ───
// Hai bản: máy tính (vòm ngang) và điện thoại (uốn dọc). Mọi thứ chạy trong ống đều đi theo bảng điểm này,
// tính sẵn bằng số nên máy chủ và trình duyệt ra cùng một vị trí.

type P = [number, number];
type Doan = [P, P, P, P];

export type Phia = "phai" | "trai" | "duoi";

export type Ong = {
  W: number; H: number;
  /** bề dày ống */ day: number;
  /** bán kính bi */ r: number;
  /** vị trí 3 trạm trên ống, 0..1. Đặt ở đoạn ống đi thẳng thì chữ nằm được ngay cạnh bi */ tram: [number, number, number];
  /** chữ của từng trạm nằm phía nào của ống */ phia: [Phia, Phia, Phia];
  anh: string;
  diem: { x: number; y: number }[];
  dai: number;
};

const thang = (a: P, b: P): Doan => [a, [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3], [a[0] + ((b[0] - a[0]) * 2) / 3, a[1] + ((b[1] - a[1]) * 2) / 3], b];

function bang(ds: Doan[], n = 500) {
  const tho: { x: number; y: number }[] = [];
  for (const [a, b, c, d] of ds)
    for (let i = 0; i <= 200; i++) {
      const t = i / 200, u = 1 - t;
      tho.push({ x: u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], y: u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1] });
    }
  const dai = [0];
  for (let i = 1; i < tho.length; i++) dai.push(dai[i - 1] + Math.hypot(tho[i].x - tho[i - 1].x, tho[i].y - tho[i - 1].y));
  const L = dai[dai.length - 1];
  const diem: { x: number; y: number }[] = [];
  for (let i = 0, k = 1; i <= n; i++) {
    const s = (L * i) / n;
    while (k < dai.length - 1 && dai[k] < s) k++;
    const f = dai[k] === dai[k - 1] ? 0 : (s - dai[k - 1]) / (dai[k] - dai[k - 1]);
    diem.push({ x: tho[k - 1].x + (tho[k].x - tho[k - 1].x) * f, y: tho[k - 1].y + (tho[k].y - tho[k - 1].y) * f });
  }
  return { diem, dai: L };
}

export const MAY: Ong = {
  W: 1416, H: 876, day: 138, r: 50, tram: [0.202, 0.5, 0.798], phia: ["phai", "duoi", "trai"], anh: "/images/05-AI/flow/ong-may.webp",
  ...bang([thang([176, 930], [176, 560]), [[176, 560], [176, 300], [390, 170], [708, 170]], [[708, 170], [1026, 170], [1240, 300], [1240, 560]], thang([1240, 560], [1240, 930])]),
};

export const DT: Ong = {
  W: 360, H: 800, day: 82, r: 30, tram: [0.129, 0.453, 0.773], phia: ["phai", "trai", "phai"], anh: "/images/05-AI/flow/ong-dt.webp",
  ...bang([thang([62, 60], [62, 190]), [[62, 190], [62, 300], [298, 260], [298, 380]], [[298, 380], [298, 500], [62, 450], [62, 560]], [[62, 560], [62, 660], [180, 620], [180, 740]]]),
};

export function tai(o: Ong, t: number) {
  const n = o.diem.length - 1;
  const v = Math.min(n, Math.max(0, t * n));
  const i = Math.min(n - 1, Math.floor(v));
  const a = o.diem[i], b = o.diem[i + 1], f = v - i;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}
