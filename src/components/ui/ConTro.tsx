"use client";

// ─── Con trỏ biết nói ───
// Rê chuột vào chỗ có data-tro="Play" thì một viên tròn cam bám theo chuột, ghi đúng việc sẽ xảy ra khi bấm.
// Chỗ khác giữ con trỏ thường của máy. Chỉ chạy trên máy có chuột; tắt khi khách bật giảm chuyển động.

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

export default function ConTro() {
  const vien = useRef<HTMLDivElement>(null);
  const chu = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const v = vien.current, c = chu.current;
    if (!v || !c || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const x = gsap.quickTo(v, "x", { duration: 0.32, ease: "power3" }), y = gsap.quickTo(v, "y", { duration: 0.32, ease: "power3" });
    let dang = "", ex = 0, ey = 0, truocX = 0;
    const xet = () => {
      const el = document.elementFromPoint(ex, ey)?.closest("[data-tro],a,button:not([data-tro])") as HTMLElement | null, t = el?.dataset.tro || "";
      // Nền cam thì viên tròn đổi sang đen cho khỏi chìm
      if (t) { const d = el!.dataset.troNen === "cam"; v.style.backgroundColor = d ? "#0c0c0c" : ""; c.style.color = d ? "#ffffff" : ""; }
      if (t === dang) return;
      if (t) c.textContent = t;
      if (t && !dang) { gsap.set(v, { x: ex, y: ey }); }
      gsap.to(v, { scale: t ? 1 : 0, duration: t ? 0.5 : 0.28, ease: t ? "back.out(1.9)" : "power2.in", overwrite: "auto" });
      if (t && dang) gsap.fromTo(c, { yPercent: 80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3 });
      dang = t;
    };
    const di = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ex = e.clientX; ey = e.clientY; x(ex); y(ey); xet();
      // Kéo nhanh thì viên tròn nghiêng theo hướng kéo
      gsap.to(v, { rotate: gsap.utils.clamp(-16, 16, (ex - truocX) * 0.9), duration: 0.3, overwrite: "auto" });
      truocX = ex;
    };
    const nhan = () => dang && gsap.to(v, { scale: 0.8, duration: 0.15 });
    const tha = () => dang && gsap.to(v, { scale: 1, duration: 0.5, ease: "elastic.out(1.2,0.4)" });
    const ra = () => { ex = ey = -1; xet(); };
    // Cuộn trang làm thứ nằm dưới chuột đổi dù chuột đứng yên
    let hen = 0;
    const cuon = () => { if (hen) return; hen = window.setTimeout(() => { hen = 0; xet(); }, 120); };
    window.addEventListener("pointermove", di, { passive: true });
    window.addEventListener("pointerdown", nhan); window.addEventListener("pointerup", tha);
    window.addEventListener("scroll", cuon, { passive: true });
    document.documentElement.addEventListener("pointerleave", ra);
    return () => {
      window.removeEventListener("pointermove", di); window.removeEventListener("pointerdown", nhan); window.removeEventListener("pointerup", tha);
      window.removeEventListener("scroll", cuon); document.documentElement.removeEventListener("pointerleave", ra); clearTimeout(hen);
    };
  }, []);

  return (
    <div ref={vien} className="no-print pointer-events-none fixed left-0 top-0 z-[1500] -ml-11 -mt-11 flex h-[88px] w-[88px] scale-0 items-center justify-center overflow-hidden rounded-full bg-accent print:hidden" aria-hidden="true">
      <span ref={chu} className="font-heading text-[16px] font-bold tracking-[-0.02em] text-[#0c0c0c]" />
    </div>
  );
}
