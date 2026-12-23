"use client";

// ─── Work: A.I Flow (dây chuyền trong ống kính) ───
// Dựng 23/12/2026 theo khung A anh Tiến xem (docs/nhap-ai-flow/A-duong-ong.png), ý từ mẫu Pinterest 5U.
//   VÀO  : ống được "thổi" ra theo cuộn, 3 viên bi công cụ lăn vào trạm
//   GIỮA : kịch bản gõ ra → viên cam chạy qua từng trạm, đẩy nhẹ từng bi → video thật bung ra ở cuối ống, lặp liên tục
//   RA   : chữ bị hút vào miệng ống, quầng cam nổ ra phủ màn hình rồi tắt thành đen (khu Studio bắt đầu từ bóng tối)
// Kịch bản là câu mở đầu THẬT của chính video sẽ ra (dịch từ phụ đề). Lượt xem lấy từ 03-AI/AICaseStudy.tsx.
// Ống vẽ sẵn thành ảnh (tools/ai-flow/ve-ong.cjs), vệt nhoè vẽ bằng canvas nên nhẹ.

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowUp, Play } from "lucide-react";
import { doan, gsap, kep, muot, SplitText, tron, useGSAP } from "@/lib/gsap";
import { useGiamChuyenDong } from "@/lib/useGiamChuyenDong";
import { DT, MAY, tai, type Ong } from "./aiPath";

const REELS = [
  { id: "tien", views: "331K", script: "What is the easiest job to make money in America?" },
  { id: "nail", views: "418K", script: "The nail industry looks glamorous. Here is what hides behind it." },
  { id: "neon", views: "275K", script: "Life in America must be easy. That is why everyone wants to come." },
  { id: "dam-dong", views: "213K", script: "There are sides of America nobody shows you." },
  { id: "lam-nail", views: "175K", script: "They work harder than anyone you know." },
  { id: "ba-cu", views: "94K", script: "Have you ever imagined this life?" },
];
const BI = [
  { ten: "Claude", viec: "writes the script", logo: "/images/logos/claude-mark.svg" },
  { ten: "ElevenLabs", viec: "gives it a voice", logo: "/images/logos/elevenlabs.svg" },
  { ten: "HeyGen", viec: "puts a face on it", logo: "/images/logos/heygen-mark.png" },
];
const SO = [
  { v: "3x", l: "content output" },
  { v: "-60%", l: "production cost" },
  { v: "1.5M", l: "views on 6 AI reels" },
];

/** Chấm mềm để đóng thành vệt nhoè */
function cham(mau: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${mau},1)`);
  g.addColorStop(0.45, `rgba(${mau},.72)`);
  g.addColorStop(1, `rgba(${mau},0)`);
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return c;
}

function Reels({ truoc, chay }: { truoc: number; chay: boolean }) {
  const vid = useRef<(HTMLVideoElement | null)[]>([]);
  useEffect(() => {
    vid.current.forEach((v, i) => {
      if (!v) return;
      if (i === truoc && chay) {
        v.currentTime = 0;
        v.play().catch(() => {});
      } else v.pause();
    });
  }, [truoc, chay]);
  return (
    <>
      {REELS.map((r, i) => {
        const o = (((truoc - i) % REELS.length) + REELS.length) % REELS.length; // 0 = vừa ra khỏi ống
        const s = [
          { x: "0%", y: "0%", rotate: -1.5, scale: 1, opacity: 1 },
          { x: "54%", y: "7%", rotate: 8, scale: 0.92, opacity: 1 },
          { x: "-54%", y: "7%", rotate: -9, scale: 0.92, opacity: 1 },
        ][o] || { x: "0%", y: "-62%", rotate: 34, scale: 0.18, opacity: 0 };
        return (
          <motion.figure
            key={r.id}
            initial={false}
            animate={truoc < 0 ? { x: "0%", y: "-62%", rotate: 34, scale: 0.18, opacity: 0 } : s}
            transition={o === 0 ? { type: "spring", stiffness: 210, damping: 15, mass: 0.9, opacity: { duration: 0.12 } } : { type: "spring", stiffness: 150, damping: 19, opacity: { duration: 0.25 } }}
            className="absolute inset-0 overflow-hidden rounded-[7cqw] bg-[#111]"
            style={{ zIndex: 10 - o, boxShadow: "0 0 0 max(3px,1.6cqw) #fff, 0 40px 70px -24px rgba(40,20,10,.6)" }}
            aria-hidden={o !== 0}
          >
            <video ref={(e) => { vid.current[i] = e; }} src={chay && o === 0 ? `/videos/reels/flow/${r.id}.mp4` : undefined} poster={`/videos/reels/flow/${r.id}.webp`} muted loop playsInline preload="none" className="h-full w-full object-cover" />
            <figcaption className={`absolute bottom-[5cqw] left-[5cqw] inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1.5 font-body text-[13px] font-semibold text-[#0c0c0c] transition-opacity duration-300 ${o === 0 ? "opacity-100" : "opacity-0"}`}>
              <Play size={11} className="fill-accent text-accent" />
              {r.views} views
            </figcaption>
          </motion.figure>
        );
      })}
    </>
  );
}

