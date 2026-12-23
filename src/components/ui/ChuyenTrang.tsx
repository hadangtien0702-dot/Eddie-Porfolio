"use client";

// ─── Chuyển cảnh giữa các trang ───
// Bấm vào link nội bộ: các tấm màn dâng lên che kín → hiện tên trang sắp tới → đổi trang → màn mở ra.
// Bắt mọi thẻ <a> nội bộ ở mức document, nên trang nào cũng có mà không phải sửa từng link.
// Link có thể tự khai: data-ten (tên hiện trên màn), data-mau (màu màn). Nút dùng router.push thì gọi diTrang().
// Về trang chủ từ trang con: quay lại đúng khu đã bấm (bảng VE), không về đầu trang.
// Giảm chuyển động: không làm gì, link chạy như thường.

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const TEN: Record<string, string> = {
  "/": "Eddie",
  "/ai": "A.I Flow",
  "/resume": "Resume",
  "/ho-so": "Hồ sơ",
  "/casestudy/thinksmart": "Thinksmart Insurance",
  "/casestudy/dreamtalent": "Dream Talent",
  "/work/setup-and-build": "Setup & Build",
  "/work/web-forum-design": "Digital Platforms",
  "/work/social-post": "The Archive",
  "/work/video-editor": "Video",
  "/work/ai-applications": "A.I Applications",
};
const VE: Record<string, string> = {
  "/ai": "#ai",
  "/resume": "#contact",
  "/casestudy/thinksmart": "#case-study",
  "/casestudy/dreamtalent": "#case-study",
  "/work/setup-and-build": "#studio",
  "/work/web-forum-design": "#uiux",
  "/work/social-post": "#design",
  "/work/video-editor": "#films",
  "/work/ai-applications": "#ai",
};
const TAM = 6;

type Lenis = { stop: () => void; start: () => void; resize: () => void; scrollTo: (y: number, o: object) => void };
const lenis = () => (window as unknown as { lenis?: Lenis | null }).lenis;
const SU_KIEN = "di-trang";

/** Đổi trang bằng mã (thay cho router.push) mà vẫn có màn chuyển cảnh */
export function diTrang(href: string) {
  window.dispatchEvent(new CustomEvent(SU_KIEN, { detail: href }));
}

export default function ChuyenTrang() {
  const router = useRouter();
  const path = usePathname();
  const goc = useRef<HTMLDivElement>(null);
  const chu = useRef<HTMLDivElement>(null);
  const cho = useRef<{ path: string; hash: string; den: Promise<void> } | null>(null);
  const hen = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const di = useCallback(
    (href: string, ten?: string, mau?: string) => {
      const g = goc.current, u = new URL(href, window.location.href);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !g) { router.push(href); return; }
      if (cho.current) return;
      let hash = u.hash;
      if (u.pathname === "/" && hash !== "#contact") hash = VE[window.location.pathname] || hash;
      const toi = mau || "#ff4000", sang = toi.toLowerCase() === "#ff4000";
      const tam = gsap.utils.toArray<HTMLElement>(".ct-tam", g), c = chu.current!;
      c.replaceChildren(...[...(ten || TEN[u.pathname] || "")].map((x) => {
        const s = document.createElement("span"), i = document.createElement("span");
        s.className = "inline-block overflow-hidden whitespace-pre pb-[0.12em] -mb-[0.12em] px-[0.03em] -mx-[0.03em]"; i.className = "ct-chu inline-block"; i.textContent = x; s.append(i); return s;
      }));
      c.style.color = sang ? "#0c0c0c" : "#ffffff";
      tam.forEach((t) => { t.style.background = sang ? "linear-gradient(180deg,#ff7c38,#ff4d0c 34%,#ff4000 62%,#d23200)" : toi; });
      g.style.visibility = "visible"; g.style.pointerEvents = "auto";
      lenis()?.stop();
      router.prefetch(u.pathname);
      const den = new Promise<void>((ok) => {
        gsap.timeline({ onComplete: ok })
          .fromTo(tam, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.55, ease: "expo.inOut", stagger: { each: 0.045, from: "center" } }, 0)
          // Vừa che kín là đổi trang ngay, tên trang chạy tiếp trong lúc chờ
          .call(() => router.push(u.pathname + u.search, { scroll: !hash }), [], 0.7)
          .fromTo(c.querySelectorAll(".ct-chu"), { yPercent: 115, rotate: 9 }, { yPercent: 0, rotate: 0, duration: 0.5, ease: "power4.out", stagger: 0.016 }, 0.34);
      });
      cho.current = { path: u.pathname, hash, den };
      // Mạng quá chậm hoặc trang lỗi: đừng nhốt khách sau tấm màn
      clearTimeout(hen.current);
      hen.current = setTimeout(() => { if (cho.current) window.location.href = u.pathname + hash; }, 9000);
    },
    [router]
  );

  // Trang mới đã dựng xong: đặt đúng chỗ cuộn rồi mới mở màn
  useEffect(() => {
    const k = cho.current, g = goc.current;
    if (!k || !g || k.path !== path) return;
    let huy = false;
    (async () => {
      await k.den;
      await new Promise((r) => setTimeout(r, k.hash ? 260 : 80));
      if (huy) return;
      clearTimeout(hen.current);
      const l = lenis();
      l?.resize();
      ScrollTrigger.refresh();
      const el = k.hash ? document.getElementById(k.hash.slice(1)) : null;
      const y = el ? el.getBoundingClientRect().top + window.scrollY + Number(el.dataset.den || 0) * window.innerHeight : 0;
      if (l) l.scrollTo(y, { immediate: true, force: true }); else window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, el ? 450 : 30));
      if (huy) return;
      cho.current = null;
      l?.start();
      const tam = gsap.utils.toArray<HTMLElement>(".ct-tam", g);
      gsap.timeline({ onComplete: () => { g.style.visibility = "hidden"; g.style.pointerEvents = "none"; } })
        .to(chu.current!.querySelectorAll(".ct-chu"), { yPercent: -115, rotate: -6, duration: 0.36, ease: "power3.in", stagger: 0.01 }, 0)
        .set(tam, { transformOrigin: "50% 0%" }, 0.2)
        .to(tam, { scaleY: 0, duration: 0.68, ease: "expo.inOut", stagger: { each: 0.045, from: "edges" } }, 0.2);
    })();
    return () => { huy = true; };
  }, [path]);

  useEffect(() => {
    const bam = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const u = new URL(a.href, window.location.href);
      if (u.origin !== window.location.origin || u.pathname === window.location.pathname || /\.[a-z0-9]{2,4}$/i.test(u.pathname)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      di(u.pathname + u.search + u.hash, a.dataset.ten, a.dataset.mau);
    };
    const goi = (e: Event) => di((e as CustomEvent<string>).detail);
    document.addEventListener("click", bam, true);
    window.addEventListener(SU_KIEN, goi);
    return () => { document.removeEventListener("click", bam, true); window.removeEventListener(SU_KIEN, goi); };
  }, [di]);

  return (
    <div ref={goc} className="no-print pointer-events-none invisible fixed inset-0 z-[2000] print:hidden" aria-hidden="true">
      <div className="absolute inset-0 flex">
        {Array.from({ length: TAM }, (_, i) => <span key={i} className={`ct-tam -mr-px h-full flex-1 will-change-transform ${i >= 4 ? "max-md:hidden" : ""}`} style={{ transform: "scaleY(0)" }} />)}
      </div>
      <div ref={chu} className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-5 text-center font-heading text-[clamp(44px,9.5vw,168px)] font-black leading-[0.95] tracking-[-0.055em]" />
    </div>
  );
}
