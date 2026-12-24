"use client";

// Xem một bài đăng cỡ lớn: ảnh bung ra từ đúng ô khách vừa bấm, đóng thì thu về chỗ đó.
import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { posts3d } from "@/data/posts3d";
import { gsap } from "@/lib/gsap";

export type Khung = { left: number; top: number; width: number; height: number };

export default function XemBai({ i, tu, khiDong }: { i: number; tu: Khung; khiDong: () => void }) {
  const b = posts3d[i];
  const nen = useRef<HTMLDivElement>(null);
  const anh = useRef<HTMLDivElement>(null);
  const nut = useRef<HTMLButtonElement>(null);
  const dangDong = useRef(false);

  useEffect(() => {
    const W = window.innerWidth, H = window.innerHeight, k = Math.min((W * 0.88) / b.w, (H * 0.8) / b.h), w = b.w * k, h = b.h * k;
    const t = document.activeElement as HTMLElement | null;
    const lenis = (window as unknown as { lenis?: { stop: () => void; start: () => void } }).lenis;
    lenis?.stop();
    // Máy yếu không có cuộn mượt để dừng: chặn thẳng cú lăn và cú vuốt trong lúc đang xem ảnh
    const chan = (e: Event) => { if (!(e as TouchEvent).touches || (e as TouchEvent).touches.length < 2) e.preventDefault(); };
    window.addEventListener("wheel", chan, { passive: false });
    window.addEventListener("touchmove", chan, { passive: false });
    gsap.fromTo(nen.current, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" });
    gsap.fromTo(anh.current, { left: tu.left, top: tu.top, width: tu.width, height: tu.height, rotateY: 40, borderRadius: 8 }, { left: (W - w) / 2, top: (H - h) / 2, width: w, height: h, rotateY: 0, borderRadius: 20, duration: 0.85, ease: "expo.out" });
    gsap.fromTo(nut.current, { scale: 0 }, { scale: 1, duration: 0.5, delay: 0.3, ease: "back.out(2)" });
    nut.current?.focus({ preventScroll: true });
    return () => { window.removeEventListener("wheel", chan); window.removeEventListener("touchmove", chan); lenis?.start(); t?.focus?.({ preventScroll: true }); };
  }, [b, tu]);

  const dong = useCallback(() => {
    if (dangDong.current) return;
    dangDong.current = true;
    gsap.to(nut.current, { scale: 0, duration: 0.2 });
    gsap.to(nen.current, { opacity: 0, duration: 0.45, delay: 0.08 });
    gsap.to(anh.current, { ...tu, rotateY: -40, borderRadius: 8, opacity: 0.2, duration: 0.5, ease: "power3.in", onComplete: khiDong });
  }, [tu, khiDong]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") dong();
      if (e.key === "Tab") { e.preventDefault(); nut.current?.focus(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [dong]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={b.alt} data-tro="Close" className="pointer-events-auto fixed inset-0 z-[1000]" style={{ perspective: "1200px" }} data-lenis-prevent>
      <div ref={nen} onClick={dong} className="absolute inset-0 cursor-zoom-out bg-black/80 opacity-0 backdrop-blur-md" />
      <div ref={anh} className="pointer-events-none absolute overflow-hidden shadow-[0_60px_160px_-20px_rgba(0,0,0,.9)] will-change-transform">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.src} alt={b.alt} className="h-full w-full object-cover" />
      </div>
      <button ref={nut} type="button" onClick={dong} aria-label="Close" className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0c0c0c] transition-colors hover:bg-accent hover:text-white md:right-8 md:top-8">
        <X size={20} />
      </button>
    </div>,
    document.body
  );
}