/** Một bản dây chuyền (máy tính hoặc điện thoại). vao.current = 0..1, tiến độ phần VÀO theo cuộn */
function DayChuyen({ o, vao, tinh, children }: { o: Ong; vao: React.RefObject<number>; tinh: boolean; children?: React.ReactNode }) {
  const goc = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const bi = useRef<(HTMLDivElement | null)[]>([]);
  const lan = useRef<(HTMLDivElement | null)[]>([]);
  const vong = useRef<(HTMLSpanElement | null)[]>([]);
  const nhan = useRef<(HTMLDivElement | null)[]>([]);
  const bam = useRef<() => void>(() => {});
  const [truoc, setTruoc] = useState(tinh ? 0 : -1);
  const [ke, setKe] = useState(0); // kịch bản đang gõ
  const [chay, setChay] = useState(false);
  const may = o === MAY;

  useGSAP(
    () => {
      const el = goc.current, c = cv.current;
      if (!el || !c) return;
      const g = c.getContext("2d")!;
      const ong = new window.Image();
      ong.src = o.anh;
      ong.onload = () => { ban = true; };
      const toi = cham("14,52,66"), cam = cham("255,84,20"), sang = cham("255,214,186");
      let k = 1, ban = true, hien = false, xong = false;
      const day = [0, 0, 0], tocDo = [0, 0, 0];
      const vien = { t: -1 };
      let so = 0, truocT = -1;

      const co = () => {
        const r = el.getBoundingClientRect();
        k = el.offsetWidth / o.W;
        const d = Math.min(1.5, window.devicePixelRatio || 1);
        if (r.width === 0) return;
        c.width = Math.round(el.offsetWidth * d);
        c.height = Math.round(el.offsetHeight * d);
        g.setTransform(d * k, 0, 0, d * k, 0, 0);
        ban = true;
      };
      const ro = new ResizeObserver(co);
      ro.observe(el);
      const io = new IntersectionObserver(([e]) => { hien = e.isIntersecting; setChay(e.isIntersecting && e.intersectionRatio > 0.3); if (!hien) dung(); }, { threshold: [0, 0.3, 0.5] });
      io.observe(el);

      // Một lượt chạy: gõ kịch bản → viên cam đi hết ống → video bung ra
      let tl: gsap.core.Timeline | null = null;
      const dung = () => { tl?.kill(); tl = null; vien.t = -1; };
      const chayMotLuot = () => {
        dung();
        const i = so % REELS.length;
        setKe(i);
        truocT = -1;
        tl = gsap.timeline({ onComplete: () => { so++; chayMotLuot(); } });
        tl.set(vien, { t: 0.06 }, 1.25)
          .to(vien, { t: may ? 0.965 : 0.985, duration: 2.5, ease: "power1.inOut" }, 1.25)
          .call(() => { setTruoc(i); }, [], 3.62)
          .set(vien, { t: -1 }, 3.76)
          .to({}, { duration: 1.9 }, 3.8);
      };
      bam.current = () => { if (xong) chayMotLuot(); };

      const vet = (t: number, dai: number, anh: HTMLCanvasElement, r: number, dam: number, n = 24) => {
        for (let j = n; j >= 1; j--) {
          const tt = t - (dai * j) / n;
          if (tt < 0) continue;
          const p = tai(o, tt), f = 1 - j / n, rr = r * (0.82 + f * 0.24);
          g.globalAlpha = dam * f * f;
          g.drawImage(anh, p.x - rr, p.y - rr, rr * 2, rr * 2);
        }
        g.globalAlpha = 1;
      };

      const ve = (_: number, dt: number) => {
        if (!hien || !c.width) return;
        const v = tinh ? 1 : vao.current;
        if (v <= 0 && !ban) return;
        ban = false;
        const giay = gsap.ticker.time;
        g.clearRect(-50, -50, o.W + 100, o.H + 100);

        // Ống hiện dần theo cuộn: tô đường làm khuôn rồi in ảnh ống vào trong khuôn
        const q = muot(doan(v, 0, 0.78));
        if (q > 0 && ong.complete && ong.naturalWidth) {
          if (q < 1) {
            g.save();
            g.beginPath();
            const m = Math.max(1, Math.floor(q * (o.diem.length - 1)));
            for (let j = 0; j <= m; j++) g.lineTo(o.diem[j].x, o.diem[j].y);
            g.lineWidth = o.day + 90;
            g.lineCap = "butt";
            g.strokeStyle = "#000";
            g.stroke();
            g.globalCompositeOperation = "source-in";
            g.drawImage(ong, 0, 0, o.W, o.H);
            g.restore();
            const p = o.diem[m];
            g.globalAlpha = Math.sin(q * Math.PI);
            g.drawImage(cam, p.x - o.day * 0.8, p.y - o.day * 0.8, o.day * 1.6, o.day * 1.6);
            g.drawImage(sang, p.x - o.day * 0.4, p.y - o.day * 0.4, o.day * 0.8, o.day * 0.8);
            g.globalAlpha = 1;
          } else g.drawImage(ong, 0, 0, o.W, o.H);
        }

        // Bi
        const h = Math.min(0.033, dt / 1000);
        const dangChay = vien.t > 0;
        for (let i = 0; i < 3; i++) {
          const a = doan(v, 0.3 + (2 - i) * 0.07, 0.84 + (2 - i) * 0.07);
          const e = 1 - Math.pow(1 - a, 3);
          if (dangChay && truocT < o.tram[i] && vien.t >= o.tram[i]) {
            tocDo[i] += 0.62;
            gsap.fromTo(vong.current[i], { scale: 1, opacity: 0.9 }, { scale: 2.1, opacity: 0, duration: 0.9, ease: "power2.out" });
            gsap.fromTo(lan.current[i], { scale: 1.26 }, { scale: 1, duration: 0.9, ease: "elastic.out(1,0.45)" });
            gsap.fromTo(nhan.current[i], { color: "#ff4000" }, { color: "#0c0c0c", duration: 1.4 });
          }
          tocDo[i] += (-120 * day[i] - 9 * tocDo[i]) * h;
          day[i] += tocDo[i] * h;
          const t = tron(-0.03, o.tram[i], e) + (e >= 1 && !tinh ? Math.sin(giay * 0.8 + i * 1.9) * 0.004 : 0) + day[i];
          const p = tai(o, t);
          const el2 = bi.current[i]!;
          el2.style.opacity = t < 0.02 ? "0" : "1";
          el2.style.transform = `translate3d(${(p.x * k).toFixed(1)}px,${(p.y * k).toFixed(1)}px,0) scale(${k.toFixed(4)})`;
          const logo = lan.current[i]!.firstElementChild as HTMLElement;
          logo.style.transform = `rotate(${(((t - o.tram[i]) * o.dai) / o.r).toFixed(3)}rad)`;
          if (t > 0.03) vet(t, 0.13 + (1 - a) * 0.12, toi, o.r * 1.06, 0.5 * kep(t * 8));
          const nh = nhan.current[i];
          if (nh) { nh.style.opacity = doan(v, 0.86 + i * 0.03, 0.96 + i * 0.01).toFixed(2); }
        }
        // Viên cam
        if (dangChay) {
          vet(vien.t, 0.2, cam, o.r * 0.72, 0.8, 30);
          const p = tai(o, vien.t), r = o.r * 0.78;
          g.drawImage(cam, p.x - r, p.y - r, r * 2, r * 2);
          g.drawImage(sang, p.x - r * 0.55, p.y - r * 0.55, r * 1.1, r * 1.1);
          truocT = vien.t;
        }
        const x = v >= 0.97;
        if (x !== xong) { xong = x; if (x && !tinh) { setTruoc(REELS.length - 1); chayMotLuot(); } else if (!x) { dung(); if (v < 0.6) { setTruoc(-1); so = 0; } } }
        if (x && !tl && !tinh && hien) chayMotLuot();
      };
      co();
      gsap.ticker.add(ve);
      return () => { gsap.ticker.remove(ve); ro.disconnect(); io.disconnect(); dung(); };
    },
    { scope: goc, dependencies: [tinh], revertOnUpdate: true }
  );

  const pc = (x: number, y: number) => ({ left: `${(x / o.W) * 100}%`, top: `${(y / o.H) * 100}%` });
  const choNhan = may
    ? [{ ...pc(346, 316), transform: "translate(0,-50%)" }, { ...pc(708, 262), transform: "translate(-50%,-50%)", textAlign: "center" as const }, { ...pc(1070, 316), transform: "translate(-100%,-50%)", textAlign: "right" as const }]
    : [{ ...pc(124, 150) }, { ...pc(232, 380), transform: "translate(-100%,-50%)", textAlign: "right" as const }, { ...pc(128, 560), transform: "translate(0,-50%)" }];

  return (
    <div ref={goc} className="relative h-full w-full [container-type:inline-size]">
      <canvas ref={cv} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
      {BI.map((b, i) => (
        <div key={b.ten}>
          <div ref={(e) => { bi.current[i] = e; }} className="absolute left-0 top-0 h-0 w-0 opacity-0 will-change-transform" aria-hidden="true">
            <span ref={(e) => { vong.current[i] = e; }} className="absolute rounded-full border-[3px] border-accent opacity-0" style={{ width: o.r * 2, height: o.r * 2, left: -o.r, top: -o.r }} />
            <div
              ref={(e) => { lan.current[i] = e; }}
              className="absolute flex items-center justify-center rounded-full"
              style={{ width: o.r * 2, height: o.r * 2, left: -o.r, top: -o.r, background: "radial-gradient(circle at 34% 26%,#3f7183 0%,#17404f 38%,#0a2430 78%)", boxShadow: "0 26px 40px -14px rgba(10,36,48,.55), inset 0 2px 3px rgba(255,255,255,.35)" }}
            >
              <span className="flex items-center justify-center rounded-full bg-white" style={{ width: o.r * 1.08, height: o.r * 1.08 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.logo} alt="" style={{ width: o.r * 0.64, height: o.r * 0.64 }} className="object-contain" />
              </span>
            </div>
          </div>
          <div ref={(e) => { nhan.current[i] = e; }} className="ai-nhan absolute z-10 font-body text-[14px] leading-[1.35] text-[#0c0c0c] lg:text-[clamp(13px,1.1cqw,18px)]" style={{ ...choNhan[i], opacity: tinh ? 1 : 0 }}>
            <span className="block font-semibold">{b.ten}</span>
            <span className="block text-black/65">{b.viec}</span>
          </div>
        </div>
      ))}

      {/* Kịch bản vào */}
      <div className="ai-the absolute z-20 rounded-[22px] bg-white p-5 shadow-[0_34px_70px_-26px_rgba(40,20,10,.5)] lg:p-[1.5cqw]" style={may ? { left: "3.1%", bottom: "4.6%", width: "20.5%", minWidth: 232, rotate: "-4deg" } : { left: 0, top: 0, width: "86%", rotate: "-2deg" }}>
        <div className="flex items-start gap-3">
          <p className="min-h-[4.6em] flex-1 font-body text-[17px] leading-[1.5] text-[#0c0c0c] lg:min-h-[6em] lg:text-[clamp(15px,1.22cqw,20px)]" aria-live="off">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={ke} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                {REELS[ke].script.split(" ").map((w, i) => (
                  <motion.span key={i} className="inline-block whitespace-pre" initial={tinh ? false : { opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.3, delay: 0.1 + i * 0.07 }}>
                    {w + " "}
                  </motion.span>
                ))}
              </motion.span>
            </AnimatePresence>
          </p>
          <button type="button" onClick={() => bam.current()} aria-label="Run this script through the line" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white shadow-[0_14px_28px_-10px_rgba(255,64,0,.8)] transition-transform duration-300 hover:scale-110 active:scale-90">
            <ArrowUp size={19} strokeWidth={2.6} />
          </button>
        </div>
      </div>

      {children}

      {/* Video ra */}
      <div className="ai-ra absolute z-20 aspect-[172/236] [container-type:inline-size]" style={may ? { left: "77.6%", bottom: "5.2%", width: "13.4%" } : { left: "31%", bottom: "0.5%", width: "38%" }}>
        <Reels truoc={truoc} chay={chay && !tinh} />
      </div>
    </div>
  );
}

function SoLieu({ className }: { className: string }) {
  return (
    <dl className={className}>
      {SO.map((s) => (
        <div key={s.l} className="flex flex-col-reverse">
          <dt className="mt-1.5 font-body text-[14px] leading-[1.35] text-black/65">{s.l}</dt>
          <dd className="font-heading text-[28px] font-bold leading-none tracking-[-0.03em] text-[#0c0c0c] lg:text-[clamp(26px,2.4cqw,40px)]">{s.v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function WorkAI() {
  const tinh = useGiamChuyenDong();
  return <Khu key={tinh ? "tinh" : "dong"} tinh={tinh} />;
}

function Khu({ tinh }: { tinh: boolean }) {
  const khu = useRef<HTMLElement>(null);
  const vo = useRef<HTMLDivElement>(null);
  const phu = useRef<HTMLDivElement>(null);
  const dt = useRef<HTMLDivElement>(null);
  const vaoMay = useRef(0);
  const vaoDt = useRef(0);

  useGSAP(
    () => {
      if (tinh || !khu.current) return;
      const mm = gsap.matchMedia();

      // ── Máy tính: khung đứng lại, VÀO và RA đều theo cuộn
      mm.add("(min-width: 1024px)", () => {
        const san = khu.current!.querySelector<HTMLElement>(".ai-may")!;
        const h2 = san.querySelector<HTMLElement>("h2")!;
        const tach = SplitText.create(h2, { type: "lines,chars", mask: "lines", linesClass: "dong", aria: "auto" });
        const chars = tach.chars as HTMLElement[], khuon = (tach.masks || []) as HTMLElement[];
        const phuDe = san.querySelectorAll<HTMLElement>(".ai-phu");
        gsap.from(chars, { yPercent: 130, rotate: 12, duration: 0.8, ease: "power4.out", stagger: 0.018, scrollTrigger: { trigger: khu.current, start: "top 38%", toggleActions: "play none none reverse" } });
        gsap.from(phuDe, { y: 40, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.09, delay: 0.25, scrollTrigger: { trigger: khu.current, start: "top 30%", toggleActions: "play none none reverse" } });
        const the = san.querySelector<HTMLElement>(".ai-the")!;
        gsap.from(the, { yPercent: 160, rotate: -40, opacity: 0, duration: 0.9, ease: "back.out(1.5)", scrollTrigger: { trigger: khu.current, start: "top 45%", toggleActions: "play none none reverse" } });

        let dich: { x: number; y: number }[] = [], ho = false;
        const TONG = 0.8 + 1.7; // 80% trước khi ghim + quãng ghim (khu cao 270svh)
        const s = { u: 0 };
        gsap.to(s, {
          u: TONG,
          ease: "none",
          scrollTrigger: { trigger: khu.current, start: "top 80%", end: "bottom bottom", scrub: 0.3, onRefresh: () => { dich = []; } },
          onUpdate: () => {
            vaoMay.current = doan(s.u, 0.12, 1.12);
            const ra = doan(s.u, 1.62, TONG - 0.04);
            // Chữ bị hút vào miệng ống bên phải
            if (ra > 0 || ho) {
              if (!dich.length) {
                const m = san.getBoundingClientRect();
                dich = chars.map((c) => { const r = c.getBoundingClientRect(); return { x: m.left + m.width * 0.86 - r.left - r.width / 2, y: m.top + m.height * 0.7 - r.top - r.height / 2 }; });
              }
              ho = ra > 0;
              khuon.forEach((m) => { m.style.overflow = ho ? "visible" : ""; });
              chars.forEach((c, i) => {
                const e = Math.pow(doan(ra, 0.01 * (chars.length - i) * 0.6, 0.34 + 0.01 * (chars.length - i) * 0.6), 2.2);
                c.style.transform = `translate3d(${(dich[i].x * e).toFixed(1)}px,${(dich[i].y * e - Math.sin(e * Math.PI) * 130).toFixed(1)}px,0) rotate(${(e * 300).toFixed(0)}deg) scale(${(1 - e * 0.94).toFixed(3)})`;
              });
              phuDe.forEach((x) => { x.style.opacity = (1 - doan(ra, 0.05, 0.28)).toFixed(3); });
            }
            const R = Math.hypot(window.innerWidth, window.innerHeight);
            const no = Math.pow(doan(ra, 0.42, 0.8), 2);
            phu.current!.style.visibility = no > 0 && ra < 0.985 ? "visible" : "hidden";
            phu.current!.style.clipPath = `circle(${(no * R).toFixed(0)}px at 86% 66%)`;
            phu.current!.style.backgroundColor = gsap.utils.interpolate("#ff4000", "#000000", doan(ra, 0.76, 1)) as string;
            // Đen hẳn thì ẩn cả khu: khu Studio đã nằm sẵn bên dưới, còn tối, bật đèn ngay tại chỗ
            khu.current!.style.visibility = ra >= 0.985 ? "hidden" : "";
            vo.current!.style.transform = `scale(${(1 - 0.035 * (1 - doan(s.u, 0, 0.8))).toFixed(4)})`;
          },
        });
        return () => tach.revert();
      });

      // ── Điện thoại: nội dung chảy dọc, ống thổi ra khi cuộn tới, rời đi thì cả khung thu lại
      mm.add("(max-width: 1023px)", () => {
        const h2 = khu.current!.querySelector<HTMLElement>(".ai-dt h2")!;
        const tach = SplitText.create(h2, { type: "lines,chars", mask: "lines", linesClass: "dong", aria: "auto" });
        gsap.from(tach.chars, { yPercent: 130, rotate: 12, duration: 0.8, ease: "power4.out", stagger: 0.02, scrollTrigger: { trigger: h2, start: "top 82%", toggleActions: "play none none reverse" } });
        const s = { u: 0 };
        gsap.to(s, { u: 1, ease: "none", onUpdate: () => { vaoDt.current = s.u; }, scrollTrigger: { trigger: dt.current, start: "top 78%", end: "top 6%", scrub: 0.3 } });
        gsap.to(vo.current, { scale: 0.86, rotateX: 14, yPercent: -4, opacity: 0.25, transformOrigin: "50% 100%", ease: "none", scrollTrigger: { trigger: khu.current, start: "bottom 72%", end: "bottom 5%", scrub: true } });
        return () => tach.revert();
      });
      return () => mm.revert();
    },
    { scope: khu, dependencies: [tinh], revertOnUpdate: true }
  );

  const nut = useCallback(
    () => (
      <Link href="/ai" className="group inline-flex items-center gap-2 rounded-full bg-[#0c0c0c] px-6 py-3.5 font-body text-[14px] font-semibold text-white transition-transform duration-300 hover:scale-105">
        See the AI workflow
        <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
      </Link>
    ),
    []
  );
  const mota = "I set up AI production lines that turn a single script into localized video ads, with an editor checking every step.";

  return (
    <section ref={khu} id="ai" data-den={tinh ? 0 : 0.36} className={`relative z-10 w-full bg-black ${tinh ? "" : "lg:h-[270svh]"}`} style={{ perspective: "1200px" }}>
      <div className={tinh ? "p-2 md:p-3" : "p-2 md:p-3 lg:sticky lg:top-0 lg:h-svh"}>
        <div ref={vo} data-theme="light" className="hero-shell relative h-full w-full overflow-hidden rounded-[24px] md:rounded-[32px]" style={{ background: "var(--h-bg)" }}>
          <div className="pointer-events-none absolute left-1/2 top-[-8%] h-[1100px] w-[1100px] -translate-x-1/2" style={{ background: "radial-gradient(circle, rgba(255,110,40,.20), transparent 62%)" }} aria-hidden="true" />

          {/* ════════ Máy tính ════════ */}
          <div className="ai-may relative mx-auto hidden h-full items-center justify-center lg:flex">
            <div className="relative aspect-[1416/876]" style={{ width: "min(100%, calc((100svh - 24px) * 1.6164))" }}>
              <DayChuyen o={MAY} vao={vaoMay} tinh={tinh}>
                <div className="absolute inset-x-0 top-[35%] z-10 flex flex-col items-center text-center">
                  <h2 className="font-heading text-[5.2cqw] font-bold leading-[1.03] tracking-[-0.035em] text-[#0c0c0c]">
                    One script in.{" "}
                    <br />
                    <span className="text-accent">Finished ads out.</span>
                  </h2>
                  <p className="ai-phu mt-[1.5cqw] max-w-[34cqw] font-body text-[clamp(14px,1.2cqw,20px)] leading-[1.6] text-black/65">{mota}</p>
                  <div className="ai-phu mt-[1.8cqw]">{nut()}</div>
                </div>
                <SoLieu className="ai-phu absolute bottom-[5%] left-1/2 z-10 flex -translate-x-1/2 gap-[4.6cqw] whitespace-nowrap text-center" />
              </DayChuyen>
            </div>
          </div>

          {/* ════════ Điện thoại ════════ */}
          <div className="ai-dt relative px-4 pb-14 pt-24 sm:px-8 lg:hidden">
            <h2 className="font-heading text-[clamp(38px,11vw,76px)] font-bold leading-[1.02] tracking-[-0.035em] text-[#0c0c0c]">
              One script in.{" "}
              <br />
              <span className="text-accent">Finished ads out.</span>
            </h2>
            <p className="mt-5 max-w-[460px] font-body text-[16px] leading-[1.7] text-black/65">{mota}</p>
            <div ref={dt} className="relative mx-auto mt-10 aspect-[360/800] w-full max-w-[440px]">
              <DayChuyen o={DT} vao={vaoDt} tinh={tinh} />
            </div>
            <SoLieu className="mt-12 grid grid-cols-3 gap-4 border-t border-black/10 pt-7" />
            <div className="mt-8">{nut()}</div>
          </div>
        </div>
        {/* Quầng cam nổ ra từ miệng ống, phủ kín rồi tắt thành đen */}
        <div ref={phu} className="pointer-events-none invisible absolute inset-0 z-30 hidden bg-accent lg:block" aria-hidden="true" />
      </div>
    </section>
  );
}
