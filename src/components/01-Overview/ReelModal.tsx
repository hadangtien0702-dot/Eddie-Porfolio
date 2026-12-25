"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

// ─── Popup xem video reel ───
// ngang: phim 16:9 (mặc định là phim dọc 9:16) · full: link tới bản đầy đủ, hiện thành nút ngay dưới phim
export default function ReelModal({
  open,
  onClose,
  src,
  label,
  ngang = false,
  full,
}: {
  open: boolean;
  onClose: () => void;
  src: string;
  label: string;
  ngang?: boolean;
  full?: { href: string; label: string };
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Vẽ thẳng vào <body>: hero giờ nằm trong khối sticky + có scale (xem Overview.tsx),
  // để nguyên trong hero thì popup "fixed" bị lệch theo hero và nằm dưới thanh menu.
  const coTrang = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  if (!coTrang) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-5 bg-black/85 p-4 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={label}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="relative max-h-[86vh] max-w-full overflow-hidden rounded-2xl bg-black"
            style={ngang ? { aspectRatio: "16 / 9", width: "min(94vw, 142vh)" } : { aspectRatio: "9 / 16", height: "86vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <video src={src} autoPlay controls playsInline className="h-full w-full object-contain" />
          </motion.div>
          {full && (
            <a
              href={full.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3.5 font-body text-[14px] font-semibold text-[#0c0c0c] transition-transform duration-300 hover:scale-105 active:scale-95"
            >
              {full.label}
              <ArrowUpRight size={16} />
            </a>
          )}
          <button
            onClick={onClose}
            autoFocus
            aria-label="Close"
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
