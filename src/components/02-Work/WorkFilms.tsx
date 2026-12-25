"use client";

// ─── Work: Films (rạp phim cong) ───
// Khách cuộn tới đâu phim chạy tới đó:
//   VÀO  : một khe hình tấm kính mở ra giữa màn cam của hero, bên trong ba phim đang chạy kín màn hình, chữ hiện từng dòng
//          → máy quay lùi ra, ba phim tách nhau về tường phim cong
//   GIỮA : tường phim cong quay, mỗi phim đứng lại ở giữa một nhịp, tự phát, ánh sáng của phim hắt lên cả phòng
//   RA   : phim cuối phóng to nuốt màn hình rồi hoà vào màu giấy của khu kế tiếp (WorkVideoShowcase)
// Anh Tiến bỏ 23/12/2026: tiêu đề nổ tung từng chữ và nền một màu phẳng ("phèn"). Đừng đưa lại.
// Khe mở chỉ có khi hero đang ghim (Overview.tsx kéo khu này lên nằm sẵn sau màn cam). Điện thoại: khu này trượt lên như thường.
// Khung ghim bằng CSS sticky (không dùng pin của GSAP) nên không chèn thêm phần tử vào trang.
// Người dùng bật "giảm chuyển động": thành một hàng phim vuốt ngang, không ghim.

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import ReelModal from "@/components/01-Overview/ReelModal";
import { useGiamChuyenDong } from "@/lib/useGiamChuyenDong";
import { films } from "@/data/films";
import { cuonToi, doan, gsap, kep, muot, ScrollTrigger, SplitText, tron, useGSAP } from "@/lib/gsap";
import { muc, theoTay, useMuc } from "@/lib/suc";

const N = films.length;
const PHONG = "#07060a"; // phòng tối
const GIAY = "#f3f1ed"; // màu nền khu kế tiếp

// Mốc thời gian, đơn vị = chiều cao một màn hình cuộn. Bắt đầu tính khi đỉnh khu này chạm 70% màn hình (0.7 = lúc bắt đầu ghim).
const TRUOC = 0.7;
const BUOC = 0.62; // quãng cuộn cho mỗi phim
const T = { khe: [0.66, 1.06], chu: [0.92, 1.2], chuDt: [0.3, 0.62], chuRa: [1.52, 1.82], lui: [1.5, 2.2], xoay: 2.24 } as const;
const HET_XOAY = T.xoay + (N - 1) * BUOC;
const RA = [HET_XOAY + 0.28, HET_XOAY + 1.25] as const;
const TONG = RA[1] + 0.05;
const CAO = TONG - TRUOC + 1; // chiều cao cả khu, tính bằng màn hình

