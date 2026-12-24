"use client";

// ─── Case Study: hai cánh cửa ───
// Bản trước (hai thẻ tối + hộp chữ) nằm trong git, trước ngày 23/12/2026. Thẻ cũ CaseCard vẫn còn ở CaseStudyLayouts.tsx.
//   VÀO  : hai cánh cửa lao vào từ hai bên, đập vào nhau giữa màn hình
//   GIỮA : cửa Thinksmart mở rộng (-66% lăn số, sách bay quanh) → cửa Dream Talent mở rộng (48h lăn số, ảnh xoè ra)
//   RA   : hai cửa kéo sang hai bên, phần Liên hệ hiện ra ở giữa (Contact kéo lên nằm sẵn phía sau)
// Điện thoại: cùng cảnh đó nhưng cửa trên / cửa dưới. Giảm chuyển động: hai tấm xếp dọc, không ghim.
// `a` = vị trí khe cửa, 0 là mép đầu, 1 là mép cuối màn hình.

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { caseStudies } from "@/data/casestudy";
import { useGiamChuyenDong } from "@/lib/useGiamChuyenDong";
import { doan, gsap, kep, muot, tron, useGSAP } from "@/lib/gsap";
import { theoTay } from "@/lib/suc";

const D = "/images/02-CaseStudy/cua/";
const T = { vao: [-0.6, 0.08], moA: [0.5, 1.0], doi: [1.6, 2.15], ve: [2.75, 3.02], ra: [3.02, 3.62], tong: 3.62 } as const;
const RONG = 0.86, RONG_DT = 0.79; // cửa đang mở chiếm bao nhiêu màn hình (máy tính, điện thoại)

type Vat = { src: string; x: number; y: number; w: number; r: number; z: number; ti: number };
// x, y tính từ tâm cửa, đơn vị % của cạnh ngắn màn hình; z lớn hơn 0 thì đứng trước con số
const SACH: Vat[] = [
  { src: "sach-iul-max-funded", x: 55, y: -21, w: 31, r: 10, z: 2, ti: 0.84 },
  { src: "sach-iul", x: 14, y: 31, w: 25, r: -10, z: 2, ti: 0.85 },
  { src: "sach-term-life", x: 50, y: 30, w: 27, r: 7, z: 1, ti: 1.15 },
  { src: "sach-ebtp", x: -13, y: -28, w: 25, r: -12, z: -1, ti: 1.11 },
  { src: "sach-kaizen", x: 22, y: -30, w: 22, r: 14, z: -1, ti: 1.14 },
];
const ANH: Vat[] = [
  { src: "anh-tiec", x: -44, y: 27, w: 52, r: -6, z: 2, ti: 1.5 },
  { src: "anh-keo-co", x: -12, y: 35, w: 34, r: 5, z: 2, ti: 1.5 },
  { src: "anh-doi", x: 8, y: -31, w: 36, r: -4, z: -1, ti: 1.5 },
  { src: "anh-vuong-mien", x: -36, y: -26, w: 44, r: 6, z: -1, ti: 1.715 },
  { src: "anh-san", x: -64, y: -6, w: 34, r: -9, z: -1, ti: 1.715 },
];

const CUA = [
  { cs: caseStudies[0], so: "-66%", ten: "Thinksmart Insurance", nhan: "cost per acquisition on paid video, down from a $180 to $200 peak", mo: "Four years building the video team behind 100% of the company's marketing leads.", nut: "Read the Thinksmart case", vat: SACH },
  { cs: caseStudies[1], so: "48h", ten: "Dream Talent", nhan: "from the end of the event to a graded highlight film", mo: "Event, recruitment and company films, made in-house from script to final delivery.", nut: "Read the Dream Talent case", vat: ANH },
] as const;

