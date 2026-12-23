"use client";

// ─── Work: Films (rạp phim cong) ───
// Khách cuộn tới đâu phim chạy tới đó:
//   VÀO  : tiêu đề dựng lên từng chữ → nổ tung khi tường phim bay xuyên qua từ xa
//   GIỮA : tường phim cong quay, mỗi phim đứng lại ở giữa một nhịp, tự phát, cả màn hình đổi màu theo sản phẩm
//   RA   : phim cuối phóng to nuốt màn hình rồi hoà vào màu giấy của khu kế tiếp (WorkVideoShowcase)
// Khung ghim bằng CSS sticky (không dùng pin của GSAP) nên không chèn thêm phần tử vào trang.
// Người dùng bật "giảm chuyển động": thành một hàng phim vuốt ngang, không ghim.

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play } from "lucide-react";
import ReelModal from "@/components/01-Overview/ReelModal";
import { useGiamChuyenDong } from "@/lib/useGiamChuyenDong";
import { films } from "@/data/films";
import { cuonToi, doan, gsap, kep, muot, ScrollTrigger, SplitText, tron, useGSAP } from "@/lib/gsap";

const N = films.length;
const GIAY = "#f3f1ed"; // màu nền khu kế tiếp

// Mốc thời gian, đơn vị = chiều cao một màn hình cuộn. Bắt đầu tính khi đỉnh khu này chạm 70% màn hình.
const TRUOC = 0.7;
const BUOC = 0.62; // quãng cuộn cho mỗi phim
const T = { no: [0.8, 1.5], vao: [0.74, 1.95], xoay: 1.98 } as const;
const HET_XOAY = T.xoay + (N - 1) * BUOC;
const RA = [HET_XOAY + 0.28, HET_XOAY + 1.25] as const;
const TONG = RA[1] + 0.05;
const CAO = TONG - TRUOC + 1; // chiều cao cả khu, tính bằng màn hình

const GOC = 26; // độ lệch giữa hai phim cạnh nhau trên tường cong

// key khác nhau: đổi chế độ thì dựng lại từ đầu, không để kiểu cũ GSAP đặt tay dính lại
export default function WorkFilms() {
  const reduce = useGiamChuyenDong();
  return <Rap key={reduce ? "tinh" : "dong"} reduce={reduce} />;
}

