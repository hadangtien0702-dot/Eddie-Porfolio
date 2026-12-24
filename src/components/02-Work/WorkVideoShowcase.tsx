"use client";

// ─── Work: Video showcase (mẫu 9, bản v52) ───
// Mô tả: phần Video thay khung giả lập Premiere (anh Tiến chốt bỏ 08/12/2026, duyệt video này 14/12/2026).
// Video 46,2 giây (v52, 15/12/2026: Photoshop không zoom cận, im sau "Here's how it turned out"), 1440×900, dựng trong After Effects (comp "Showcase portfolio - mau 9 (lop that)",
// file SAAS10_Studio_Showcase_Claude.aep ở Promer2/Highend Video). Đổi video thì thêm file tên mới, đổi `src`.
// Khung Premiere cũ còn nguyên ở WorkVideoEditor.tsx, muốn quay lại thì đổi 2 dòng trong app/page.tsx.
// - Tự phát KHÔNG tiếng khi phần này vào màn hình (trình duyệt cấm tự phát có tiếng).
// - Bấm "Play with sound" thì phát lại từ đầu, có giọng đọc.
// - Ra khỏi màn hình thì tạm dừng.
// - Hết video: đang tắt tiếng thì tự chạy lại từ đầu; đang mở tiếng thì đứng ở khung bảng ảnh, có nút xem lại.

import { useEffect, useRef, useState } from "react";

// Màu giấy đo trên khung video khi Chrome phát (243,241,237): đặt đúng số này thì mép video tan vào nền.
const NEN = "#f3f1ed";

// Video kết bằng khung giấy trống. Xem có tiếng tới hết thì hiện lại khung bảng ảnh ở giây này, không để màn trống.
const GIAY_DUNG = 45.6;

export default function WorkVideoShowcase() {
  const khung = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [coTieng, setCoTieng] = useState(false);
  const [het, setHet] = useState(false);
  const daHet = useRef(false);

  useEffect(() => {
    daHet.current = het;
  }, [het]);

  useEffect(() => {
    const s = khung.current;
    const v = video.current;
    if (!s || !v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.6) {
          if (!daHet.current) v.play().catch(() => {});
        } else if (e.intersectionRatio < 0.3) {
          v.pause();
        }
      },
      { threshold: [0, 0.3, 0.6, 1] }
    );
    io.observe(s);
    return () => io.disconnect();
  }, []);

  const phatLai = (tieng: boolean) => {
    const v = video.current;
    if (!v) return;
    v.muted = !tieng;
    v.currentTime = 0;
    setCoTieng(tieng);
    setHet(false);
    v.play().catch(() => {});
  };

  const khiHet = () => {
    const v = video.current;
    if (!v) return;
    if (v.muted) {
      v.currentTime = 0;
      v.play().catch(() => {});
      return;
    }
    setHet(true);
    v.currentTime = GIAY_DUNG;
  };

  const tatTieng = () => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    setCoTieng(false);
  };

  return (
    <section
      id="work"
      data-video-showcase="mau-9"
      className="relative z-10 -mt-[100svh] w-full motion-reduce:mt-0 lg:h-[340vh] lg:motion-reduce:h-[240vh]"
      style={{ backgroundColor: NEN }}
    >
      {/* Nền giấy kéo lên một màn hình: khu phim phía trước tan ra thì thấy giấy, không thấy nền đen của trang */}
      <div className="pointer-events-none absolute inset-x-0 bottom-full h-svh motion-reduce:hidden" style={{ backgroundColor: NEN }} aria-hidden="true" />
      {/* Máy tính: khung ghim, đứng lại 140% chiều cao màn hình cuộn để có thời gian xem,
          rồi thêm 100% nữa cho khu Design bay lên lát kín (WorkPosts kéo lên đè 200%).
          Điện thoại: cao theo video, nút nằm ngay dưới video. */}
      <div
        ref={khung}
        data-ngu=""
        className="relative flex w-full flex-col items-center min-h-[70svh] justify-center overflow-hidden pb-14 pt-28 lg:sticky lg:top-0 lg:h-screen lg:p-0"
      >
      <video
        ref={video}
        src="/videos/showcase/video-showcase-mau-9_v52.mp4"
        muted
        playsInline
        preload="metadata"
        aria-label="Showreel: how Eddie takes a brief to a finished video"
        onEnded={khiHet}
        className="block h-auto max-h-screen w-full object-contain"
      />

      <div className="z-10 mt-6 flex items-center gap-2 lg:absolute lg:bottom-8 lg:right-10 lg:mt-0">
        {het && (
          <button
            type="button"
            onClick={() => phatLai(coTieng)}
            className="rounded-full bg-white/90 px-4 py-2 text-[13px] font-semibold text-[#0c0c0c] shadow-[0_14px_40px_-18px_rgba(40,20,10,0.5)] transition-transform hover:scale-[1.04] active:scale-95"
          >
            Replay
          </button>
        )}
        <button
          type="button"
          onClick={() => (coTieng ? tatTieng() : phatLai(true))}
          aria-pressed={coTieng}
          className="inline-flex items-center gap-2 rounded-full bg-[#0c0c0c] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_14px_40px_-18px_rgba(40,20,10,0.6)] transition-transform hover:scale-[1.04] active:scale-95"
        >
          <span className={`h-1.5 w-1.5 rounded-full bg-[#ff4000] ${coTieng ? "" : "animate-pulse"}`} />
          {coTieng ? "Mute" : "Play with sound"}
        </button>
      </div>
      </div>
    </section>
  );
}