/** Con số lăn như đồng hồ đếm: mỗi chữ số là một dải dọc, kéo theo biến --p (0 tới 1) */
function SoLan({ chu }: { chu: string }) {
  let k = 0;
  return (
    <span className="flex leading-none" aria-hidden="true">
      {[...chu].map((c, i) => {
        if (!/\d/.test(c)) return <span key={i} className="so-dau">{c}</span>;
        const n = +c + 10 * (++k + 1);
        return (
          <span key={i} className="relative inline-block h-[1em] overflow-hidden" style={{ paddingInline: "0.04em", marginInline: "-0.04em" }}>
            <span className="invisible">{c}</span>
            <span className="so-dai absolute inset-x-0 top-0 flex flex-col items-center" data-n={n}>
              {Array.from({ length: n + 1 }, (_, j) => <span key={j} className="block h-[1em] leading-none">{j % 10}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function RuotCua({ i, tinh }: { i: 0 | 1; tinh: boolean }) {
  const c = CUA[i], toi = i === 0;
  const vat = (truoc: boolean) =>
    c.vat.filter((v) => (v.z > 0) === truoc).map((v) => (
      <div key={v.src} className={`cua-vat pointer-events-none absolute left-1/2 top-1/2 will-change-transform ${tinh && v.y > 20 ? "max-lg:hidden" : ""}`} data-src={v.src} style={{ width: `calc(${v.w} * var(--ngan))`, aspectRatio: v.ti, marginLeft: `calc(${-v.w / 2} * var(--ngan))`, marginTop: `calc(${-v.w / v.ti / 2} * var(--ngan))`, ...(tinh ? { transform: `translate(calc(${v.x} * var(--ngan)), calc(${v.y} * var(--ngan))) rotate(${v.r}deg)` } : {}) }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${D}${v.src}.webp`} alt="" loading="lazy" decoding="async" className={`h-full w-full object-contain ${toi ? "drop-shadow-[0_40px_40px_rgba(90,20,0,.45)]" : "rounded-[14px] object-cover shadow-[0_40px_80px_-20px_rgba(0,0,0,.9)] ring-1 ring-white/25"}`} />
      </div>
    ));
  return (
    <>
      {/* Không để nền phẳng: cửa cam là phòng chụp có đèn, sau lưng là tường quảng cáo thật; cửa đen là hình sân khấu tiệc cuối năm */}
      <div className="absolute inset-0" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${D}${toi ? "anh-nen-cam" : "anh-nen"}.webp`} alt="" loading="lazy" className={`cua-nen h-full w-full object-cover ${toi ? "" : "opacity-45"}`} />
        <div className={`absolute inset-0 ${toi ? "bg-[radial-gradient(56%_60%_at_46%_44%,#ff8b48_0%,rgba(255,98,30,.96)_34%,rgba(255,64,0,.66)_64%,rgba(150,32,0,.35)_100%)]" : "bg-[radial-gradient(70%_70%_at_55%_45%,rgba(5,6,14,.35),#05060e_92%)]"}`} />
        {toi && <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_46%,rgba(96,18,0,.8)_62%,rgba(96,18,0,.92)_80%)] lg:hidden" />}
        {toi && <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(96,18,0,.94),rgba(96,18,0,.55)_24%,transparent_46%),linear-gradient(to_bottom,rgba(120,26,0,.5),transparent_22%)]" />}
      </div>
      <div className={`cua-tam absolute left-1/2 h-0 w-0 will-change-transform ${tinh ? "top-[42%]" : "top-1/2"}`}>
        {vat(false)}
        <div className={`cua-so absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-heading font-black tracking-[-0.07em] ${toi ? "text-[#0c0c0c]" : "text-white"}`} style={{ fontSize: tinh ? "min(calc(58 * var(--ngan)), 33vw)" : "calc(58 * var(--ngan))" }}>
          <SoLan chu={c.so} />
        </div>
        {vat(true)}
      </div>
      <div className={`cua-ten absolute top-0 px-5 pt-[96px] md:px-10 lg:pt-[112px] ${toi ? "left-0 text-white" : "right-0 text-right text-white max-lg:bottom-0 max-lg:top-auto max-lg:left-0 max-lg:right-auto max-lg:pb-6 max-lg:text-left"}`}>
        <h3 className="font-heading text-[24px] font-bold leading-[1.1] tracking-[-0.03em] md:text-[30px]">{c.ten}</h3>
      </div>
      <div className={`cua-chu absolute bottom-0 px-5 pb-7 md:px-10 md:pb-10 ${toi ? `left-0 text-white ${tinh ? "" : "max-lg:bottom-[21%]"}` : "right-0 text-white max-lg:bottom-[52px] max-lg:left-0"}`} style={{ width: "min(540px, 100%)" }}>
        <p className="font-heading text-[19px] font-bold leading-[1.25] tracking-[-0.02em] md:text-[24px]"><span className="sr-only">{c.so} </span>{c.nhan}</p>
        <p className={`mt-2.5 max-w-[440px] font-body text-[15px] leading-[1.55] md:text-[16px] ${toi ? "text-white/90" : "text-white/80"}`}>{c.mo}</p>
        <Link href={`/casestudy/${c.cs.id}`} data-mau={toi ? "#ff4000" : "#05060e"} data-ten={c.ten} className={`group mt-5 inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 font-body text-[14px] font-semibold transition-transform duration-300 hover:scale-105 active:scale-95 bg-white text-[#0c0c0c]`}>
          {c.nut}
          <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </>
  );
}

export default function CaseStudy() {
  const tinh = useGiamChuyenDong();
  return <Khu key={tinh ? "tinh" : "dong"} tinh={tinh} />;
}

function Khu({ tinh }: { tinh: boolean }) {
  const khu = useRef<HTMLElement>(null);
  const san = useRef<HTMLDivElement>(null);
  const ngoai = useRef<(HTMLDivElement | null)[]>([]);
  const trong = useRef<(HTMLDivElement | null)[]>([]);
  const khe = useRef<HTMLDivElement>(null);
  const toi = useRef<(u: number) => void>(() => {});
  const rong = useRef(-1); // cửa nào đang mở rộng: bấm vào thì vào trang, bấm cửa đang hẹp thì mở nó ra

  useGSAP(
    () => {
      if (tinh || !khu.current || !san.current) return;
      const s = san.current;
      const lay = <E extends HTMLElement>(i: number, q: string) => gsap.utils.toArray<E>(q, trong.current[i]!);
      const P = [0, 1].map((i) => ({
        tam: lay<HTMLElement>(i, ".cua-tam")[0], so: lay<HTMLElement>(i, ".so-dai"), chu: lay<HTMLElement>(i, ".cua-chu")[0], ten: lay<HTMLElement>(i, ".cua-ten")[0], nen: lay<HTMLElement>(i, ".cua-nen")[0],
        khoi: lay<HTMLElement>(i, ".cua-so")[0],
        vat: CUA[i].vat.map((v) => ({ v, el: trong.current[i]!.querySelector<HTMLElement>(`[data-src="${v.src}"]`)! })),
      }));
      let W = 1, H = 1, ngang = true, cham = false, don = 9;
      const u = { v: T.vao[0] }, c = { x: 0, y: 0 };
      const doX = gsap.quickTo(c, "x", { duration: 0.7, ease: "power3" }), doY = gsap.quickTo(c, "y", { duration: 0.7, ease: "power3" });
      const chuot = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; doX(e.clientX / W - 0.5); doY(e.clientY / H - 0.5); };
      s.addEventListener("pointermove", chuot);

      const ve = (v: number, t: number) => {
        // Mép hai cửa: bình thường trùng nhau ở khe `a`
        const TO = ngang ? RONG : RONG_DT;
        let a = 0.5;
        const mA = muot(doan(v, ...T.moA)), mD = muot(doan(v, ...T.doi)), mV = muot(doan(v, ...T.ve));
        a = tron(0.5, TO, mA); a = tron(a, 1 - TO, mD); a = tron(a, 0.5, mV);
        const vao = Math.pow(doan(v, ...T.vao), 1.55), r = doan(v, ...T.ra), ra = r * r * (3 - 2 * r);
        const mep = [a * vao * (1 - ra), 1 - (1 - a) * vao * (1 - ra)];
        const L = ngang ? W : H, truc = ngang ? "X" : "Y", quay = ngang ? "Y" : "X";
        for (const i of [0, 1] as const) {
          const lui = i === 0 ? (mep[0] - 1) * L : mep[1] * L, nghieng = (i === 0 ? -1 : 1) * (ngang ? 1 : -1) * (ra * 38 + (1 - vao) * 10);
          const an = i === 0 ? mep[0] <= 0.001 : mep[1] >= 0.999;
          const n = ngoai.current[i]!, tr = trong.current[i]!;
          n.style.visibility = an ? "hidden" : "visible";
          if (an) continue;
          n.style.transform = `translate${truc}(${lui.toFixed(1)}px) rotate${quay}(${nghieng.toFixed(2)}deg)`;
          tr.style.transform = `translate${truc}(${(-lui).toFixed(1)}px)`;
          const be = i === 0 ? mep[0] : 1 - mep[1], mo = kep((be - 0.5) / (TO - 0.5)), tam = i === 0 ? (be * L) / 2 : L - (be * L) / 2;
          const p = P[i], nua = kep((be - (1 - TO)) / (TO - 0.5)); // 0 = cửa đang ép hẹp, 1 = từ nửa màn trở lên
          const co = ngang ? tron(0.1, 1, kep((be - 0.1) / (TO - 0.1))) : tron(tron(0.3, 0.8, nua), 1, mo);
          // Điện thoại: cửa hẹp thì số nép sang phải, tên nằm bên trái
          const cx = ngang ? tam : tron(W * 0.81, W / 2, nua), cy = ngang ? H * 0.47 : i === 0 ? tron(be * H - 46, tam + 26 - mo * H * 0.06, nua) : tron(H - be * H / 2, tam - 10 - mo * H * 0.06, nua);
          p.tam.style.transform = `translate3d(${(cx - W / 2).toFixed(1)}px,${(cy - H / 2).toFixed(1)}px,0) scale(${co.toFixed(4)})`;
          // Số lăn ngay lúc hai cửa đập vào nhau; sách và ảnh chờ tới khi cửa đó mở ra
          const q = i === 0 ? doan(v, 0.42, 1.22) : doan(v, 1.68, 2.42), qe = 1 - Math.pow(1 - doan(v, -0.2, 0.5), 3);
          p.so.forEach((d, k) => { const N = +d.dataset.n!; d.style.transform = `translate3d(0,${(-kep(qe * 1.12 - k * 0.12) * N).toFixed(3)}em,0)`; });
          // Sách bay lên từ dưới, ảnh xoè ra từ giữa; đứng yên thì trôi nhẹ và lệch theo chuột
          p.vat.forEach(({ v: o, el }, k) => {
            const e0 = doan(q, 0.08 + k * 0.09, 0.6 + k * 0.09), e = 1 - Math.pow(1 - e0, 4), ng = don, hep = ngang ? 1 : 0.6, cao = ngang ? 1 : o.y > 0 ? 0.6 : 0.94;
            const x = o.x * hep * ng * (i ? e : 1), y = i ? o.y * cao * ng * e : tron(H * (0.95 + k * 0.1), o.y * cao * ng, e);
            const troi = Math.sin(t * 0.9 + k * 1.7) * 9, sau = o.z > 0 ? 1.5 + o.z * 0.7 : 0.5;
            el.style.transform = `translate3d(${(x - c.x * 46 * sau).toFixed(1)}px,${(y + troi - c.y * 34 * sau).toFixed(1)}px,0) rotate(${(o.r + (1 - e) * (i ? -30 : 90) * (k % 2 ? 1 : -1) + Math.sin(t * 0.6 + k) * 1.6).toFixed(2)}deg) scale(${(tron(i ? 0.3 : 0.7, 1, e) * (ngang ? 1 : o.y > 0 ? 0.64 : 0.78)).toFixed(3)})`;
            el.style.opacity = e0 <= 0 ? "0" : doan(e0, 0, 0.15).toFixed(2);
          });
          if (mo > 0.8) rong.current = i; else if (rong.current === i) rong.current = -1;
          const hien = doan(mo, 0.72, 1) * (1 - ra);
          p.chu.style.opacity = hien.toFixed(3); p.chu.style.visibility = hien < 0.02 ? "hidden" : "visible"; p.chu.style.transform = `translate3d(0,${((1 - hien) * 50).toFixed(1)}px,0)`;
          p.ten.style.width = ngang ? `${(be * L).toFixed(0)}px` : "100%";
          if (p.nen) p.nen.style.transform = `scale(${(1.25 - mo * 0.17).toFixed(3)}) translate3d(${(-c.x * 24).toFixed(1)}px,${(-c.y * 18).toFixed(1)}px,0)`;
        }
        // Hai cửa chạm nhau: loé sáng và rung một cái
        const dung = vao >= 0.995 && ra <= 0;
        if (dung !== cham) {
          cham = dung;
          if (dung) {
            gsap.fromTo(khe.current, { opacity: 1, scaleX: 1, scaleY: 1 }, { opacity: 0, [ngang ? "scaleX" : "scaleY"]: 26, duration: 0.7, ease: "power3.out", overwrite: true });
            gsap.fromTo(s, { scale: 1.035 }, { scale: 1, duration: 0.9, ease: "elastic.out(1.1,0.35)", overwrite: true });
          }
        }
        s.style.visibility = v >= T.tong - 0.002 || v <= T.vao[0] ? "hidden" : "visible";
      };

      const dat = () => {
        W = s.offsetWidth; H = s.offsetHeight; ngang = W >= 1024;
        don = ngang ? Math.min(H / 100, W / 160) : Math.min(W / 78, H / 150);
        s.style.setProperty("--ngan", `${don.toFixed(3)}px`);
        // Con số luôn nằm lọt trong cửa đang mở
        P.forEach((p) => { p.khoi.style.fontSize = `calc(58 * var(--ngan))`; const w = p.khoi.offsetWidth || 1, k = Math.min(1, (ngang ? W * RONG * 0.9 : W * 0.9) / w); p.khoi.style.fontSize = `calc(${(58 * k).toFixed(2)} * var(--ngan))`; });
        ngoai.current.forEach((n, i) => { if (n) n.style.transformOrigin = ngang ? (i ? "100% 50%" : "0% 50%") : i ? "50% 100%" : "50% 0%"; });
        Object.assign(khe.current!.style, ngang ? { left: "50%", top: "0", width: "4px", height: "100%", marginLeft: "-2px", marginTop: "0" } : { left: "0", top: "50%", width: "100%", height: "4px", marginTop: "-2px", marginLeft: "0" });
      };
      dat();
      let thay = false;
      const io = new IntersectionObserver(([e]) => { thay = e.isIntersecting; }, { rootMargin: "10%" }); io.observe(khu.current);
      const ro = new ResizeObserver(dat); ro.observe(s);
      const tw = gsap.to(u, { v: T.tong, ease: "none", scrollTrigger: { trigger: khu.current, start: `top ${-T.vao[0] * 100}%`, end: "bottom bottom", scrub: theoTay() } });
      const st = tw.scrollTrigger!;
      toi.current = (d) => {
        const y = st.start + ((d - T.vao[0]) / (T.tong - T.vao[0])) * (st.end - st.start), l = (window as unknown as { lenis?: { scrollTo: (y: number, o: object) => void } }).lenis;
        if (l) l.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y });
      };
      const nhip = (t: number) => { if (thay) ve(u.v, t); };
      ve(u.v, 0);
      gsap.ticker.add(nhip);
      return () => { gsap.ticker.remove(nhip); s.removeEventListener("pointermove", chuot); io.disconnect(); ro.disconnect(); };
    },
    { scope: khu, dependencies: [tinh], revertOnUpdate: true }
  );

  const mau = ["bg-accent", "bg-[#05060e]"];
  if (tinh) {
    return (
      <section id="case-study" className="relative w-full pt-24">
        <h2 className="sr-only">Case studies</h2>
        {([0, 1] as const).map((i) => (
          <div key={i} className={`relative h-svh min-h-[640px] w-full overflow-hidden [--ngan:min(1svh,0.62vw)] max-lg:[--ngan:1.2vw] ${mau[i]}`}>
            <TinhSo><RuotCua i={i} tinh /></TinhSo>
          </div>
        ))}
      </section>
    );
  }
  return (
    <section ref={khu} id="case-study" data-den={1.32} className="pointer-events-none relative z-[2] -mt-[76svh] w-full" style={{ height: `${(T.tong + 1) * 100}svh` }}>
      <h2 className="sr-only">Case studies</h2>
      <div ref={san} data-ngu="" className="sticky top-0 h-svh w-full overflow-hidden" style={{ perspective: "1600px" }}>
        {([0, 1] as const).map((i) => (
          <div key={i} data-tro="Open" data-tro-nen={i ? undefined : "cam"} ref={(e) => { ngoai.current[i] = e; }} className={`pointer-events-auto invisible absolute inset-0 overflow-hidden will-change-transform ${i ? "shadow-[-40px_0_90px_rgba(0,0,0,.55)]" : ""} ${mau[i]}`} onClick={(e) => { if ((e.target as Element).closest("a")) return; if (rong.current === i) e.currentTarget.querySelector<HTMLAnchorElement>("a")?.click(); else toi.current(i ? 2.5 : 1.32); }}>
            <div ref={(e) => { trong.current[i] = e; }} className="absolute inset-0 will-change-transform"><RuotCua i={i} tinh={false} /></div>
          </div>
        ))}
        <div ref={khe} className="pointer-events-none absolute z-10 bg-white opacity-0 blur-[2px]" aria-hidden="true" />
      </div>
    </section>
  );
}

/** Bản tĩnh: con số đứng ở giá trị cuối */
function TinhSo({ children }: { children: React.ReactNode }) {
  const r = useRef<HTMLDivElement>(null);
  useGSAP(() => { gsap.utils.toArray<HTMLElement>(".so-dai", r.current!).forEach((d) => { d.style.transform = `translateY(${-(+d.dataset.n!)}em)`; }); }, { scope: r });
  return <div ref={r} className="absolute inset-0">{children}</div>;
}
