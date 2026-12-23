"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { gsap, ScrollTrigger, toiKhu } from "@/lib/gsap";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Máy bật "giảm chuyển động": cuộn thường, không cuộn mượt
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, duration: 1.2, smoothWheel: true });

    // Lenis và ScrollTrigger chạy chung một nhịp, nếu không khung ghim lệch 1 khung hình so với nội dung
    lenis.on("scroll", ScrollTrigger.update);
    const nhip = (giay: number) => lenis.raf(giay * 1000);
    gsap.ticker.add(nhip);
    gsap.ticker.lagSmoothing(0);

    const w = window as unknown as { lenis?: Lenis | null };
    w.lenis = lenis;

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
      lenis.destroy();
      w.lenis = null;
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
