"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Layers } from "lucide-react";
import { ProcessStep } from "@/types/portfolio";
import InteractiveBubbles from "./InteractiveBubbles";

interface ProcessTimelineProps {
  steps: ProcessStep[];
}

const TIMELINE_TRACKS = [
  {
    id: "01",
    track: "V1 · Cuts",
    clips: [
      { left: "0%", width: "26%", label: "0:00 Hook" },
      { left: "28%", width: "36%", label: "Breath Cuts" },
      { left: "66%", width: "34%", label: "Payoff" },
    ],
  },
  {
    id: "02",
    track: "A1 · Sound",
    clips: [
      { left: "0%", width: "98%", label: "Voice EQ + Ducked Music Bed (-18dB)" },
    ],
  },
  {
    id: "03",
    track: "V2 · Motion",
    clips: [
      { left: "18%", width: "24%", label: "Counter Plate" },
      { left: "58%", width: "30%", label: "Callout Cards" },
    ],
  },
  {
    id: "04",
    track: "FX · Grade",
    clips: [
      { left: "0%", width: "100%", label: "Rec.709 Contrast & Skin Tone Pass" },
    ],
  },
];

export default function ProcessTimeline({ steps }: ProcessTimelineProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeStepId = steps[activeIndex]?.step || "01";
  const playheadPct = [8, 34, 62, 88][activeIndex] ?? 8;

  return (
    <section
      id="process"
      className="relative py-12 sm:py-16 scroll-mt-24 sm:scroll-mt-28 text-white overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #0984F3 0%, #1C9AF8 52%, #59B9FF 84%, #D5EAFE 100%)",
      }}
    >
      <InteractiveBubbles count={7} className="z-10" />

      <div className="relative z-20 w-full max-w-[1800px] mx-auto px-4 sm:px-7 md:px-10 lg:px-14 xl:px-20 2xl:px-24 pointer-events-none">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-end gap-5 lg:gap-10 mb-8 pointer-events-auto">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-3 mb-1.5">
              <span className="font-script text-2xl font-bold text-[#F8E7C0]">
                How We Work
              </span>
              <span className="w-10 h-[1px] bg-white/55" />
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight leading-tight">
              From Raw Clip to <span className="italic">Final Master</span>
            </h2>
          </div>

          <div className="lg:col-span-6">
            <p className="text-sm sm:text-base text-white/95 max-w-xl lg:ml-auto leading-relaxed">
              Your footage moves straight from raw handoff through breath-timed cuts, motion cards, and clean audio mixing. Click any stage or timeline track below.
            </p>
          </div>
        </div>

        {/* 4-Column Interactive Workflow Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-white/35 divide-y sm:divide-y-0 lg:divide-x divide-white/25 pointer-events-auto rounded-2xl bg-[#0766C5]/35 backdrop-blur-sm">
          {steps.map((item, idx) => {
            const isActive = activeIndex === idx;

            return (
              <motion.button
                key={item.step}
                type="button"
                onClick={() => setActiveIndex(idx)}
                whileHover={{ y: -3, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className={`text-left flex flex-col justify-between py-5 px-4 sm:px-5 transition-all cursor-pointer sm:[&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0 sm:odd:border-r lg:odd:border-r-0 border-white/25 ${
                  isActive
                    ? "bg-[#064385]/80 backdrop-blur-md shadow-inner"
                    : "bg-transparent hover:bg-white/10"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xs font-semibold tracking-wider text-white">
                      {item.step}
                    </span>
                    <span className="rounded-full border border-white/55 bg-white/20 px-2.5 py-0.5 text-[11px] font-mono text-white">
                      {item.period}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl font-medium text-white mb-2 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-white/90 leading-relaxed mb-4">
                    {item.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/25 space-y-1.5">
                  {item.deliverables.map((del) => (
                    <div
                      key={del}
                      className={`inline-flex items-center gap-1.5 mr-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                        isActive
                          ? "bg-white text-[#0766C5] font-semibold shadow-sm"
                          : "bg-white/20 text-white"
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>{del}</span>
                    </div>
                  ))}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* High-Contrast Interactive Multi-Track NLE Timeline Preview */}
        <div className="mt-5 rounded-2xl bg-[#052957] border border-white/30 p-4 sm:p-5 pointer-events-auto shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-white">
              <Layers className="w-4 h-4 text-[#F8E7C0]" />
              <span>Interactive Timeline Stack · Click Any Track or Stage</span>
            </div>
            <span className="text-xs font-mono text-[#F8E7C0] font-semibold">
              Active Stage {activeStepId}: {steps[activeIndex]?.title}
            </span>
          </div>

          <div className="relative space-y-2">
            {/* Animated Vertical Playhead across tracks */}
            <motion.div
              aria-hidden="true"
              animate={{ left: `calc(18% + ${playheadPct * 0.78}%)` }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="hidden sm:block pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] bg-[#F8E7C0] shadow-[0_0_10px_rgba(248,231,192,0.85)]"
            >
              <span className="absolute -top-1.5 -left-[5px] w-3 h-3 rounded-full bg-[#F8E7C0] border border-[#052957]" />
            </motion.div>

            {TIMELINE_TRACKS.map((tr, idx) => {
              const highlighted = tr.id === activeStepId;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left grid grid-cols-12 gap-3 items-center rounded-xl px-3 py-1.5 transition-all ${
                    highlighted
                      ? "bg-[#0D468A] ring-1 ring-[#F8E7C0]/75 shadow-sm"
                      : "bg-[#08356B] hover:bg-[#0B4080] border border-white/15"
                  }`}
                >
                  <span
                    className={`col-span-4 sm:col-span-2 font-mono text-[11px] font-semibold whitespace-nowrap ${
                      highlighted ? "text-[#F8E7C0]" : "text-white"
                    }`}
                  >
                    {tr.track}
                  </span>
                  <div className="col-span-8 sm:col-span-10 relative h-7 rounded-lg bg-[#031B3B] border border-white/15 overflow-hidden">
                    {tr.clips.map((clip) => (
                      <span
                        key={clip.label}
                        style={{ left: clip.left, width: clip.width }}
                        className={`absolute top-1 bottom-1 rounded-md px-2.5 flex items-center text-[10px] sm:text-[11px] font-mono truncate transition-colors ${
                          highlighted
                            ? "bg-[#F8E7C0] text-[#1B1716] font-bold shadow"
                            : "bg-[#1A62B5] text-white font-medium border border-white/30"
                        }`}
                      >
                        {clip.label}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