function Rap({ reduce }: { reduce: boolean }) {
  const khu = useRef<HTMLElement>(null);
  const san = useRef<HTMLDivElement>(null);
  const the = useRef<(HTMLButtonElement | null)[]>([]);
  const phu = useRef<(HTMLSpanElement | null)[]>([]);
  const chu = useRef<(HTMLSpanElement | null)[]>([]);
  const phim = useRef<(HTMLVideoElement | null)[]>([]);
  const tieuDe = useRef<HTMLHeadingElement>(null);
  const day = useRef<HTMLDivElement>(null);
  const giay = useRef<HTMLSpanElement>(null);
  const st = useRef<ScrollTrigger | null>(null);

  const [dang, setDang] = useState(0);
  const [gan, setGan] = useState(false); // sắp cuộn tới thì mới tải video
  const [thay, setThay] = useState(false);
  const [mo, setMo] = useState<number | null>(null);

  // Tải và phát: chỉ phim đứng giữa được chạy
  useEffect(() => {
    const el = khu.current;
    if (!el) return;
    const a = new IntersectionObserver(([e]) => e.isIntersecting && setGan(true), { rootMargin: "900px" });
    const b = new IntersectionObserver(([e]) => setThay(e.isIntersecting));
    a.observe(el);
    b.observe(el);
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, []);
  useEffect(() => {
    phim.current.forEach((v, i) => {
      if (!v) return;
      if (i === dang && thay && mo === null && !reduce) v.play().catch(() => {});
      else v.pause();
    });
  }, [dang, thay, mo, gan, reduce]);

  useGSAP(
    () => {
      if (reduce || !khu.current || !san.current || !tieuDe.current) return;
      const mau = gsap.utils.interpolate([films[0].nen, ...films.map((f) => f.nen)]);
      const tach = SplitText.create(tieuDe.current, { type: "lines,chars", mask: "lines", linesClass: "dong", aria: "auto" });
      const chars = tach.chars as HTMLElement[];
      const huong = chars.map((_, i) => {
        const g = i * 2.399; // rải đều quanh vòng tròn, không ngẫu nhiên để lần nào cũng đẹp như nhau
        return { x: Math.cos(g) * 1.3, y: Math.sin(g), r: Math.sin(i * 3.1) * 90 };
      });
      // Vào: chữ trồi lên theo thời gian, lùi lại thì hạ xuống
      gsap.from(chars, {
        yPercent: 120,
        rotate: 8,
        duration: 0.9,
        ease: "power4.out",
        stagger: 0.022,
        scrollTrigger: { trigger: khu.current, start: "top 62%", toggleActions: "play none none reverse" },
      });

      let W = 1, H = 1, w = 1, dv = 1;
      const do_ = () => {
        W = window.innerWidth;
        H = san.current!.offsetHeight;
        w = the.current[0]?.offsetWidth || 1;
        dv = Math.min(W, 1600);
      };
      let truoc = -1;
      let daNo = false;
      const khuon = (tach.masks || []) as HTMLElement[];
      const cha = tieuDe.current.parentElement as HTMLElement;

      const ve = (u: number) => {
        if (!san.current || !day.current || !giay.current) return;
        const xoay = kep((u - T.xoay) / BUOC, 0, N - 1);
        const nguyen = Math.min(N - 2, Math.floor(xoay));
        // Dừng lại một nhịp ở mỗi phim rồi mới sang phim sau
        const p = xoay >= N - 1 ? N - 1 : nguyen + muot(doan(xoay - nguyen, 0.18, 0.82));
        const ra = doan(u, RA[0], RA[1]);
        const vao = doan(u, T.vao[0], T.vao[1]);
        const no = doan(u, T.no[0], T.no[1]);

        const i = Math.round(p);
        if (i !== truoc) {
          truoc = i;
          setDang(i);
        }

        // Tiêu đề nổ ra khỏi màn hình
        cha.style.visibility = no >= 1 ? "hidden" : "visible";
        if (no < 1) {
          // Từng chữ văng ra một hướng, lao về phía người xem
          const e = no * no;
          if (no > 0 || daNo) {
            daNo = no > 0;
            khuon.forEach((m) => { m.style.overflow = no > 0 ? "visible" : ""; });
            chars.forEach((c, k) => {
              const g = huong[k];
              c.style.transform = `translate3d(${(g.x * e * W * 0.42).toFixed(1)}px,${(g.y * e * H * 0.62).toFixed(1)}px,${(e * 900).toFixed(0)}px) rotateZ(${(g.r * e).toFixed(1)}deg) rotateX(${(g.x * e * 160).toFixed(1)}deg)`;
            });
          }
          tieuDe.current!.style.opacity = String(1 - doan(no, 0.62, 1));
        }

        const R = (w * 1.16) / Math.sin((GOC * Math.PI) / 180);
        for (let k = 0; k < N; k++) {
          const el = the.current[k];
          const ch = chu.current[k];
          const d = k - p;
          const a = Math.abs(d);
          if (el) {
            const goc = d * GOC;
            const rad = (goc * Math.PI) / 180;
            const giua = kep(1 - a);
            // Chỗ đứng trên tường cong
            let x = R * Math.sin(rad), y = 0, z = R * (1 - Math.cos(rad)) + giua * 60, ry = -goc, rx = 0, rz = 0, mo = 1, s = 1;
            // Vào: từ rất xa, xoay lộn, lần lượt từng phim
            const v = muot(doan(vao, k * 0.075, 0.6 + k * 0.075));
            if (v < 1) {
              const l = k % 2 ? 1 : -1;
              x = tron(l * dv * 0.34, x, v);
              y = tron(l * H * 0.55 + H * 0.35, y, v);
              z = tron(-3200, z, v);
              rx = (1 - v) * -110;
              rz = (1 - v) * l * 46;
              ry = tron(l * 120, ry, v);
              mo = doan(v, 0, 0.22);
            }
            // Ra: phim giữa phóng to nuốt màn hình, hai bên văng ra
            if (ra > 0) {
              const e = ra * ra * (3 - 2 * ra);
              if (k === N - 1) {
                s = 1 + e * e * (Math.max(W / w, H / (w * 1.78)) * 1.35);
                z = tron(z, 0, e);
              } else {
                x -= e * dv * (0.6 + a * 0.2);
                ry += e * 70;
                rz = -e * 24;
              }
            }
            const an = a > 3.3 || mo <= 0.001;
            el.style.visibility = an ? "hidden" : "visible";
            if (!an) {
              el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(4)})`;
              el.style.opacity = mo.toFixed(3);
              el.style.zIndex = String(50 - Math.round(a * 10));
              el.style.pointerEvents = v > 0.95 && ra < 0.05 ? "auto" : "none";
              phu.current[k]!.style.opacity = (kep(a * 0.62, 0, 0.66) * (1 - ra)).toFixed(3);
            }
          }
          if (ch) {
            const hien = kep(1 - a * 1.15) * doan(vao, 0.62, 1) * (1 - doan(ra, 0, 0.4));
            ch.style.visibility = hien <= 0.001 ? "hidden" : "visible";
            ch.style.opacity = hien.toFixed(3);
            ch.style.transform = `translate3d(calc(-50% + ${(d * W * 0.62).toFixed(1)}px),-50%,0) scale(${(1 + ra * 0.6).toFixed(3)}) skewX(${(-d * 16).toFixed(2)}deg)`;
          }
        }

        san.current!.style.backgroundColor = mau((p + 1) / N) as string;
        const g = doan(ra, 0.24, 0.52);
        giay.current!.style.opacity = g.toFixed(3);
        // Phủ kín màu giấy rồi tan ra: khu kế tiếp đã nằm sẵn bên dưới (margin-top âm một màn hình)
        const tan = doan(ra, 0.6, 0.95);
        san.current!.style.opacity = (1 - tan).toFixed(3);
        khu.current!.style.pointerEvents = tan > 0.5 ? "none" : "";
        const dayHien = doan(vao, 0.86, 1) * (1 - doan(ra, 0, 0.25));
        day.current!.style.opacity = dayHien.toFixed(3);
        day.current!.style.transform = `translate3d(0,${((1 - dayHien) * 60).toFixed(1)}px,0)`;
        day.current!.style.visibility = dayHien < 0.02 ? "hidden" : "visible";
      };

      do_();
      const s = { u: 0 };
      const tw = gsap.to(s, {
        u: TONG,
        ease: "none",
        onUpdate: () => ve(s.u),
        scrollTrigger: { trigger: khu.current, start: `top ${TRUOC * 100}%`, end: "bottom bottom", scrub: 0.35, onRefresh: () => { do_(); ve(s.u); } },
      });
      st.current = tw.scrollTrigger as ScrollTrigger;
      ve(0);
    },
    { scope: khu, dependencies: [reduce], revertOnUpdate: true }
  );

  const toi = useCallback((i: number) => {
    const t = st.current;
    if (t) cuonToi(t.start + ((T.xoay + i * BUOC) / TONG) * (t.end - t.start));
  }, []);

  const f = films[dang];

  return (
    <section
      ref={khu}
      id="films"
      data-den={reduce ? 0 : T.xoay - TRUOC + 0.02}
      aria-label="Selected films"
      className="relative z-20 w-full overflow-clip rounded-t-[32px] shadow-[0_-30px_90px_rgba(0,0,0,0.6)]"
      style={{ height: reduce ? undefined : `${CAO * 100}svh`, backgroundColor: reduce ? films[0].nen : undefined }}
    >
      <div
        ref={san}
        className={reduce ? "relative px-6 py-28" : "sticky top-0 h-svh w-full overflow-hidden"}
        style={{ perspective: reduce ? undefined : "1400px", backgroundColor: films[0].nen }}
      >
        <div className={reduce ? "" : "absolute inset-0 z-[1] flex items-center justify-center px-5 [transform-style:preserve-3d]"}>
          <h2 ref={tieuDe} className="text-center font-heading text-[clamp(46px,10.5vw,190px)] font-black uppercase leading-[0.9] tracking-[-0.05em] text-white [transform-style:preserve-3d]">
            Made to stop{" "}
            <br />
            the scroll
          </h2>
        </div>

        {/* Tên sản phẩm khổng lồ phía sau */}
        {!reduce && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {films.map((x, i) => (
              <span
                key={x.id}
                ref={(e) => { chu.current[i] = e; }}
                className="absolute left-1/2 top-1/2 whitespace-nowrap font-heading font-black uppercase leading-none tracking-[-0.06em] will-change-transform"
                style={{ color: x.chu, fontSize: `min(${(150 / x.word.length).toFixed(1)}vw, 62svh)`, visibility: "hidden" }}
              >
                {x.word}
              </span>
            ))}
          </div>
        )}

        {/* Tường phim */}
        <div className={reduce ? "mt-14 flex snap-x gap-4 overflow-x-auto pb-4" : "absolute inset-0 flex items-center justify-center [transform-style:preserve-3d]"}>
          {films.map((x, i) => (
            <button
              key={x.id}
              ref={(e) => { the.current[i] = e; }}
              type="button"
              onClick={() => (reduce || i === dang ? setMo(i) : toi(i))}
              aria-label={`${x.title}. ${reduce || i === dang ? "Watch with sound" : "Show this film"}`}
              className={`group aspect-[9/16] overflow-hidden rounded-[22px] bg-black ring-1 ring-white/15 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.8)] ${reduce ? "relative h-[62svh] shrink-0 snap-center" : "absolute h-[min(66svh,680px)] will-change-transform max-lg:h-[min(58svh,560px)]"}`}
              style={{ visibility: reduce ? undefined : "hidden" }}
            >
              <video
                ref={(e) => { phim.current[i] = e; }}
                src={gan && Math.abs(i - dang) <= 1 ? `/videos/films/${x.id}-loop.mp4` : undefined}
                poster={`/videos/films/${x.id}.webp`}
                muted
                loop
                playsInline
                preload="none"
                className="h-full w-full object-cover"
              />
              <span ref={(e) => { phu.current[i] = e; }} className="absolute inset-0 bg-black opacity-0" />
              {i === N - 1 && <span ref={giay} className="absolute inset-0 opacity-0" style={{ backgroundColor: GIAY }} />}
            </button>
          ))}
        </div>

        {/* Thanh dưới */}
        {!reduce && (
          <div ref={day} className="absolute inset-x-0 bottom-0 z-[60] flex flex-col gap-4 px-5 pb-6 text-white opacity-0 md:flex-row md:items-end md:justify-between md:px-10 md:pb-9">
            <div className="h-[72px] overflow-hidden md:h-[84px] md:w-[38%]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={f.id} initial={{ y: "110%" }} animate={{ y: 0 }} exit={{ y: "-110%" }} transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}>
                  <p className="font-body text-[14px] font-medium text-white/80">{f.tag}</p>
                  <p className="mt-1.5 font-heading text-[20px] font-bold leading-[1.15] tracking-[-0.02em] md:text-[26px]">{f.title}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between gap-6 md:justify-end">
              <div className="flex items-center gap-1" role="group" aria-label="Choose a film">
                {films.map((x, i) => (
                  <button key={x.id} type="button" onClick={() => toi(i)} aria-label={x.word} aria-current={i === dang} className="group flex h-10 items-center px-0.5">
                    <span className={`block h-1 rounded-full bg-white transition-all duration-500 ${i === dang ? "w-9 opacity-100" : "w-4 opacity-40 group-hover:opacity-80"}`} />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setMo(dang)}
                className="inline-flex shrink-0 items-center gap-2.5 rounded-full bg-white px-5 py-3.5 font-body text-[14px] font-semibold text-[#0c0c0c] transition-transform duration-300 hover:scale-105 active:scale-95"
              >
                <Play size={14} className="fill-accent text-accent" />
                Watch with sound
              </button>
            </div>
          </div>
        )}
      </div>

      <ReelModal open={mo !== null} onClose={() => setMo(null)} src={mo !== null ? `/videos/films/${films[mo].id}.mp4` : ""} label={mo !== null ? films[mo].title : ""} />
    </section>
  );
}
