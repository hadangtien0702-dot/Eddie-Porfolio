"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { contactData } from "@/data/contact";
import GlowBorder from "@/components/ui/GlowBorder";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { theoTay } from "@/lib/suc";

export default function Contact() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  // Khu này kéo lên 100% màn hình, nằm sẵn sau hai cánh cửa Case Study: cửa mở thì thấy nó. Vì vậy phải cao ít nhất một màn.
  // Tiêu đề trồi lên từng từ sau khuôn che lúc cửa mở, quầng cam dâng lên từ đáy trang
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tach = SplitText.create(".lh-tieude", { type: "words", mask: "words", wordsClass: "dong", aria: "auto" });
        gsap.from(tach.words, { yPercent: 115, stagger: 0.09, ease: "power3.out", scrollTrigger: { trigger: ref.current, start: "top 82%", end: "top 24%", scrub: theoTay() } });
        gsap.fromTo(".lh-quang", { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 95%", end: "bottom bottom", scrub: theoTay() } });
        return () => tach.revert();
      });
    },
    { scope: ref }
  );

  return (
    <GlowBorder
      borderRadius="0px"
      borderWidth={1}
      glowSize={600}
      color="rgba(255,64,0,0.45)"
      className="z-[1] w-full bg-primary motion-safe:-mt-[100svh]"
    >
    <section
      ref={ref}
      id="contact"
      className="relative flex min-h-svh w-full flex-col justify-end overflow-hidden pb-14 pt-32 lg:pb-16 lg:pt-44"
    >
      {/* Very subtle ambient glow — not centered, shifted right */}
      <div
        className="lh-quang absolute -bottom-[55%] left-1/2 h-[1100px] w-[1700px] -translate-x-1/2 origin-bottom pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 50% 60%, rgba(255,72,8,0.55) 0%, rgba(255,64,0,0.16) 38%, transparent 66%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16">

        {/* Top row — overline + availability */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-between mb-6 lg:mb-8"
        >
          <span className="font-body text-[12px] font-bold text-white/65 uppercase tracking-[0.2em]">
            Contact
          </span>

          {/* Availability — right side */}
          <div className="inline-flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-50" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            <span className="font-body text-[12px] font-bold text-white/65 uppercase tracking-[0.2em]">
              {contactData.availability}
            </span>
          </div>
        </motion.div>

        {/* Headline — large, left-aligned, no max-width cap */}
        <h2
          className="lh-tieude font-heading font-black text-white leading-[0.92] tracking-[-0.05em] mb-10 lg:mb-14"
          style={{ fontSize: "clamp(46px, 9.4vw, 150px)" }}
        >
          {contactData.headline}
        </h2>

        {/* Bottom row — subtitle left, CTAs right */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-10"
        >
          {/* Subtitle */}
          <p className="font-body text-[16px] md:text-[17px] text-white/65 max-w-sm leading-[1.8]">
            {contactData.subtitle}
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Primary — Email */}
            <a
              href={`mailto:${contactData.email}`}
              className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full font-body text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300"
              style={{
                background: "#FF4000",
              }}
            >
              Get in Touch
              <svg
                width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>

            {/* Secondary — Resume (CV) */}
            <Link
              href="/resume"
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-body text-[12px] font-bold uppercase tracking-[0.2em] text-white/70 hover:text-white border border-white/10 hover:bg-white/5 transition-all duration-300"
            >
              View Resume
              <svg
                width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>

            {/* Tertiary — LinkedIn */}
            <a
              href={contactData.socials[0]?.href || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 font-body text-[12px] font-bold uppercase tracking-[0.2em] text-white/70 hover:text-white transition-colors duration-300 py-3.5"
            >
              <span className="relative overflow-hidden">
                <span className="block">LinkedIn</span>
                <span
                  className="absolute bottom-0 left-0 h-px w-0 group-hover:w-full transition-all duration-500"
                  style={{ background: "rgba(255,255,255,0.3)" }}
                />
              </span>
              <svg
                width="13" height="13" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                className="opacity-40 group-hover:opacity-70 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </a>
          </div>
        </motion.div>

        {/* Email viết ra chữ: máy không cài app mail thì nút mailto bấm không ra gì */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-8 gap-y-3 font-body text-[15px] text-white/70"
        >
          <a href={`mailto:${contactData.email}`} className="hover:text-white transition-colors duration-300">
            {contactData.email}
          </a>
          <span>Ho Chi Minh City, Vietnam</span>
        </motion.div>
      </div>
    </section>
    </GlowBorder>
  );
}
