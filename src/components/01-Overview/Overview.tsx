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
// Lao vào kính (23/12/2026): trước khi phần kế tiếp trượt lên, cuộn thêm LAO màn hình thì cả hero phóng to quanh tấm kính
// "VIDEO STRATEGIST" cho tới khi màu cam của kính phủ kín. Quãng cuộn đó do khối đệm ở cuối file tạo ra.
// Điều kiện để chạy đúng: hero và phần kế tiếp nằm chung MỘT khối cha (xem src/app/page.tsx),
// phần kế tiếp có nền đặc và z-index cao hơn.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useMotionTemplate, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { heroContent, type HeroVariant } from "@/data/overview";
import HeroOrbit from "./HeroOrbit";
import HeroRibbon from "./HeroRibbon";
import { ScrollTrigger } from "@/lib/gsap";
import { ngu } from "@/components/ui/KhuNgu";

const subscribe = () => () => {};

function readVariant(): HeroVariant {
  const q = new URLSearchParams(window.location.search).get("hero");
  return q === "orbit" || q === "ribbon" ? q : heroContent.variant;
}

const LAO = 0.95; // quãng cuộn để lao vào kính, tính bằng màn hình
const DEM = 0.8; // cuộn tới đây (màu cam gần phủ kín) thì khu Films bắt đầu ghim ngay tại chỗ và mở khe kính
const TO = 17; // phóng to tối đa
// Tâm tấm kính trong khung cảnh 1400 x 1100 (khớp VISOR ở HeroRibbon.tsx)
const KINH = { x: (535.7 + 144) / 1400, y: (284.3 + 58) / 1100 };

export default function Overview() {
  const variant = useSyncExternalStore(subscribe, readVariant, () => heroContent.variant);

  const wrap = useRef<HTMLDivElement>(null);
  const cao = useRef(1);
  const ghimRef = useRef(false);
  const kinh = useRef({ x: 0, y: 0, W: 1, H: 1 });
  const [ghim, setGhim] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const tinh = () => {
      cao.current = el.offsetHeight || 1;
      const ok = mq.matches && el.offsetHeight <= window.innerHeight + 1;
      ghimRef.current = ok;
      // offset* không tính transform, nên đo được cả khi hero đang phóng to
      const k = el.querySelector<HTMLElement>("[data-kinh]");
      if (k) {
        let x = k.offsetWidth * KINH.x, y = k.offsetHeight * KINH.y;
        for (let e: HTMLElement | null = k; e && e !== el; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
        kinh.current = { x, y, W: el.offsetWidth, H: el.offsetHeight };
      }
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

  // Khối đệm vừa thêm hoặc bớt làm mọi khu bên dưới xê dịch: tính lại mốc cuộn
  useEffect(() => { ScrollTrigger.refresh(); }, [ghim]);

  const { scrollY } = useScroll();
  const muot = useSpring(scrollY, { stiffness: 900, damping: 60, mass: 0.25 });
  // z: 0 = đang ở hero, 1 = đã chui qua kính
  const z = useTransform(muot, (y) => (ghimRef.current ? Math.min(1, Math.max(0, y / (cao.current * LAO))) : 0));
  const e = useTransform(z, (v) => v * v * (3 - 2 * v));
  const transform = useMotionTemplate`translate3d(${useTransform(e, (v) => (kinh.current.W / 2 - kinh.current.x) * v)}px,${useTransform(e, (v) => (kinh.current.H / 2 - kinh.current.y) * v)}px,0) scale(${useTransform(e, (v) => Math.exp(Math.log(TO) * v))})`;
  const goc = useTransform(e, () => `${kinh.current.x}px ${kinh.current.y}px`);
  const cam = useTransform(z, [0.5, 0.9], [0, 1]);
  const vien = useTransform(z, [0, 0.35], [0, 1]);
  const visibility = useTransform(scrollY, (y) => (ghimRef.current && y >= cao.current * (DEM + 0.5) ? "hidden" : "visible"));

  // Hero ghim nằm dưới khu Films rất lâu dù đã bị che kín: qua khỏi tấm kính là cho ngủ hẳn
  useMotionValueEvent(scrollY, "change", (y) => {
    const e = wrap.current?.firstElementChild as HTMLElement | null;
    if (e && CSS.supports("content-visibility", "hidden")) ngu(e, ghimRef.current && y >= cao.current * (DEM + 0.5));
  });

  return (
    <>
    <motion.div
      ref={wrap}
      style={ghim ? { position: "sticky", top: 0, visibility, overflow: "hidden" } : undefined}
      data-ngu=""
      data-hero-ghim={ghim ? "1" : "0"}
    >
      <motion.div className="relative" style={ghim ? { transform, transformOrigin: goc, willChange: "transform" } : undefined}>
        {variant === "ribbon" ? <HeroRibbon /> : <HeroOrbit />}
      </motion.div>
      {/* Viền tối kiểu ống kính khép lại, rồi màu cam của kính phủ kín */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_75%_at_50%_50%,transparent_45%,rgba(20,4,0,.72))]" style={{ opacity: ghim ? vien : 0 }} />
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_50%,#ffb27a,#ff6a1f_42%,#ff4000_78%)]" style={{ opacity: ghim ? cam : 0 }} />
    </motion.div>
    {ghim && <div aria-hidden style={{ height: `${DEM * 100}svh`, marginBottom: "-100svh" }} />}
    </>
  );
}
