"use client";

// ─── Khu ngủ ───
// Khu nào cách màn hình hơn một phần ba màn thì cho ngủ: trình duyệt thôi giữ lớp hình, thôi vẽ, video và canvas bên trong tự dừng.
// Trước khi có thứ này trang giữ cùng lúc 71 lớp hình, bằng 88 màn hình xếp chồng (đo 23/12/2026), card đồ hoạ yếu không gánh nổi.
// Cách dùng: đặt data-ngu lên khung ngay bên trong section. Kích thước khung được giữ nguyên nên mốc cuộn không xê dịch.

import { useEffect } from "react";

export const ngu = (e: HTMLElement, co: boolean) => {
  if (co === (e.style.contentVisibility === "hidden")) return;
  if (co) {
    e.style.containIntrinsicSize = `${e.offsetWidth}px ${e.offsetHeight}px`;
    e.style.contentVisibility = "hidden";
  } else {
    e.style.contentVisibility = "";
    e.style.containIntrinsicSize = "";
  }
  e.querySelectorAll("svg").forEach((s) => { if (s.querySelector("animate")) { if (co) s.pauseAnimations(); else s.unpauseAnimations(); } });
};

export default function KhuNgu() {
  useEffect(() => {
    if (!CSS.supports("content-visibility", "hidden") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ds = [...document.querySelectorAll<HTMLElement>("[data-ngu]")], xa = new Map<Element, boolean>();
    let hen = 0, W = window.innerWidth;
    const io = new IntersectionObserver((es) => es.forEach((x) => {
      xa.set(x.target, !x.isIntersecting);
      if (!hen) ngu(x.target as HTMLElement, !x.isIntersecting);
    }), { rootMargin: "35% 0px" });
    ds.forEach((e) => io.observe(e));
    // Đổi bề rộng cửa sổ: đánh thức hết để đo lại chiều cao, xong mới cho ngủ tiếp
    const doi = () => {
      if (window.innerWidth === W) return;
      W = window.innerWidth;
      ds.forEach((e) => ngu(e, false));
      clearTimeout(hen);
      hen = window.setTimeout(() => { hen = 0; ds.forEach((e) => ngu(e, !!xa.get(e))); }, 700);
    };
    window.addEventListener("resize", doi);
    return () => { io.disconnect(); clearTimeout(hen); window.removeEventListener("resize", doi); ds.forEach((e) => ngu(e, false)); };
  }, []);
  return null;
}
