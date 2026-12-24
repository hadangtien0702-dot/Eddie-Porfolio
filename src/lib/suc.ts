"use client";

// ─── Sức máy ───
// Trang tự chọn mức hiệu ứng để máy yếu vẫn cuộn mượt:
//   0 = đủ hiệu ứng · 1 = nhẹ (card Intel, điện thoại tầm trung) · 2 = rất nhẹ (không có card đồ hoạ)
// Đoán lúc mở trang, rồi đo tiếp trong lúc khách cuộn: rớt hình thì tự hạ một mức. Không bao giờ tự nâng lên.
// Thử tay: thêm ?muc=0, ?muc=1 hoặc ?muc=2 vào địa chỉ.
// Lập 23/12/2026: đo trên card RTX thì khu nào cũng 60 hình/giây, trên card Intel màn 2560x1440 khu Films chỉ còn 17.

import { useSyncExternalStore } from "react";

export type Muc = 0 | 1 | 2;
let m: Muc | null = null;
const nghe = new Set<() => void>();
const ghi = (v: Muc) => {
  m = v;
  document.documentElement.dataset.muc = String(v);
  try { sessionStorage.setItem("muc", String(v)); } catch {}
};

function doanMay(): Muc {
  const n = navigator as Navigator & { deviceMemory?: number };
  let card = "";
  try {
    const c = document.createElement("canvas"), g = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!g) return 2;
    const e = g.getExtension("WEBGL_debug_renderer_info");
    card = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER));
    g.getExtension("WEBGL_lose_context")?.loseContext();
  } catch { return 2; }
  if (/swiftshader|llvmpipe|basic render|software/i.test(card)) return 2;
  if (/intel|mali-[tg][3-6]\d\b|adreno[^\d]*[2-5]\d\d|videocore|powervr/i.test(card)) return 1;
  if ((n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4)) return 1;
  return 0;
}

export function muc(): Muc {
  if (typeof window === "undefined") return 0;
  if (m === null) {
    const q = new URLSearchParams(window.location.search).get("muc");
    let cu: string | null = null;
    try { cu = sessionStorage.getItem("muc"); } catch {}
    const v = q ?? cu;
    ghi(v === "0" || v === "1" || v === "2" ? (Number(v) as Muc) : doanMay());
  }
  return m as Muc;
}

const dangKy = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
export const khiDoiMuc = dangKy;
export const useMuc = () => useSyncExternalStore(dangKy, muc, () => 0 as Muc);

/** Độ trễ cho chuyển động bám theo tay cuộn: có cuộn mượt rồi thì bám sát ngay, không làm mượt chồng lần hai */
export const theoTay = (): true | number => (muc() === 0 && window.matchMedia("(pointer: fine)").matches ? true : 0.12);

/** Gọi mỗi khung hình. Chỉ tính lúc trang đang được cuộn */
export function taoBoDo() {
  let truoc = 0, y = -1, xau = 0, nghi = performance.now() + 2500, mau: number[] = [];
  return () => {
    const t = performance.now(), d = t - truoc, cuon = window.scrollY !== y;
    truoc = t; y = window.scrollY;
    if (!cuon || document.hidden || t < nghi || d > 500 || muc() === 2) return;
    mau.push(d);
    if (mau.length < 40) return;
    mau.sort((a, b) => a - b);
    const giua = mau[20], nang = mau[32];
    mau = [];
    xau = giua > 24 || nang > 34 ? xau + 1 : 0;
    if (xau >= 2 || giua > 38) { xau = 0; nghi = t + 1800; ghi((muc() + 1) as Muc); nghe.forEach((f) => f()); }
  };
}
