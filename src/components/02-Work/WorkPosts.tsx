"use client";

// ─── Work: Design (cảnh 3D bằng chính các bài đăng) ───
// Thay "The Viral Grid" cũ (WorkSocial.tsx, còn nguyên, chỉ thôi dùng ở trang chủ) từ 23/12/2026.
//   VÀO  : các bài bay từ dưới lên, lát kín cảnh video phía trước (khu này nằm đè lên khu video, nền trong suốt)
//   GIỮA : tường cuộn thành quả cầu quanh dòng chữ (kéo để xoay, bấm để xem) → mở thành đường hầm
//   CUỐI : khoảng 2.000 ô ghép thành chân dung, rê chuột thì ô nổi lên
//   RA   : hút về một đốm lửa, rơi xuống chỗ khu A.I Flow bắt đầu (ống của khu đó cũng mở màn bằng đốm lửa)
// Phần vẽ nằm ở posts/scene.ts. Máy không có WebGL2 hoặc bật "giảm chuyển động": hiện lưới ảnh tĩnh.

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { posts3d } from "@/data/posts3d";
import { useGiamChuyenDong } from "@/lib/useGiamChuyenDong";
import { doan, gsap, kep, useGSAP } from "@/lib/gsap";
import { khiDoiMuc, muc, theoTay } from "@/lib/suc";
import { CanhBaiDang, MOC } from "./posts/scene";
import XemBai, { type Khung } from "./posts/XemBai";

const THU_MUC = "/images/03-Work/posts-3d/";
const TIEU_DE = "The viral grid";
const MO_TA = "Posts for insurance, finance and recruitment, part of 15M+ organic views, plus launch art for AiO Studio, a product I build.";

export default function WorkPosts() {
  const giam = useGiamChuyenDong();
  const [hong, setHong] = useState(false);
  if (giam || hong) return <BanTinh de={!giam} />;
  return <Khu khiHong={() => setHong(true)} />;
}

function NutKho({ className = "" }: { className?: string }) {
  return (
    <Link href="/work/social-post" className={`group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 font-body text-[14px] font-semibold text-[#0c0c0c] transition-transform duration-300 hover:scale-105 active:scale-95 ${className}`}>
      View the archive
      <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
    </Link>
  );
}

/** de = khu A.I Flow vẫn kéo lên đè 30% màn hình, nên chừa chỗ ở đáy */
function BanTinh({ de }: { de: boolean }) {
  return (
    <section id="design" className={`relative z-20 w-full bg-[#080605] px-6 pt-28 md:px-12 ${de ? "pb-[calc(30svh+7rem)]" : "pb-28"}`}>
      <h2 className="font-heading text-[clamp(46px,9vw,140px)] font-black uppercase leading-[0.9] tracking-[-0.05em] text-white">{TIEU_DE}</h2>
      <p className="mt-6 max-w-[520px] font-body text-[17px] leading-[1.65] text-white/75">{MO_TA}</p>
      <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {posts3d.slice(0, 12).map((x) => (
          <Image key={x.src} src={x.src} alt={x.alt} width={400} height={400} sizes="(max-width: 640px) 50vw, 220px" className="aspect-square w-full rounded-2xl object-cover" />
        ))}
      </div>
      <NutKho className="mt-10" />
    </section>
  );
}

