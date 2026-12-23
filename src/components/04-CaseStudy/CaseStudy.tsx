"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  caseStudies,
  caseStudyHeading,
} from "@/data/casestudy";
import VerticalCutReveal from "@/components/ui/VerticalCutReveal";
import { CaseCard } from "./CaseStudyLayouts";
import { useRouter } from "next/navigation";
import { gsap, useGSAP } from "@/lib/gsap";

export default function CaseStudy() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });
  const router = useRouter();

  // VÀO: hai chữ khổng lồ lao vào từ hai phía, thẻ bật dậy từ mặt sàn · RA: cả khu ngả ra sau khi phần Liên hệ trượt lên
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const vao = (el: string, tu: gsap.TweenVars, start: string, end: string) =>
          gsap.from(el, { ...tu, ease: "power2.out", scrollTrigger: { trigger: el, start, end, scrub: 0.4 } });
        gsap.from(".cs-chu1", { x: "-70vw", skewX: 28, ease: "power3.out", scrollTrigger: { trigger: ".cs-tieude", start: "top 100%", end: "top 38%", scrub: 0.4 } });
        gsap.from(".cs-chu2", { x: "80vw", skewX: -28, ease: "power3.out", scrollTrigger: { trigger: ".cs-tieude", start: "top 100%", end: "top 32%", scrub: 0.4 } });
        gsap.fromTo(".cs-bong", { xPercent: 12 }, { xPercent: -38, ease: "none", scrollTrigger: { trigger: sectionRef.current, start: "top bottom", end: "bottom top", scrub: 0.4 } });
        vao(".cs-the1", { rotateX: -86, y: 220, z: -300, opacity: 0, transformOrigin: "50% 100%" }, "top 125%", "top 74%");
        vao(".cs-the2", { rotateX: -86, y: 320, z: -300, opacity: 0, transformOrigin: "50% 100%" }, "top 122%", "top 64%");
        vao(".cs-hop", { rotateY: 80, x: 200, opacity: 0, transformOrigin: "100% 50%" }, "top 98%", "top 55%");
        gsap.to(".cs-khung", { rotateX: 24, scale: 0.8, y: -60, opacity: 0.15, transformOrigin: "50% 100%", ease: "none", scrollTrigger: { trigger: sectionRef.current, start: "bottom 52%", end: "bottom -6%", scrub: true } });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="case-study"
      data-den={0.32}
      className="relative z-[2] -mt-[52svh] w-full overflow-hidden pb-24 pt-24 motion-reduce:mt-0 lg:pb-32 lg:pt-36"
    >
      {/* ─── Decorative background glow ─── */}
      <div
        id="case-study-bg-glow"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                  w-[800px] h-[600px] bg-accent/5 rounded-full blur-[150px] pointer-events-none"
      />

      <div
        id="case-study-container"
        style={{ perspective: "1400px" }}
        className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16"
      >
        {/* Background Ghost Text - Huge & Layered */}
        <div className="cs-bong absolute -top-32 -left-20 pointer-events-none select-none opacity-[0.05] z-0" aria-hidden="true">
          <span className="font-heading text-[380px] font-bold leading-none tracking-tighter">WORKS</span>
        </div>

        {/* Unified Asymmetric Grid ─── */}
        <div className="cs-khung grid grid-cols-1 lg:grid-cols-12 gap-x-12 lg:gap-x-24 gap-y-6 lg:gap-y-10 items-start [transform-style:preserve-3d]">
          
          {/* ─── ROW 1 LEFT: The Main Title ─── */}
          <div className="min-w-0 lg:col-span-7 relative z-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-4 mb-4"
            >
              <span className="font-mono text-[11px] text-accent font-bold tracking-[0.4em] uppercase py-1 px-3 border border-accent/20 rounded-sm bg-accent/5">
                Case studies
              </span>
              <div className="h-[1px] w-24 bg-white/10" />
            </motion.div>

            <div className="cs-tieude relative mb-2 lg:mb-4">
              <h2 className="font-heading text-white tracking-[-0.05em] leading-[0.8] flex flex-col">
                <span className="cs-chu1 text-[clamp(64px,12vw,140px)] font-bold">Selected</span>
                <span className="cs-chu2 text-[clamp(64px,12vw,140px)] font-light text-white/20 italic -mt-4 lg:-mt-8 ml-[0.5em]">
                  Stories
                </span>
              </h2>
            </div>
          </div>

          {/* ─── ROW 1 RIGHT: Tech Spec Box ─── */}
          <div className="cs-hop min-w-0 lg:col-span-5 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="relative p-8 border border-white/5 bg-white/[0.01] backdrop-blur-md rounded-2xl"
            >
              <div className="absolute top-0 right-0 w-12 h-12 border-t border-r border-accent/30 rounded-tr-2xl" />
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                <span className="font-mono text-[10px] text-white/50 tracking-[0.3em] uppercase">What changed</span>
              </div>

              <p className="font-body text-[16px] text-white/60 leading-relaxed italic mb-8">
                {caseStudyHeading.description}
              </p>

              <div className="grid grid-cols-2 gap-6 border-t border-white/5 pt-6">
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] text-accent uppercase tracking-widest">Thinksmart</span>
                  <span className="font-heading text-[20px] text-white font-bold">-66% CPA</span>
                </div>
                <div className="flex flex-col gap-1 text-right">
                  <span className="font-mono text-[10px] text-accent uppercase tracking-widest">Dream Talent</span>
                  <span className="font-heading text-[20px] text-white font-bold">48h delivery</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* ─── ROW 2 LEFT: Case 01 ─── */}
          <div className="cs-the1 min-w-0 lg:col-span-7 relative">
            <CaseCard
              cs={caseStudies[0]}
              index={0}
              isInView={isInView}
              onSelect={() => router.push(`/casestudy/${caseStudies[0].id}`)}
            />
          </div>

          {/* ─── ROW 2 RIGHT: Case 02 ─── */}
          <div className="cs-the2 min-w-0 lg:col-span-5 relative">
             <CaseCard
              cs={caseStudies[1]}
              index={1}
              isInView={isInView}
              onSelect={() => router.push(`/casestudy/${caseStudies[1].id}`)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
