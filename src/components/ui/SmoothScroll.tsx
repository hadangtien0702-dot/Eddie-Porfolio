"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { gsap, ScrollTrigger, toiKhu } from "@/lib/gsap";
import { khiDoiMuc, muc, taoBoDo } from "@/lib/suc";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Máy bật "giảm chuyển động": cuộn thường, không cuộn mượt
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Máy yếu: cuộn thẳng của trình duyệt (chạy trên luồng riêng, tay lăn là trang đi ngay). Máy khoẻ: cuộn mượt, bám tay nhanh
    const w = window as unknown as { lenis?: Lenis | null };
    const boDo = taoBoDo();
    gsap.ticker.add(boDo);
    let lenis: Lenis | null = muc() === 0 ? new Lenis({ lerp: 0.17, smoothWheel: true }) : null;

    // Lenis và ScrollTrigger chạy chung một nhịp, nếu không khung ghim lệch 1 khung hình so với nội dung
    lenis?.on("scroll", ScrollTrigger.update);
    const nhip = (giay: number) => lenis?.raf(giay * 1000);
    gsap.ticker.add(nhip);
    gsap.ticker.lagSmoothing(0);

    w.lenis = lenis;
    const thoiMuot = khiDoiMuc(() => { if (muc() > 0 && lenis) { lenis.destroy(); lenis = null; w.lenis = null; } });

    // Mọi link nội trang (#ai, #contact...) đi chung một đường, tới đúng lúc khu đó đã hiện xong
    const bam = (ev: MouseEvent) => {
      if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey) return;
      const a = (ev.target as Element | null)?.closest?.('a[href^="#"], a[href^="/#"]');
      const h = a?.getAttribute("href")?.replace(/^\//, "");
      if (h && h.length > 1 && toiKhu(h)) ev.preventDefault();
    };
    document.addEventListener("click", bam);

    return () => {
      document.removeEventListener("click", bam);
      gsap.ticker.remove(nhip);
      gsap.ticker.remove(boDo);
      thoiMuot();
      lenis?.destroy();
      w.lenis = null;
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
