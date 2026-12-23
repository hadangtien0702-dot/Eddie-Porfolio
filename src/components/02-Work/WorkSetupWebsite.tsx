"use client";

// ─── Work: Studio + UI/UX ───
// Dựng lại chuyển động 23/12/2026 (bản cũ: 4 mảnh giao diện giả chỉ hiện khi rê chuột, khu Studio gần như đen).
//   STUDIO  vào: bóng tối → đèn chớp rồi bật từng cái (đúng vị trí đèn thật trong ảnh)
//           ra : ống kính lao vào màn hình ngắm của máy quay, hiện khung REC, rồi cắt đen
//   UI/UX   vào: hai cửa sổ web bay vào từ hai phía, trang bên trong tự cuộn theo tay
//           ra : cửa sổ văng khỏi màn hình, chữ rơi xuống
// Khung ghim bằng CSS sticky. "Giảm chuyển động": hiện thẳng trạng thái xong.

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useGiamChuyenDong } from "@/lib/useGiamChuyenDong";
import { doan, gsap, muot, SplitText, useGSAP } from "@/lib/gsap";

const ANH = "/images/services/setup-build/IMG_0025.webp"; // 4032x3024
// Vị trí đèn trong ảnh, tính bằng % (x, y, bán kính vùng sáng)
const DEN = [
  { x: 52.5, y: 58, r: 20, mau: "255,190,110" },
  { x: 59.5, y: 45.8, r: 34, mau: "255,248,236" },
  { x: 81.4, y: 38.3, r: 42, mau: "240,246,255" },
];
const MAN_NGAM = { x: 35.6, y: 93.2 }; // màn hình ngắm của máy quay

const WEBSITES = [
  { name: "Thinksmart Insurance", url: "https://thinksmartinsurance.com/en/home", image: "/images/03-Work/web-forum-design/thinksmart-desktop.webp" },
  { name: "Dream Talent", url: "https://dreamtalent.com.vn/", image: "/images/03-Work/web-forum-design/dreamtalent-desktop.webp" },
];

const NUT = "group inline-flex w-fit items-center gap-2.5 rounded-full bg-white px-6 py-3.5 font-body text-[14px] font-semibold text-[#0c0c0c] transition-transform duration-300 hover:scale-105 active:scale-95";
const TIEU_DE = "font-heading font-black uppercase leading-[0.88] tracking-[-0.05em] text-white";

