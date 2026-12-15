"use client";

// ─── Overview / Hero ───
// Có 2 phương án hero, chọn trong src/data/overview.ts (heroContent.variant):
//   "orbit"  → HeroOrbit  (tiêu đề serif giữa trang, vòng thẻ 3D quanh chân dung)
//   "ribbon" → HeroRibbon (kiểu Turnover: chữ bên trái, dải ruy băng cam quấn quanh chân dung)
// Xem nhanh phương án khác mà không sửa code: thêm ?hero=orbit hoặc ?hero=ribbon vào URL.
//
// Chuyển sang phần Video (08/12/2026): hero KHÔNG bị kéo đi. Nó đứng lại (sticky), lùi nhẹ và tối dần
// theo quãng cuộn, phần kế tiếp trượt lên phủ qua. Chỉ bật ở màn rộng (lg trở lên) và khi hero vừa một màn hình;
// màn nhỏ / hero cao hơn màn / người dùng tắt chuyển động thì cuộn bình thường như cũ.
// Điều kiện để chạy đúng: hero và phần kế tiếp nằm chung MỘT khối cha (xem src/app/page.tsx),
// phần kế tiếp có nền đặc và z-index cao hơn.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { heroContent, type HeroVariant } from "@/data/overview";
import HeroOrbit from "./HeroOrbit";
import HeroRibbon from "./HeroRibbon";

const subscribe = () => () => {};

function readVariant(): HeroVariant {
  const q = new URLSearchParams(window.location.search).get("hero");
  return q === "orbit" || q === "ribbon" ? q : heroContent.variant;
}

const LUI = 0.07; // hero thu nhỏ tối đa 7%
const TOI = 0.62; // lớp tối phủ lên hero tối đa 62%

export default function Overview() {
  const variant = useSyncExternalStore(subscribe, readVariant, () => heroContent.variant);

  const wrap = useRef<HTMLDivElement>(null);
  const cao = useRef(1);
  const ghimRef = useRef(false);
  const [ghim, setGhim] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const tinh = () => {
      cao.current = el.offsetHeight || 1;
      const ok = mq.matches && el.offsetHeight <= window.innerHeight + 1;
      ghimRef.current = ok;
      setGhim(ok);
    };
    tinh();
    const ro = new ResizeObserver(tinh);
    ro.observe(el);
    window.addEventListener("resize", tinh);
    mq.addEventListener("change", tinh);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", tinh);
      mq.removeEventListener("change", tinh);
    };
  }, []);

  const { scrollY } = useScroll();
  // p: 0 = đang ở hero, 1 = phần kế tiếp đã phủ kín
  const p = useTransform(scrollY, (y) => (ghimRef.current ? Math.min(1, Math.max(0, y / cao.current)) : 0));
  const scale = useTransform(p, (v) => 1 - LUI * v);
  const toi = useTransform(p, (v) => TOI * v);
  const visibility = useTransform(p, (v) => (v >= 1 ? "hidden" : "visible"));

  return (
    <motion.div
      ref={wrap}
      style={ghim ? { position: "sticky", top: 0, visibility } : undefined}
      data-hero-ghim={ghim ? "1" : "0"}
    >
      <motion.div className="relative" style={ghim ? { scale, transformOrigin: "50% 42%" } : undefined}>
        {variant === "ribbon" ? <HeroRibbon /> : <HeroOrbit />}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-black"
          style={{ opacity: ghim ? toi : 0 }}
        />
      </motion.div>
    </motion.div>
  );
}
