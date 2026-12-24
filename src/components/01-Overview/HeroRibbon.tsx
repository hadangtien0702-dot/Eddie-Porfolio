"use client";

// ─── Hero phương án 2: "Ribbon" (kiểu Turnover) ───
// Chữ bên trái (tiêu đề sans đậm, dòng 2 màu cam), số liệu;
// bên phải: chân dung với dải ruy băng cam 3D (render từ Blender) quấn quanh người;
// 3 thẻ dịch vụ nổi bên phải.

import { Fragment, useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useGiamChuyenDong } from "@/lib/useGiamChuyenDong";
import Link from "next/link";
import { ArrowRight, BarChart3, Clapperboard, Play, Sparkles } from "lucide-react";
import { heroContent, heroRibbon, overviewHeading } from "@/data/overview";
import ReelModal from "./ReelModal";
import RibbonText from "./RibbonText";
import { useMuc } from "@/lib/suc";
import { gsap } from "@/lib/gsap";

const EASE = [0.22, 1, 0.36, 1] as const;
const ICONS = { clapperboard: Clapperboard, sparkles: Sparkles, chart: BarChart3 };

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE },
});

/** Tiêu đề dựng từng chữ từ dưới khuôn che lên */
function ChuDung({ text, tre, className = "" }: { text: string; tre: number; className?: string }) {
  let k = 0;
  return (
    <span className={`block ${className}`} aria-hidden="true">
      {text.split(" ").map((w, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="inline-block overflow-hidden whitespace-nowrap px-[0.06em] pb-[0.16em] -mx-[0.06em] -mb-[0.16em]">
            {[...w].map((c, j) => (
              <motion.span key={j} className="inline-block origin-bottom-left will-change-transform" initial={{ y: "118%", rotate: 14 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 0.85, delay: tre + k++ * 0.024, ease: [0.16, 1, 0.3, 1] }}>
                {c}
              </motion.span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

/** Số liệu đếm lên lúc mở trang. HTML gốc vẫn ghi số cuối, Google và máy tắt JS đọc đúng số */
function DemSo({ text }: { text: string }) {
  const r = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const m = text.match(/^(\D*)([\d.]+)(.*)$/), el = r.current;
    if (!m || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const le = (m[2].split(".")[1] || "").length, o = { v: 0 };
    const t = gsap.to(o, { v: +m[2], duration: 1.5, delay: 0.75, ease: "power3.out", onStart: () => { el.style.minWidth = `${el.offsetWidth}px`; }, onUpdate: () => { el.textContent = m[1] + o.v.toFixed(le) + m[3]; }, onComplete: () => { el.textContent = text; } });
    return () => { t.kill(); el.textContent = text; };
  }, [text]);
  return <span ref={r} className="inline-block tabular-nums">{text}</span>;
}

// ─── Cảnh bên phải (khung chung 1400 × 1100) ───
// Chọn trong src/data/overview.ts → heroRibbon.character:
//   "3d"    → nhân vật 3D dựng & render bằng Blender (đầu xẻ lát, kính cam "VIDEO STRATEGIST",
//             ruy băng quấn quanh) — 1 ảnh trong suốt ribbon-character.webp, chữ đã in sẵn trong ảnh.
//   "photo" → ảnh chân dung thật (hero.png) kẹp giữa 2 lớp ruy băng 3D:
//             ribbon-back.webp (sau người) và ribbon-front.webp (đè lên người).
//   "glass" → nhân vật tạo bằng Google Flow, tách nền trong Photoshop (assets/hero-source/hero-flow-B2-rong.psd),
//             kẹp giữa 2 lớp ruy băng KÍNH MỜ: ribbon-glass-back.webp · ribbon-glass-character.webp
//             (đã nhoè sẵn ở chỗ nằm dưới ruy băng trước) · ribbon-glass-front.webp. Ba ảnh cùng khung 1400 × 1100.
//             Ảnh ruy băng KHÔNG có chữ: chữ do RibbonText vẽ lên canvas và chạy dọc theo dải.
const SCENE = { w: 1400, h: 1100 };
const IMG = { x: 60, y: 40, w: 820, h: Math.round((820 * 905) / 561) };
const FLOAT = { animate: { y: [0, -10, 0] }, transition: { duration: 7, repeat: Infinity, ease: "easeInOut" as const } };
// Ruy băng kính trôi ít hơn: phần nhoè dưới kính nằm sẵn trong ảnh nhân vật, trôi xa quá sẽ lệch khỏi dải kính.
const FLOAT_GLASS = { animate: { y: [0, -6, 0] }, transition: { duration: 7, repeat: Infinity, ease: "easeInOut" as const } };

/** Một lớp ảnh phủ kín khung cảnh 1400 × 1100. */
function SceneLayer({ href }: { href: string }) {
  return (
    <svg viewBox={`0 0 ${SCENE.w} ${SCENE.h}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      <image href={href} x={0} y={0} width={SCENE.w} height={SCENE.h} />
    </svg>
  );
}

// ─── Tấm kính cam "VIDEO STRATEGIST" sống động (15/12/2026, anh Tiến: "anh muốn cái kính nó wiggle") ───
// Kính vẫn nằm sẵn trong ảnh nhân vật. Lớp này là bản tách riêng (ribbon-glass-visor.webp, tạo bằng
// assets/hero-source/kinh-mo/tach-kinh-mat.py) đặt chồng khít lên đúng chỗ đó, rồi:
//   1. gợn sóng: nhiễu chạy chậm đẩy điểm ảnh bên trong kính 2–5 đơn vị, cắt lại theo đúng hình kính
//      nên mép kính không xê dịch (không lộ chỗ trống phía sau);
//   2. vệt sáng chéo lướt qua kính mỗi 5 giây;
//   3. quầng cam thở nhẹ quanh kính.
// Người dùng bật "giảm chuyển động" thì không vẽ lớp này (kính đứng yên như ảnh gốc).
const VISOR = { x: 535.7, y: 284.3, w: 287.9, h: 111.4, href: "/images/01-Overview/ribbon-glass-visor.webp" };

function VisorLayer() {
  const reduce = useGiamChuyenDong();
  const id = useId().replace(/:/g, "");
  const nhe = useMuc() > 0; // máy yếu: bỏ gợn sóng (bộ lọc nhiễu, thứ nặng nhất trang), giữ vệt sáng lướt
  if (reduce) return null;
  const { x, y, w, h, href } = VISOR;
  return (
    <svg viewBox={`0 0 ${SCENE.w} ${SCENE.h}`} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <filter id={`gon-${id}`} x={x - 20} y={y - 20} width={w + 40} height={h + 40} filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.032" numOctaves={1} seed={4} result="nhieu">
            <animate attributeName="baseFrequency" dur="6s" repeatCount="indefinite" values="0.009 0.032;0.012 0.04;0.009 0.032" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="nhieu" scale={3} xChannelSelector="R" yChannelSelector="G">
            <animate attributeName="scale" dur="3.4s" repeatCount="indefinite" values="2;5;2" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
          </feDisplacementMap>
        </filter>
        <filter id={`quang-${id}`} x={x - 60} y={y - 60} width={w + 120} height={h + 120} filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <mask id={`hinh-${id}`} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h} style={{ maskType: "alpha" }}>
          <image href={href} x={x} y={y} width={w} height={h} />
        </mask>
        <linearGradient id={`vet-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 3. quầng cam thở (nằm dưới, tràn ra ngoài mép kính) */}
      {!nhe && <image href={href} x={x} y={y} width={w} height={h} filter={`url(#quang-${id})`} style={{ mixBlendMode: "screen" }} opacity={0}>
        <animate attributeName="opacity" dur="4.2s" repeatCount="indefinite" values="0;0.45;0" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
      </image>}

      <g mask={`url(#hinh-${id})`}>
        {/* 1. kính gợn sóng, cắt theo hình kính */}
        {!nhe && <image href={href} x={x} y={y} width={w} height={h} filter={`url(#gon-${id})`} />}
        {/* 2. vệt sáng lướt từ trái sang phải trong 1,3 giây, nghỉ 3,7 giây */}
        <rect y={y - 30} width={90} height={h + 60} fill={`url(#vet-${id})`} transform={`skewX(-22)`} style={{ mixBlendMode: "screen" }} x={x}>
          <animate attributeName="x" dur="5s" repeatCount="indefinite" values={`${x - 40};${x + w + 160};${x + w + 160}`} keyTimes="0;0.26;1" calcMode="spline" keySplines="0.4 0 0.2 1;0 0 1 1" />
        </rect>
      </g>
    </svg>
  );
}

// Lúc mở trang dải ruy băng quấn quanh người: nửa sau quét từ trái sang, nửa trước quét ngược lại
const quet = (tu: "trai" | "phai", tre: number) => ({
  initial: { clipPath: tu === "trai" ? "inset(-20% 100% -20% -20%)" : "inset(-20% -20% -20% 100%)" },
  animate: { clipPath: "inset(-20% -20% -20% -20%)" },
  transition: { duration: 1.15, delay: tre, ease: [0.65, 0, 0.2, 1] as const },
});

function RibbonScene() {
  const full = { x: 0, y: 0, width: SCENE.w, height: SCENE.h };
  // "glass": ruy băng sau (+ chữ chạy) → nhân vật → ruy băng trước (+ chữ chạy)
  if (heroRibbon.character === "glass") {
    return (
      <div className="relative h-full w-full" aria-hidden="true">
        <motion.div {...quet("trai", 0.55)} className="absolute inset-0">
          <motion.div {...FLOAT_GLASS} className="absolute inset-0">
            <SceneLayer href="/images/01-Overview/ribbon-glass-back.webp" />
            <RibbonText part="back" opacity={0.8} />
          </motion.div>
        </motion.div>
        <SceneLayer href="/images/01-Overview/ribbon-glass-character.webp" />
        <VisorLayer />
        <motion.div {...quet("phai", 1.1)} className="absolute inset-0">
          <motion.div {...FLOAT_GLASS} className="absolute inset-0">
            <SceneLayer href="/images/01-Overview/ribbon-glass-front.webp" />
            <RibbonText part="front" />
          </motion.div>
        </motion.div>
      </div>
    );
  }
  return (
    <svg viewBox={`0 0 ${SCENE.w} ${SCENE.h}`} className="h-full w-full overflow-visible" aria-hidden="true">
      {heroRibbon.character === "3d" ? (
        <motion.image {...FLOAT} href="/images/01-Overview/ribbon-character.webp" {...full} />
      ) : (
        <>
          <motion.image {...FLOAT} href="/images/01-Overview/ribbon-back.webp" {...full} />
          <image href="/images/01-Overview/hero.png" x={IMG.x} y={IMG.y} width={IMG.w} height={IMG.h} />
          <motion.image {...FLOAT} href="/images/01-Overview/ribbon-front.webp" {...full} />
        </>
      )}
    </svg>
  );
}

export default function HeroRibbon() {
  const [reelOpen, setReelOpen] = useState(false);
  const d = heroRibbon;
  const vo = useRef<HTMLDivElement>(null);
  const canh = useRef<HTMLDivElement>(null);
  const the = useRef<HTMLDivElement>(null);
  const quang = useRef<HTMLDivElement>(null);

  // Cảnh nghiêng theo chuột, thẻ và quầng sáng trôi ngược để thấy chiều sâu.
  // Người và ruy băng phải đi CHUNG một khối: phần nhoè dưới kính vẽ sẵn trong ảnh người, tách ra là lệch.
  useEffect(() => {
    const v = vo.current;
    if (!v || !window.matchMedia("(hover: hover) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches) return;
    const q = (e: Element | null, p: string, d2 = 0.9) => gsap.quickTo(e, p, { duration: d2, ease: "power3" });
    gsap.set(canh.current, { transformPerspective: 1300, transformOrigin: "50% 60%" });
    const f = [q(canh.current, "rotationY"), q(canh.current, "rotationX"), q(canh.current, "x"), q(the.current, "x", 0.7), q(the.current, "y", 0.7), q(quang.current, "x", 1.4), q(quang.current, "y", 1.4)];
    const di = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || window.scrollY > window.innerHeight * 0.2) return;
      const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      [x * 11, -y * 7, x * -16, x * 34, y * 26, x * -90, y * -70].forEach((n, i) => f[i](n));
    };
    v.addEventListener("pointermove", di);
    return () => v.removeEventListener("pointermove", di);
  }, []);

  return (
    <section id="overview" className="relative w-full bg-primary p-2 md:p-3">
      <div
        ref={vo}
        data-theme={heroContent.theme}
        className="hero-shell relative flex w-full flex-col overflow-hidden rounded-[24px] md:rounded-[32px]
                   lg:block lg:h-[calc(100svh-24px)] lg:min-h-[720px]"
        style={{ background: "var(--h-bg)" }}
      >
        {/* Quầng cam mềm phía sau chân dung */}
        <div
          ref={quang}
          className="pointer-events-none absolute right-[8%] top-[18%] h-[80vh] w-[80vh] rounded-full opacity-70"
          style={{ background: "radial-gradient(circle, rgba(255,110,40,0.28) 0%, rgba(255,64,0,0.08) 45%, transparent 70%)" }}
        />

        {/* ════════ TEXT (trái) ════════ */}
        <div className="relative z-30 px-6 pt-28 md:px-12 lg:absolute lg:left-[5%] lg:top-0 lg:w-[46%] lg:px-0 lg:pt-[150px]">
          <motion.span
            {...fadeUp(0.05)}
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-body text-[12px] font-medium text-[var(--h-fg)]"
            style={{ background: "var(--h-card)", boxShadow: "var(--h-shadow)" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {d.badge}
          </motion.span>

          <h1
            aria-label={`${d.titleLine1} ${d.titleLine2}`}
            className="mt-6 font-heading font-bold tracking-[-0.035em] text-[var(--h-fg)]
                       text-[clamp(40px,5vw,80px)] leading-[1.02]"
          >
            <ChuDung text={d.titleLine1} tre={0.1} />
            <ChuDung text={d.titleLine2} tre={0.4} className="text-accent" />
          </h1>

          <motion.p
            {...fadeUp(0.28)}
            className="mt-5 max-w-[460px] font-body text-[14px] leading-[1.7] text-[var(--h-muted)] md:text-[16px]"
          >
            {overviewHeading.description}
          </motion.p>

          <motion.div {...fadeUp(0.4)} className="mt-8 flex items-center gap-3 md:gap-6">
            <Link
              href={d.primaryCta.href}
              className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-3.5 font-body text-[13px] md:px-6 md:text-[14px] font-semibold text-white
                         shadow-[0_12px_30px_-10px_rgba(255,64,0,0.7)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              {d.primaryCta.label}
              <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
            <button onClick={() => setReelOpen(true)} className="group inline-flex items-center gap-3 text-left">
              <span
                className="flex h-11 w-11 shrink-0 items-center md:h-12 md:w-12 justify-center rounded-full transition-transform duration-300 group-hover:scale-105"
                style={{ background: "var(--h-card)", boxShadow: "var(--h-shadow)" }}
              >
                <Play size={15} className="ml-0.5 fill-accent text-accent" />
              </span>
              <span>
                <span className="block whitespace-nowrap font-body text-[13px] font-semibold text-[var(--h-fg)] md:text-[14px]">{d.reel.label}</span>
                <span className="hidden font-body text-[12px] text-[var(--h-muted)] sm:block">{d.reel.sub}</span>
              </span>
            </button>
          </motion.div>

          {/* Số liệu */}
          <motion.dl {...fadeUp(0.52)} className="mt-10 grid grid-cols-2 gap-y-6 sm:flex sm:gap-0 lg:mt-10 lg:grid lg:max-w-[340px] lg:gap-y-6 xl:mt-12 xl:flex xl:max-w-none xl:gap-0">
            {d.stats.map((s, i) => (
              <Fragment key={s.label}>
                {i > 0 && <span className="mx-6 hidden w-px self-stretch sm:block lg:hidden xl:block" style={{ background: "var(--h-faint)" }} />}
                <div>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-heading text-[24px] font-bold leading-none tracking-tight text-[var(--h-fg)] md:text-[28px]">
                    <DemSo text={s.value} />
                  </dd>
                  <dd className="mt-2 font-body text-[12px] text-[var(--h-muted)]">{s.label}</dd>
                </div>
              </Fragment>
            ))}
          </motion.dl>
        </div>

        {/* Thẻ "Latest Case Study" dưới trái: anh Tiến bỏ 15/12/2026 cho cột chữ trái gọn hơn (dữ liệu vẫn ở overview.ts → latestWork). */}

        {/* ════════ SCENE: chân dung + ruy băng ════════ */}
        <motion.div
          initial={{ opacity: 0, y: 130, scale: 1.08 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.35, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mt-4 h-[60vh] w-full
                     lg:absolute lg:bottom-0 lg:left-[34%] lg:mt-0 lg:h-[80%] lg:w-auto lg:aspect-[1400/1100]
                     xl:left-[32%] xl:h-[88%]"
        >
          {/* Mobile: khung rộng hơn màn hình, canh giữa theo thân người. data-kinh: Overview đo chỗ tấm kính từ khung này để lao vào */}
          <div
            ref={canh}
            data-kinh
            className={`absolute bottom-0 left-1/2 aspect-[1400/1100] h-full lg:static lg:translate-x-0 ${
              heroRibbon.character === "glass" ? "-translate-x-1/2" : "-translate-x-[38%]"
            }`}
          >
            <RibbonScene />
          </div>
        </motion.div>

        {/* ════════ 3 thẻ dịch vụ (phải) ════════ */}
        <div ref={the} className="absolute right-[2%] top-[19%] z-30 hidden flex-col gap-[3.5vh] lg:flex xl:right-[3.5%] xl:top-[17%] xl:gap-[4.5vh]">
          {d.services.map((s, i) => {
            const Icon = ICONS[s.icon];
            return (
              <motion.div key={s.title} initial={{ opacity: 0, x: 140, rotateY: -60 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} transition={{ type: "spring", stiffness: 120, damping: 15, delay: 0.95 + i * 0.13 }} style={{ transformPerspective: 900 }} className={i === 1 ? "xl:ml-8 xl:-mr-8" : ""}>
                <Link
                  href={s.href}
                  className="group relative flex w-[196px] items-center gap-3 rounded-[18px] p-2.5 pr-4 xl:w-[270px] xl:items-start xl:gap-3.5 xl:p-4"
                  style={{ background: "var(--h-card)", boxShadow: "var(--h-shadow)" }}
                >
                  {/* Đường nối + chấm (kiểu Turnover) */}
                  <span className="pointer-events-none absolute -left-16 top-1/2 hidden w-16 items-center xl:flex">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-white shadow-[0_0_0_3px_rgba(255,64,0,0.25)]" />
                    <span className="h-px flex-1" style={{ background: "var(--h-faint)" }} />
                  </span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent">
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-body text-[14px] font-semibold text-[var(--h-fg)]">{s.title}</span>
                    <span className="mt-1 hidden font-body text-[12px] leading-snug text-[var(--h-muted)] xl:block">{s.text}</span>
                  </span>
                  <span
                    className="mt-1 hidden h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--h-fg)] transition-colors duration-300 group-hover:bg-accent group-hover:text-white xl:flex"
                    style={{ boxShadow: "inset 0 0 0 1px var(--h-faint)" }}
                  >
                    <ArrowRight size={13} />
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* ════════ Scroll down (dưới phải) ════════ */}
        <motion.div {...fadeUp(0.9)} className="absolute bottom-[5%] right-[4%] z-30 hidden flex-col items-center gap-2 xl:flex">
          <span className="font-body text-[11px] font-medium text-[var(--h-fg)]">Scroll Down</span>
          <span className="flex h-7 w-[18px] justify-center rounded-full pt-1.5" style={{ boxShadow: "inset 0 0 0 1.5px var(--h-fg)" }}>
            <motion.span
              className="h-1.5 w-[2px] rounded-full bg-[var(--h-fg)]"
              animate={{ y: [0, 6, 0], opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
          <span className="h-8 w-px" style={{ background: "var(--h-fg)" }} />
        </motion.div>
      </div>

      <ReelModal open={reelOpen} onClose={() => setReelOpen(false)} src={heroContent.reel.src} label={d.reel.label} />
    </section>
  );
}