function Studio({ tinh }: { tinh: boolean }) {
  const khu = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (tinh || !khu.current) return;
      const q = gsap.utils.selector(khu);
      const vao = q(".den-vao"), ra = q(".den-ra"), loe = q(".loe"), anh = q(".st-anh")[0], may = q(".st-may")[0], phu = q(".st-phu");
      const tach = SplitText.create(q("h2"), { type: "chars", aria: "auto" });
      const chars = tach.chars as HTMLElement[];

      // Đèn chớp: tắt, loé, tắt, loé, rồi sáng hẳn
      const chop = (i: number) => {
        const t = gsap.timeline();
        t.set(vao[i], { opacity: 0.9 }).set(vao[i], { opacity: 0.05 }, 0.05).set(vao[i], { opacity: 0.7 }, 0.12).set(vao[i], { opacity: 0.1 }, 0.17).to(vao[i], { opacity: 1, duration: 0.35, ease: "power2.out" }, 0.24);
        if (loe[i]) t.fromTo(loe[i], { opacity: 1, scale: 0.4 }, { opacity: 0.3, scale: 1, duration: 0.8, ease: "expo.out" }, 0.22);
        return t;
      };
      gsap.set([vao, loe, phu], { opacity: 0 });
      gsap.set(chars, { opacity: 0 });
      const den = gsap.timeline({ paused: true });
      den.add(chop(0), 0.1).add(chop(1), 0.6).add(chop(2), 1.05).add(chop(3), 1.45);
      // Chữ sáng lên kiểu đèn neon, thứ tự cố định nhưng trông ngẫu nhiên
      chars.forEach((c, i) => {
        const s = 1.15 + ((i * 7) % chars.length) * 0.06;
        den.set(c, { opacity: 1 }, s).set(c, { opacity: 0 }, s + 0.05).set(c, { opacity: 0.6 }, s + 0.11).set(c, { opacity: 0.1 }, s + 0.15).to(c, { opacity: 1, duration: 0.2 }, s + 0.22);
      });
      den.fromTo(phu, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.1 }, 1.9);

      const s = { u: 0 };
      const rong = window.matchMedia("(min-width: 1024px)").matches; // máy tính: khu này nằm sẵn dưới khu A.I
      const TONG = 0.6 + 1.95; // khu cao 295svh
      gsap.to(s, {
        u: TONG,
        ease: "none",
        scrollTrigger: {
          trigger: khu.current,
          start: "top 60%",
          end: "bottom bottom",
          scrub: 0.3,
          onUpdate: (t) => {
            const u = t.progress * TONG;
            if (u > (rong ? 0.54 : 0.3) && den.paused() && den.progress() === 0) den.play();
            if (u < (rong ? 0.4 : 0.12) && den.progress() > 0) den.pause(0);
          },
        },
        onUpdate: () => {
          const a = doan(s.u, 0, 0.8), r = doan(s.u, 1.42, TONG - 0.03);
          const z = muot(doan(r, 0, 0.86));
          const k = (1.22 - 0.22 * muot(a)) * Math.pow(9.5, z);
          // Đưa màn hình ngắm vào giữa khung hình trong lúc lao tới
          anh.style.transform = `translate(-50%,-50%) translate(${((50 - MAN_NGAM.x) * z).toFixed(2)}%,${((50 - MAN_NGAM.y) * z).toFixed(2)}%) scale(${k.toFixed(4)})`;
          ra.forEach((e, i) => { (e as HTMLElement).style.opacity = i === 3 ? (1 - doan(r, 0.5, 0.8) * 0.65).toFixed(3) : "1"; });
          chars.forEach((c, i) => {
            const e = doan(r, 0.02 + ((i * 5) % chars.length) * 0.012, 0.22 + ((i * 5) % chars.length) * 0.012);
            c.style.transform = e > 0 ? `translate3d(${(-e * e * 340).toFixed(0)}px,${(-e * 40).toFixed(0)}px,0) skewX(${(e * 40).toFixed(1)}deg)` : "";
            c.style.filter = e > 0 ? `blur(${(e * 10).toFixed(1)}px)` : "";
          });
          const mat = 1 - doan(r, 0, 0.2);
          (q(".st-chu")[0] as HTMLElement).style.opacity = doan(1 - r, 0.62, 0.8).toFixed(3);
          (q(".st-duoi")[0] as HTMLElement).style.opacity = mat.toFixed(3);
          (q(".st-duoi")[0] as HTMLElement).style.visibility = mat < 0.02 ? "hidden" : "visible";
          may.style.opacity = (doan(r, 0.4, 0.62) * (1 - doan(r, 0.9, 0.93))).toFixed(3);
          may.style.transform = `scale(${(1.5 - 0.5 * muot(doan(r, 0.4, 0.8))).toFixed(3)})`;
          (q(".st-den")[0] as HTMLElement).style.opacity = doan(r, 0.9, 0.96).toFixed(3);
        },
      });
      return () => tach.revert();
    },
    { scope: khu, dependencies: [tinh], revertOnUpdate: true }
  );

  const lop = (cls: string, mask?: string) => (
    <Image src={ANH} alt="" fill sizes="(max-width: 767px) 140vw, 100vw" className={cls} style={mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined} />
  );

  return (
    <section ref={khu} id="studio" data-den={tinh ? 0 : 0.5} className={`relative w-full bg-black ${tinh ? "" : "h-[295svh] lg:-mt-[100svh]"}`}>
      <div className="sticky top-0 h-svh min-h-[560px] w-full overflow-hidden bg-black">
        <div className="st-anh absolute left-1/2 top-1/2 aspect-[4/3] will-change-transform" style={{ width: "max(100vw, 133.4svh)", transform: "translate(-50%,-50%)", transformOrigin: `${MAN_NGAM.x}% ${MAN_NGAM.y}%` }}>
          <Image src={ANH} alt="In-house studio on a shoot day: talent in a leather chair, three lights and a camera rig" fill sizes="(max-width: 767px) 140vw, 100vw" className="object-cover brightness-[0.07]" />
          {DEN.map((d, i) => (
            <div key={i} className="den-ra absolute inset-0">
              <div className="den-vao absolute inset-0">{lop("object-cover", `radial-gradient(circle at ${d.x}% ${d.y}%, #000 0%, rgba(0,0,0,.6) ${d.r * 0.5}%, transparent ${d.r}%)`)}</div>
            </div>
          ))}
          <div className="den-ra absolute inset-0">
            <div className="den-vao absolute inset-0">{lop("object-cover brightness-110")}</div>
          </div>
          {!tinh &&
            DEN.map((d, i) => (
              <span
                key={i}
                className="loe pointer-events-none absolute aspect-square rounded-full mix-blend-screen"
                style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.r * 0.9}%`, translate: "-50% -50%", background: `radial-gradient(circle, rgba(${d.mau},.95) 0%, rgba(${d.mau},.35) 22%, transparent 65%)` }}
              />
            ))}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/40 md:bg-gradient-to-r md:from-black/85 md:via-black/25 md:to-transparent" />

        {/* Khung ngắm máy quay */}
        <div className="st-may pointer-events-none absolute inset-[7%] opacity-0" aria-hidden="true">
          {["left-0 top-0 border-l-[3px] border-t-[3px]", "right-0 top-0 border-r-[3px] border-t-[3px]", "bottom-0 left-0 border-b-[3px] border-l-[3px]", "bottom-0 right-0 border-b-[3px] border-r-[3px]"].map((c) => (
            <span key={c} className={`absolute h-14 w-14 border-white md:h-24 md:w-24 ${c}`} />
          ))}
          <span className="absolute left-8 top-7 flex items-center gap-3 font-body text-[18px] font-semibold text-white md:left-12 md:top-11 md:text-[26px]">
            <span className="h-4 w-4 animate-pulse rounded-full bg-[#ff2a1a] md:h-5 md:w-5" />
            REC
          </span>
        </div>

        <div className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-end px-6 pb-14 md:justify-center md:px-12 md:pb-0 lg:px-16">
          <div className="st-chu">
            <h2 className={`${TIEU_DE} text-[clamp(58px,11vw,176px)]`}>
              Setup{" "}
              <br />& Build
            </h2>
          </div>
          <div className="st-duoi">
            <p className="st-phu mt-6 max-w-[400px] font-body text-[16px] leading-[1.6] text-white/80 md:text-[18px]">
              I built this studio inside the company: room, light, sound and the workflow that keeps it shipping every week.
            </p>
            <div className="st-phu mt-7">
              <Link href="/work/setup-and-build" className={NUT}>
                See the build
                <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
        <div className="st-den pointer-events-none absolute inset-0 z-20 bg-black opacity-0" aria-hidden="true" />
      </div>
    </section>
  );
}

function UiUx({ tinh }: { tinh: boolean }) {
  const khu = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (tinh || !khu.current) return;
      const q = gsap.utils.selector(khu);
      const [a, b] = q(".cs"), trang = q(".cs-trang"), quang = q(".ux-quang");
      const tach = SplitText.create(q("h2"), { type: "chars", aria: "auto" });
      const chars = tach.chars as HTMLElement[];
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: khu.current, start: "top 14%", end: "bottom bottom", scrub: 0.4 } });
      // VÀO (0 → 1)
      tl.fromTo(quang, { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9 }, 0)
        .fromTo(a, { xPercent: -150, yPercent: 60, rotateY: 110, rotateZ: -26, z: -900 }, { xPercent: 0, yPercent: 0, rotateY: 12, rotateZ: -2, z: 0, duration: 1, ease: "power3.out" }, 0)
        .fromTo(b, { xPercent: 190, yPercent: 110, rotateY: -120, rotateZ: 30, z: 700 }, { xPercent: 0, yPercent: 0, rotateY: 16, rotateZ: 1.5, z: 90, duration: 1, ease: "power3.out" }, 0.16)
        .from(chars, { yPercent: (i: number) => (i % 2 ? 190 : -190), rotate: (i: number) => (i % 2 ? 60 : -60), opacity: 0, duration: 0.55, stagger: 0.022, ease: "back.out(1.6)" }, 0.42)
        .from(q(".ux-phu"), { y: 60, opacity: 0, duration: 0.35, stagger: 0.08, ease: "power2.out" }, 0.85)
        // GIỮA: trang web tự cuộn trong khung
        .fromTo(trang, { yPercent: 0 }, { yPercent: -60, duration: 1.15, ease: "power1.inOut" }, 0.62)
        // RA (1.6 → 2.3)
        .to(a, { xPercent: -120, yPercent: -90, rotateZ: -46, rotateY: -70, z: 600, duration: 0.7, ease: "power2.in" }, 1.66)
        .to(b, { xPercent: 70, yPercent: -190, rotateZ: 54, rotateX: 60, z: 800, duration: 0.7, ease: "power2.in" }, 1.72)
        .to(chars, { y: () => window.innerHeight * 0.95, rotate: (i: number) => (i % 2 ? 130 : -110), x: (i: number) => (i % 3 - 1) * 90, duration: 0.6, stagger: { each: 0.014, from: "random" }, ease: "power2.in" }, 1.62)
        .to(q(".ux-phu"), { opacity: 0, y: 60, duration: 0.25 }, 1.6)
        .to(quang, { scale: 2.6, opacity: 0, duration: 0.6 }, 1.75);
      return () => tach.revert();
    },
    { scope: khu, dependencies: [tinh], revertOnUpdate: true }
  );

  return (
    <section ref={khu} id="uiux" data-den={tinh ? 0 : 0.95} className={`relative z-[1] w-full ${tinh ? "py-24" : "pointer-events-none -mt-[100svh] h-[300svh]"}`}>
      <div className={`w-full overflow-hidden ${tinh ? "" : "sticky top-0 flex h-svh min-h-[600px] items-center"}`} style={{ perspective: "1500px" }}>
        <div className="ux-quang pointer-events-none absolute left-[-6%] top-1/2 h-[1000px] w-[1000px] -translate-y-1/2" style={{ background: "radial-gradient(circle, rgba(255,90,20,0.30) 0%, transparent 62%)" }} aria-hidden="true" />
        <div className="pointer-events-auto relative z-10 mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-8 px-6 [transform-style:preserve-3d] md:px-12 lg:grid-cols-[1.45fr_1fr] lg:gap-10 lg:px-16">
          <div className="relative mt-16 h-[min(38svh,300px)] [transform-style:preserve-3d] sm:h-[42svh] lg:mt-0 lg:h-[min(66svh,600px)]">
            {WEBSITES.map((w, i) => (
              <a
                key={w.url}
                href={w.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${w.name} website`}
                className={`cs absolute block overflow-hidden rounded-xl bg-white shadow-[0_50px_100px_-30px_rgba(0,0,0,0.95)] ring-1 ring-white/15 will-change-transform ${i === 0 ? "left-0 top-0 z-0 w-[78%]" : "bottom-0 right-0 z-10 w-[72%] lg:right-4"}`}
              >
                <span className="flex h-7 items-center gap-1.5 bg-[#1b1b1b] px-3 lg:h-9" aria-hidden="true">
                  {[0, 1, 2].map((k) => (
                    <span key={k} className="h-2 w-2 rounded-full bg-white/25" />
                  ))}
                  <span className="ml-3 font-body text-[12px] text-white/70 lg:text-[13px]">{w.url.replace("https://", "").replace(/\/.*$/, "")}</span>
                </span>
                <span className="relative block aspect-[1440/860] overflow-hidden">
                  <span className="cs-trang absolute inset-x-0 top-0 block aspect-[1440/2430]">
                    <Image src={w.image} alt={`${w.name} website`} fill sizes="(max-width: 1024px) 80vw, 640px" className="object-cover object-top" />
                  </span>
                </span>
              </a>
            ))}
          </div>
          <div>
            <h2 className={`${TIEU_DE} text-[clamp(44px,12.5vw,86px)] lg:text-[clamp(48px,5.4vw,92px)]`}>
              Digital{" "}
              <br />
              Platforms
            </h2>
            <p className="ux-phu mt-5 max-w-[400px] font-body text-[16px] leading-[1.6] text-white/75 md:text-[18px]">
              Two live websites: an insurance brand serving families in the US and a recruiter in Vietnam.
            </p>
            <div className="ux-phu mt-7">
              <Link href="/work/web-forum-design" className={NUT}>
                View projects
                <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function WorkSetupWebsite() {
  const tinh = useGiamChuyenDong();
  return (
    <>
      <Studio key={tinh ? "st-tinh" : "st-dong"} tinh={tinh} />
      <UiUx key={tinh ? "ux-tinh" : "ux-dong"} tinh={tinh} />
    </>
  );
}
