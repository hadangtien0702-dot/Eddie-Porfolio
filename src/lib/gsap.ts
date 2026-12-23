// ─── GSAP dùng chung ───
// Mọi khu có chuyển động theo cuộn đều lấy gsap từ đây, để plugin chỉ đăng ký một lần.
// Cuộn mượt (Lenis) báo cho ScrollTrigger ở components/ui/SmoothScroll.tsx.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
  // Thanh địa chỉ điện thoại co giãn thì đừng tính lại vị trí, nếu không khung đang ghim sẽ giật
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Quãng [a, b] của v đổi thành 0..1 */
export const doan = (v: number, a: number, b: number) => kep((v - a) / (b - a));
/** Vào chậm, giữa nhanh, ra chậm */
export const muot = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const tron = (a: number, b: number, t: number) => a + (b - a) * t;

/** Cuộn tới một vị trí, đi qua Lenis nếu đang bật */
export function cuonToi(y: number, duration = 1.2) {
  const lenis = (window as unknown as { lenis?: { scrollTo: (y: number, o: object) => void } }).lenis;
  if (lenis) lenis.scrollTo(y, { duration });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

/** Tới một khu theo id. data-den = số màn hình cuộn thêm để khu đó đã diễn xong phần VÀO (khu ghim mở đầu bằng cảnh tối) */
export function toiKhu(hash: string) {
  const el = document.getElementById(hash.replace("#", ""));
  if (!el) return false;
  const y = hash === "#overview" ? 0 : el.getBoundingClientRect().top + window.scrollY + Number(el.dataset.den || 0) * window.innerHeight;
  cuonToi(y, 1.6);
  return true;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