function Khu({ khiHong }: { khiHong: () => void }) {
  const khu = useRef<HTMLElement>(null);
  const san = useRef<HTMLDivElement>(null);
  const nen = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const loi1 = useRef<HTMLDivElement>(null);
  const loi2 = useRef<HTMLDivElement>(null);
  const canh = useRef<CanhBaiDang | null>(null);
  const uRef = useRef(-1);
  const [xem, setXem] = useState<{ i: number; o: number; tu: Khung } | null>(null);

  useGSAP(
    () => {
      const el = khu.current, c = cv.current, s = san.current;
      if (!el || !c || !s) return;
      const nho = window.innerWidth < 1024;
      // Điện thoại không có cảnh video phía sau để lát, nên cho các bài bay lên sớm hơn nửa màn; điểm dừng của menu lùi theo
      if (nho) el.dataset.den = "1.42";
      let thay = false, da = false, truocVideo = true, tuoi = true;

      const mo = () => {
        if (da) return;
        da = true;
        try {
          const x = new CanhBaiDang(c, {
            nho, muc: muc(),
            anh: `${THU_MUC}tam-36${nho ? "-dt" : ""}.webp`,
            mat: `${THU_MUC}chan-dung${nho ? "-dt" : ""}.webp`,
            chu: nho ? "THE VIRAL\nGRID" : "THE\nVIRAL\nGRID",
            font: getComputedStyle(el.querySelector("h2")!).fontFamily,
          });
          canh.current = x;
          x.coLai(s.clientWidth, s.clientHeight);
          x.tai().catch(khiHong);
          if (process.env.NODE_ENV !== "production") (window as unknown as { __canh: unknown }).__canh = x;
        } catch {
          khiHong();
        }
      };
      const gan = new IntersectionObserver(([e]) => { if (e.isIntersecting) { mo(); gan.disconnect(); } }, { rootMargin: "2200px 0px" });
      gan.observe(el);
      const nhin = new IntersectionObserver(([e]) => { thay = e.isIntersecting; });
      nhin.observe(s);
      const ro = new ResizeObserver(() => { canh.current?.coLai(s.clientWidth, s.clientHeight); tuoi = true; });
      ro.observe(s);

      const lop = (d: HTMLDivElement | null, v: number, y: number) => {
        if (!d) return;
        d.style.visibility = v < 0.02 ? "hidden" : "visible";
        d.style.opacity = v.toFixed(3);
        d.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      };
      const u = { v: nho ? 0 : -0.2 };
      const tw = gsap.to(u, {
        v: MOC.tong,
        ease: "none",
        scrollTrigger: {
          trigger: el, start: nho ? "top 55%" : "top 20%", end: "bottom bottom", scrub: theoTay(),
          onUpdate: (t) => { if (canh.current) canh.current.keo = kep(t.getVelocity() / 9000, -0.5, 0.5); },
        },
      });
      const ve = (_: number, dt: number) => {
        const v = u.v, x = canh.current;
        const doi = v !== uRef.current || tuoi;
        if (doi && nen.current) {
          uRef.current = v;
          // Máy tính: nền trong suốt cho tới khi các bài đã lát kín. Điện thoại: tối sẵn
          nen.current.style.opacity = nho ? "1" : doan(v, 0.7, 0.86).toFixed(3);
          c.style.pointerEvents = nho || v > 0.6 ? "auto" : "none";
          const a = doan(v, MOC.lui[1] - 0.12, MOC.lui[1] + 0.12), b = doan(v, MOC.ham[0] - 0.02, MOC.ham[0] + 0.16);
          lop(loi1.current, a * (1 - b), (1 - a) * 46 - b * 70);
          const p = doan(v, MOC.ghep[1] - 0.18, MOC.ghep[1] + 0.05), q = doan(v, MOC.tan[0] - 0.06, MOC.tan[0] + 0.14);
          lop(loi2.current, p * (1 - q), (1 - p) * 60 - q * 60);
          // Video phía sau đã bị che kín thì cho nghỉ
          const thayVideo = v < 0.9;
          if (!nho && thayVideo !== truocVideo) {
            truocVideo = thayVideo;
            const vd = document.querySelector<HTMLVideoElement>("#work video");
            if (thayVideo) { if (thay) vd?.play().catch(() => {}); } else vd?.pause();
          }
        }
        if (!thay || !x || v <= 0 || v >= MOC.tong) { if (doi && x?.san && (v <= 0 || v >= MOC.tong)) c.style.visibility = "hidden"; tuoi = false; return; }
        c.style.visibility = "visible";
        x.doNhip(dt);
        x.ve(v, Math.min(0.05, dt / 1000));
        tuoi = false;
      };
      gsap.ticker.add(ve);
      const thoi = khiDoiMuc(() => canh.current?.haMuc(muc()));
      return () => {
        thoi(); gsap.ticker.remove(ve); tw.kill(); gan.disconnect(); nhin.disconnect(); ro.disconnect();
        canh.current?.xoa(); canh.current = null;
      };
    },
    { scope: khu }
  );

  // Chuột và ngón tay: kéo ngang để xoay quả cầu, bấm vào một bài để xem lớn
  const keo = useRef<{ x: number; y: number; di: number } | null>(null);
  const trongCau = () => uRef.current > MOC.lui[1] - 0.25 && uRef.current < MOC.ham[0] + 0.05;
  const vitri = (e: React.PointerEvent) => {
    const r = cv.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 };
  };
  const di = (e: React.PointerEvent) => {
    const x = canh.current;
    if (!x) return;
    const p = vitri(e);
    if (e.pointerType === "mouse") { x.chuot.tx = p.x; x.chuot.ty = p.y; x.chuot.co = true; }
    const k = keo.current;
    if (k) {
      const dx = e.clientX - k.x, dy = e.clientY - k.y;
      k.x = e.clientX; k.y = e.clientY; k.di += Math.abs(dx) + Math.abs(dy);
      x.vYaw = kep(x.vYaw * 0.4 - dx * 0.16, -9, 9); if (e.pointerType === "mouse") x.vPitch = kep(x.vPitch * 0.4 + dy * 0.08, -4, 4);
      x.tro = -1;
    } else if (e.pointerType === "mouse") x.tro = trongCau() ? x.tim(p.x, p.y) : -1;
    cv.current!.style.cursor = !trongCau() ? "" : keo.current ? "grabbing" : x.tro >= 0 ? "pointer" : "grab";
    cv.current!.dataset.tro = trongCau() ? (x.tro >= 0 && !keo.current ? "Open" : p.x > -0.1 ? "Drag" : "") : "";
  };
  const buong = (e: React.PointerEvent) => {
    const k = keo.current, x = canh.current;
    keo.current = null;
    if (!k || !x || k.di > 8 || !trongCau()) return;
    const p = vitri(e), o = x.tim(p.x, p.y), r = cv.current!.getBoundingClientRect();
    if (o < 0) return;
    const f = x.khung(o, r.width, r.height);
    setXem({ i: x.loai(o), o, tu: { ...f, left: f.left + r.left, top: f.top + r.top } });
  };
  const dong = useCallback(() => setXem(null), []);
  useEffect(() => () => { document.body.style.cursor = ""; }, []);

  return (
    <section
      ref={khu}
      id="design"
      data-den={MOC.lui[1] + 0.22}
      className="pointer-events-none relative z-20 w-full lg:-mt-[200vh]"
      style={{ height: `${(MOC.tong + 1) * 100}svh` }}
    >
      <div ref={san} data-ngu="" className="sticky top-0 h-svh w-full overflow-hidden">
        <div ref={nen} className="absolute inset-0 bg-[#080605] lg:opacity-0" style={{ backgroundImage: "radial-gradient(60% 60% at 50% 50%, rgba(255,64,0,.17), transparent 70%)" }} aria-hidden="true" />
        <canvas
          ref={cv}
          className="absolute inset-0 h-full w-full touch-pan-y"
          aria-hidden="true"
          onPointerMove={di}
          onPointerDown={(e) => { keo.current = { x: e.clientX, y: e.clientY, di: 0 }; if (trongCau()) e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerUp={buong}
          onPointerCancel={() => { keo.current = null; }}
          onPointerLeave={() => { if (canh.current) { canh.current.chuot.co = false; canh.current.chuot.tx = 0; canh.current.chuot.ty = 0; canh.current.tro = -1; } }}
        />
        <h2 className="sr-only font-heading">{TIEU_DE}</h2>

        <div ref={loi1} className="pointer-events-none invisible absolute inset-x-0 bottom-0 flex flex-col items-start gap-5 px-5 pb-7 opacity-0 md:flex-row md:items-end md:justify-between md:px-10 md:pb-9">
          <div className="max-w-[400px]">
            <p className="font-body text-[16px] leading-[1.6] text-white/85 [text-shadow:0_1px_18px_#080605] md:text-[17px]">{MO_TA}</p>
            <p className="mt-2 font-body text-[14px] text-white/65 [text-shadow:0_1px_18px_#080605]">Drag to spin. <span className="lg:hidden">Tap</span><span className="max-lg:hidden">Click</span> a post to open it.</p>
          </div>
          <NutKho className="pointer-events-auto shrink-0" />
        </div>

        <div ref={loi2} className="pointer-events-none invisible absolute inset-x-0 top-[13svh] px-5 opacity-0 md:px-10 lg:top-auto lg:bottom-[13svh]">
          <h3 className="font-heading text-[clamp(52px,8.6vw,150px)] font-black leading-[0.88] tracking-[-0.055em] text-white [text-shadow:0_10px_60px_rgba(60,12,0,.45)]">
            Look
            <br />
            closer.
          </h3>
          <p className="mt-4 max-w-[320px] font-body text-[17px] font-medium leading-[1.5] text-white [text-shadow:0_1px_20px_rgba(60,12,0,.7)] md:mt-6 md:text-[19px]">Every tile is one of those pieces.</p>
        </div>
      </div>
      {xem && <XemBai i={xem.i} tu={xem.tu} khiDong={dong} />}
    </section>
  );
}