const GOC = 26; // độ lệch giữa hai phim cạnh nhau trên tường cong
/** Tường phim khép vòng: phim cuối đứng bên trái phim đầu, nên lúc nào hai bên cũng có phim */
const vong = (x: number) => ((((x + N / 2) % N) + N) % N) - N / 2;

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
  const vien = useRef<HTMLDivElement>(null);
  const den = useRef<HTMLCanvasElement>(null);
  const dangRef = useRef(0);
  const st = useRef<ScrollTrigger | null>(null);

  const [dang, setDang] = useState(0);
  const [gan, setGan] = useState(false); // sắp cuộn tới thì mới tải video
  const [thay, setThay] = useState(false);
  const [moMan, setMoMan] = useState(true); // đang ở cảnh ba phim kín màn: cả ba cùng chạy
  const [chay, setChay] = useState(false); // đã tới nơi; khu này nằm sẵn sau hero nên "nhìn thấy" chưa có nghĩa là tới
  const [mo, setMo] = useState<number | null>(null);
  const sucMay = useMuc();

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
      const gan1 = moMan && sucMay === 0 && window.innerWidth >= 1024 && Math.abs(vong(i - dang)) <= 1;
      if (sucMay < 2 && (i === dang || gan1) && chay && thay && mo === null && !reduce) v.play().catch(() => {});
      else v.pause();
    });
  }, [dang, thay, mo, gan, reduce, moMan, chay, sucMay]);

  useGSAP(
    () => {
      if (reduce || !khu.current || !san.current || !tieuDe.current) return;
      const tach = SplitText.create(tieuDe.current, { type: "words", mask: "words", wordsClass: "dong", aria: "auto" });
      const dong = tach.words as HTMLElement[];

      const nhe = muc() > 0;
      let W = 1, H = 1, w = 1, h = 1, dv = 1, khe = false, truoc = -1, mm = true, toiNoi = false;
      const do_ = () => {
        W = window.innerWidth;
        H = san.current!.offsetHeight;
        w = the.current[0]?.offsetWidth || 1;
        h = the.current[0]?.offsetHeight || 1;
        dv = Math.min(W, 1600);
        khe = !!document.querySelector('[data-hero-ghim="1"]');
      };
      const cha = tieuDe.current.parentElement as HTMLElement;

      // Ánh sáng phòng: lấy ảnh bìa của phim đang chiếu, thu còn 16x10 ô rồi phóng ra cho nhoè, chồng thêm lớp tối dần ra góc.
      // Vẽ hết trong một tấm 128x80 rồi để trình duyệt kéo kín màn: một lớp duy nhất, không bộ lọc nhoè, chỉ vẽ lúc đổi phim.
      // Trước đây chép thẳng từ video mỗi 4 khung hình, card yếu phải dừng chờ khoảng 15 ms mỗi lần chép.
      const g = den.current?.getContext("2d", { alpha: false });
      const tam = document.createElement("canvas"), dem = document.createElement("canvas"), toi = document.createElement("canvas");
      tam.width = 16; tam.height = 10; dem.width = toi.width = 128; dem.height = toi.height = 80;
      const gt = tam.getContext("2d")!, gd = dem.getContext("2d")!, gv = toi.getContext("2d")!;
      gd.fillStyle = "#07060a"; gd.fillRect(0, 0, 128, 80);
      const vt = gv.createRadialGradient(64, 37, 6, 64, 37, 78); vt.addColorStop(0, "rgba(7,6,10,.10)"); vt.addColorStop(0.72, "rgba(7,6,10,.76)"); vt.addColorStop(1, "rgba(7,6,10,.95)"); gv.fillStyle = vt; gv.fillRect(0, 0, 128, 80);
      const vd = gv.createLinearGradient(0, 52, 0, 80); vd.addColorStop(0, "rgba(7,6,10,0)"); vd.addColorStop(1, "rgba(7,6,10,1)"); gv.fillStyle = vd; gv.fillRect(0, 52, 128, 28);
      gd.imageSmoothingQuality = gt.imageSmoothingQuality = "high";
      const nenPhim = films.map((x) => { const a = new Image(); a.src = `/videos/films/${x.id}.webp`; a.onload = () => { con = 60; }; return a; });
      let con = 60, anhSang = -1;
      const hat = () => {
        if (anhSang !== dangRef.current) { anhSang = dangRef.current; con = 60; }
        if (!g || !toiNoi || con <= 0) return;
        const a = nenPhim[anhSang];
        if (!(a.complete && a.naturalWidth)) return;
        con--;
        gt.drawImage(a, 0, a.naturalHeight * 0.12, a.naturalWidth, a.naturalHeight * 0.76, 0, 0, 16, 10);
        gd.globalAlpha = 0.08;
        gd.drawImage(tam, 0, 0, 16, 10, -6, -4, 140, 88);
        g.globalAlpha = 1; g.drawImage(dem, 0, 0); g.drawImage(toi, 0, 0);
      };
      gsap.ticker.add(hat);

      const ve = (u: number) => {
        if (!san.current || !day.current || !giay.current) return;
        const xoay = kep((u - T.xoay) / BUOC, 0, N - 1);
        const nguyen = Math.min(N - 2, Math.floor(xoay));
        // Dừng lại một nhịp ở mỗi phim rồi mới sang phim sau
        const p = xoay >= N - 1 ? N - 1 : nguyen + muot(doan(xoay - nguyen, 0.18, 0.82));
        const ra = doan(u, RA[0], RA[1]);
        const lui = muot(doan(u, T.lui[0], T.lui[1])); // 0 = ba phim kín màn, 1 = tường phim cong
        if ((lui < 0.6) !== mm) { mm = lui < 0.6; setMoMan(mm); }
        if (u > 0.45 !== toiNoi) { toiNoi = u > 0.45; setChay(toiNoi); }

        const i = Math.round(p);
        if (i !== truoc) {
          truoc = i;
          dangRef.current = i;
          setDang(i);
        }

        // Khe hình tấm kính mở ra giữa màn cam
        const s0 = san.current!, vk = vien.current!;
        if (khe) {
          const e = doan(u, T.khe[0], T.khe[1]), ng = 1 - Math.pow(1 - doan(e, 0, 0.72), 3), dc = muot(doan(e, 0.1, 1));
          const l = (1 - ng) * W / 2, t = (1 - dc * 0.94 - 0.06 * doan(e, 0, 0.2)) * H / 2, r = tron(Math.min(W * 0.09, 150), 0, doan(e, 0.55, 1));
          s0.style.visibility = e <= 0 ? "hidden" : "visible";
          s0.style.clipPath = e >= 1 ? "" : `inset(${t.toFixed(1)}px ${l.toFixed(1)}px ${nhe ? "" : `round ${r.toFixed(1)}px`})`;
          vk.style.opacity = (!nhe && e > 0 && e < 1 ? 1 - doan(e, 0.6, 1) : 0).toFixed(3);
          vk.style.visibility = !nhe && e > 0 && e < 1 ? "visible" : "hidden";
          vk.style.inset = `${t.toFixed(1)}px ${l.toFixed(1)}px`;
          vk.style.borderRadius = `${r.toFixed(1)}px`;
        } else { s0.style.visibility = "visible"; s0.style.clipPath = ""; vk.style.opacity = "0"; }

        // Chữ hiện từng từ từ dưới khuôn, rồi trượt lên khuất, không văng
        const vC = khe ? T.chu : T.chuDt;
        dong.forEach((d, k) => {
          const a = 1 - Math.pow(1 - doan(u, vC[0] + k * 0.035, vC[1] + k * 0.035), 3), b = Math.pow(doan(u, T.chuRa[0] + k * 0.025, T.chuRa[1] + k * 0.025), 2);
          d.style.transform = `translate3d(0,${((1 - a) * 112 - b * 112).toFixed(2)}%,0)`;
        });
        const hetChu = doan(u, T.chuRa[0], T.chuRa[1] + 0.11);
        cha.style.visibility = hetChu >= 1 ? "hidden" : "visible";

        const R = (w * 1.16) / Math.sin((GOC * Math.PI) / 180);
        for (let k = 0; k < N; k++) {
          const el = the.current[k];
          const ch = chu.current[k];
          const d = vong(k - p);
          const a = Math.abs(d);
          if (el) {
            const goc = d * GOC;
            const rad = (goc * Math.PI) / 180;
            const giua = kep(1 - a);
            // Chỗ đứng trên tường cong
            let x = R * Math.sin(rad), z = R * (1 - Math.cos(rad)) + giua * 60, ry = -goc, mo = 1, s = 1;
            // Lúc mở màn: phim giữa và hai phim cạnh ghép kín màn hình, rồi lùi về chỗ trên tường
            let bo = 22;
            if (lui < 1) {
              const s0 = Math.max(H / h, W / (W >= 1024 ? 3 : 1) / w) * 1.004 * tron(1.07, 1, doan(u, T.khe[0], T.lui[0]));
              if (a < 1.5) {
                x = tron(d * w * s0, x, lui);
                z = tron(0, z, lui);
                ry *= lui;
                s = tron(s0, 1, lui);
                bo = Math.round((22 * doan(lui, 0, 0.5)) / s / 4) * 4; // nhảy từng nấc: đổi góc bo là phải tô lại cả thẻ
              } else {
                // Phim ở xa chỉ hiện ra khi máy quay đã lùi
                z += (1 - lui) * -900;
                mo = doan(lui, 0.45, 1);
              }
            }
            // Ra: phim giữa phóng to nuốt màn hình, hai bên văng ra
            if (ra > 0) {
              const e = ra * ra * (3 - 2 * ra);
              if (k === N - 1) {
                s = 1 + e * e * (Math.max(W / w, H / (w * 1.78)) * 1.35);
                z = tron(z, 0, e);
              } else {
                x += Math.sign(d) * e * dv * (0.6 + a * 0.2);
                ry -= Math.sign(d) * e * 50;
              }
            }
            const an = a > 2.45 || mo <= 0.001;
            mo *= 1 - doan(a, 2, 2.45);
            el.style.visibility = an ? "hidden" : "visible";
            if (!an) {
              el.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)})`;
              el.style.opacity = mo.toFixed(3);
              el.style.zIndex = String(50 - Math.round(a * 10));
              el.style.borderRadius = `${bo.toFixed(1)}px`;
              el.style.pointerEvents = lui > 0.95 && ra < 0.05 ? "auto" : "none";
              phu.current[k]!.style.opacity = tron(0.5 * doan(u, khe ? 0.86 : 0.2, khe ? 1.1 : 0.55), kep(a * 0.55, 0, 0.62) * (1 - ra), lui).toFixed(3);
            }
          }
          if (ch) {
            const hien = kep(1 - a * 1.15) * doan(lui, 0.62, 1) * (1 - doan(ra, 0, 0.4));
            ch.style.visibility = hien <= 0.001 ? "hidden" : "visible";
            ch.style.opacity = hien.toFixed(3);
            ch.style.transform = `translate3d(calc(-50% + ${(d * W * 0.62).toFixed(1)}px),-50%,0) scale(${(1 + ra * 0.6).toFixed(3)}) skewX(${(-d * 16).toFixed(2)}deg)`;
          }
        }

        const g = doan(ra, 0.34, 0.52);
        giay.current!.style.opacity = g.toFixed(3);
        // Phủ kín màu giấy rồi tan ra: khu kế tiếp đã nằm sẵn bên dưới (margin-top âm một màn hình)
        const tan = doan(ra, 0.6, 0.95);
        san.current!.style.opacity = (1 - tan).toFixed(3);
        // Cả khu không bắt chuột (nó nằm sẵn đè lên hero và lên khu sau), chỉ sân khấu bắt chuột khi đang diễn
        s0.style.pointerEvents = tan > 0.5 ? "none" : "auto";
        const dayHien = doan(lui, 0.86, 1) * (1 - doan(ra, 0, 0.25));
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
        scrollTrigger: { trigger: khu.current, start: `top ${TRUOC * 100}%`, end: "bottom bottom", scrub: theoTay(), onRefresh: () => { do_(); ve(s.u); } },
      });
      st.current = tw.scrollTrigger as ScrollTrigger;
      ve(0);
      return () => { gsap.ticker.remove(hat); };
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
      className={`relative z-20 w-full overflow-clip max-lg:rounded-t-[32px] ${reduce ? "" : "pointer-events-none"}`}
      style={{ height: reduce ? undefined : `${CAO * 100}svh`, backgroundColor: reduce ? PHONG : undefined }}
    >
      <div data-ngu={reduce ? undefined : ""} className={reduce ? "" : "sticky top-0 h-svh w-full"}>
      <div
        ref={san}
        className={reduce ? "relative px-6 py-28" : "absolute inset-0 overflow-hidden"}
        style={{ perspective: reduce ? undefined : "1400px", backgroundColor: PHONG }}
      >
        {/* Ánh sáng của phim hắt lên phòng, tối dần ra bốn góc */}
        {!reduce && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <canvas ref={den} width={128} height={80} className="absolute inset-0 h-full w-full" />
            {/* Hạt nhiễu mịn cho nền khỏi vằn. Đừng dùng mix-blend: trộn trên nền đang đổi màu làm điện thoại giật (đo 23/12/2026) */}
            <div className="nang absolute inset-0 opacity-[.05] max-lg:hidden" style={{ backgroundImage: "url(/noise.svg)" }} />
          </div>
        )}
        <div className={reduce ? "" : "pointer-events-none absolute inset-0 z-[70] flex items-center justify-center px-5"}>
          <h2 ref={tieuDe} className="text-center font-heading text-[clamp(44px,7.4vw,136px)] font-bold leading-[1.04] tracking-[-0.05em] text-white [text-shadow:0_2px_50px_rgba(7,6,10,.6)]">
            Made to stop{" "}
            <br className="lg:hidden" />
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
                className="absolute left-1/2 top-1/2 whitespace-nowrap bg-gradient-to-b from-white/30 to-white/[.04] bg-clip-text font-heading font-black uppercase leading-none tracking-[-0.06em] text-transparent will-change-transform"
                style={{ fontSize: `min(${(150 / x.word.length).toFixed(1)}vw, 62svh)`, visibility: "hidden" }}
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
              data-tro={reduce ? undefined : i === dang ? "Play" : vong(i - dang) > 0 ? "Next" : "Back"}
              onClick={() => (reduce || i === dang ? setMo(i) : toi(i))}
              aria-label={`${x.title}. ${reduce || i === dang ? "Watch with sound" : "Show this film"}`}
              className={`group aspect-[9/16] overflow-hidden rounded-[22px] bg-black ring-1 ring-white/15 ${reduce ? "relative h-[62svh] shrink-0 snap-center" : "absolute h-[min(66svh,680px)] will-change-transform max-lg:h-[min(58svh,560px)]"}`}
              style={{ visibility: reduce ? undefined : "hidden" }}
            >
              <video
                ref={(e) => { phim.current[i] = e; }}
                src={gan && Math.abs(vong(i - dang)) <= 1 ? `/videos/films/${x.id}-loop.mp4` : undefined}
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
            <div className="h-[76px] overflow-hidden md:h-[92px] md:w-[38%]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={f.id} initial={{ y: "110%" }} animate={{ y: 0 }} exit={{ y: "-110%" }} transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}>
                  <p className="font-body text-[14px] font-medium text-white/80">{f.tag}</p>
                  <p className="mt-1.5 font-heading text-[20px] font-bold leading-[1.15] tracking-[-0.02em] md:text-[26px]">{f.title}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between gap-6 max-md:gap-3 md:justify-end">
              <div className="flex items-center gap-1 max-md:gap-0" role="group" aria-label="Choose a film">
                {films.map((x, i) => (
                  <button key={x.id} type="button" onClick={() => toi(i)} aria-label={x.word} aria-current={i === dang} className="group flex h-10 items-center px-0.5">
                    <span className={`block h-1 rounded-full bg-white transition-all duration-500 ${i === dang ? "w-9 opacity-100 max-md:w-6" : "w-4 opacity-40 group-hover:opacity-80 max-md:w-2.5"}`} />
                  </button>
                ))}
              </div>
              {/* Điện thoại không đủ chỗ cho hai nút: link này nằm trong khung xem phim */}
              {f.full && (
                <a href={f.full.href} target="_blank" rel="noopener noreferrer" className="hidden shrink-0 items-center gap-2 rounded-full bg-white/[.14] px-5 py-3.5 font-body text-[14px] font-semibold text-white transition-colors duration-300 hover:bg-white hover:text-[#0c0c0c] lg:inline-flex">
                  {f.full.label}
                  <ArrowUpRight size={15} />
                </a>
              )}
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

      {/* Mép sáng của khe kính lúc mở, nằm ngoài sân khấu để không bị cắt theo khe */}
      <div ref={vien} className="pointer-events-none absolute border-2 border-[#ffe3cd] opacity-0 shadow-[0_0_60px_8px_rgba(255,170,110,.9),inset_0_0_60px_rgba(255,120,40,.55)]" aria-hidden="true" />
      </div>

      <ReelModal
        open={mo !== null}
        onClose={() => setMo(null)}
        src={mo !== null ? `/videos/films/${films[mo].id}.mp4` : ""}
        label={mo !== null ? films[mo].title : ""}
        ngang={mo !== null && films[mo].ngang}
        full={mo !== null ? films[mo].full : undefined}
      />
    </section>
  );
}
