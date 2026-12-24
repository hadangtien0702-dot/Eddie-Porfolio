"use client";

// ─── Chữ CHẠY dọc dải ruy băng (hero "Ribbon", kiểu nhân vật "glass") ───
// Ảnh ruy băng (ribbon-glass-back/front.webp) không có chữ. Chữ được vẽ ở đây, trên <canvas>,
// bám đúng đường đi của ruy băng trên màn hình rồi trượt dần theo thời gian.
//   · ribbonPath.json: xuất từ Blender (tools/hero-3d/build.py, biến RIBJSON). Mỗi điểm trên dải =
//     [x mép dưới, y mép dưới, x mép trên, y mép trên, u (vị trí dọc dải, tính theo số lần lặp dải chữ), mặt]
//     trong khung 1400 × 1100. mặt 0 = mặt ngoài, 1 = mặt trong (chữ chạy ngược chiều u).
//   · ribbon-tile.webp: dải chữ trắng nền trong suốt, lặp lại dọc ruy băng.
// Muốn đổi chữ: sửa `words` trong build.py, chạy lại để ra tile.png + ribbonPath.json mới.

import { useEffect, useRef } from "react";
import { muc } from "@/lib/suc";
import path from "./ribbonPath.json";

type Ring = [number, number, number, number, number, number];
const RUNS = { front: path.front as Ring[][], back: path.back as Ring[][] };
const TILE_SRC = "/images/01-Overview/ribbon-tile.webp";
const PERIOD = 26; // giây để chữ chạy hết một vòng dải chữ
const MAX_DPR = 2;

let tilePromise: Promise<HTMLCanvasElement> | null = null;
/** Dải chữ nhân đôi theo chiều ngang, để lát cắt nào cũng liền mạch khi chữ quay vòng. */
function loadTile(): Promise<HTMLCanvasElement> {
  if (!tilePromise) {
    tilePromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = path.tileW * 2;
        c.height = path.tileH;
        const g = c.getContext("2d");
        if (!g) return reject(new Error("canvas"));
        g.drawImage(img, 0, 0, path.tileW, path.tileH);
        g.drawImage(img, path.tileW, 0, path.tileW, path.tileH);
        resolve(c);
      };
      img.onerror = () => reject(new Error("tile"));
      img.src = TILE_SRC;
    });
  }
  return tilePromise;
}

function draw(g: CanvasRenderingContext2D, tile: HTMLCanvasElement, runs: Ring[][], k: number, phase: number, W: number, H: number) {
  const TW = path.tileW;
  const TH = path.tileH;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, W, H);
  for (const run of runs) {
    for (let i = 0; i < run.length - 1; i++) {
      let a = run[i];
      let b = run[i + 1];
      if (a[5] !== b[5]) continue; // dải quay cạnh về phía máy quay: không có chữ
      const sgn = a[5] === 0 ? 1 : -1;
      let ua = sgn * (a[4] - phase);
      let ub = sgn * (b[4] - phase);
      if (ub < ua) {
        [a, b] = [b, a];
        [ua, ub] = [ub, ua];
      }
      const dw = (ub - ua) * TW;
      if (dw < 0.01) continue;
      const sx = (((ua * TW) % TW) + TW) % TW;
      // (0,0) → mép trên tại a · (0,TH) → mép dưới tại a · (dw,0) → mép trên tại b
      g.setTransform(
        (k * (b[2] - a[2])) / dw,
        (k * (b[3] - a[3])) / dw,
        (k * (a[0] - a[2])) / TH,
        (k * (a[1] - a[3])) / TH,
        k * a[2],
        k * a[3],
      );
      g.drawImage(tile, sx, 0, dw + 1.5, TH, 0, 0, dw + 1.5, TH);
    }
  }
  // Tan dần ở mép trái, mép phải và đáy khung, khớp với ảnh ruy băng
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "destination-in";
  const gx = g.createLinearGradient(0, 0, W, 0);
  gx.addColorStop(0, "rgba(0,0,0,0)");
  gx.addColorStop(0.05, "rgba(0,0,0,0.25)");
  gx.addColorStop(0.133, "rgba(0,0,0,1)");
  gx.addColorStop(0.91, "rgba(0,0,0,1)");
  gx.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gx;
  g.fillRect(0, 0, W, H);
  const gy = g.createLinearGradient(0, 0, 0, H);
  gy.addColorStop(0, "rgba(0,0,0,1)");
  gy.addColorStop(0.84, "rgba(0,0,0,1)");
  gy.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gy;
  g.fillRect(0, 0, W, H);
}

export default function RibbonText({ part, opacity = 0.92 }: { part: "front" | "back"; opacity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    if (!g) return;
    const runs = RUNS[part];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || muc() === 2;
    const buoc = muc() === 0 ? 2 : 3; // chữ trôi chậm nên vẽ 30 hình/giây là đủ, máy yếu 20
    let dem = 0;
    let tile: HTMLCanvasElement | null = null;
    let raf = 0;
    let visible = true;
    let dead = false;
    const t0 = performance.now();

    const size = () => {
      // offsetWidth không tính phóng to: hero đang lao vào kính (x17) mà đo bằng khung hiện hình thì canvas phình ra 27.000 điểm
      const r = { width: cv.offsetWidth };
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const w = Math.max(1, Math.round(r.width * dpr));
      const h = Math.max(1, Math.round((r.width * dpr * path.h) / path.w));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
    };
    const paint = (now: number) => {
      if (!tile) return;
      const phase = still ? 0 : (now - t0) / 1000 / PERIOD;
      draw(g, tile, runs, cv.width / path.w, phase, cv.width, cv.height);
    };
    const loop = (now: number) => {
      raf = 0;
      if (dead || !visible) return;
      if (++dem % buoc === 0 && window.scrollY < window.innerHeight * 0.9) paint(now);
      if (!still) raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf && !dead) raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(() => {
      size();
      if (still || !visible) paint(performance.now());
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    io.observe(cv);
    size();
    loadTile()
      .then((t) => {
        if (dead) return;
        tile = t;
        paint(performance.now());
        kick();
      })
      .catch(() => {});

    return () => {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [part]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" style={{ opacity }} />;
}
