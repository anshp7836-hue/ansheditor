"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useInView, useScroll, useTransform } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  GitCompare,
  Film,
  BookOpen,
  ArrowUpRight,
  Bookmark,
  Volume2,
  VolumeX,
  RotateCcw,
} from "lucide-react";
import { CraftData, ReelItem } from "@/types/portfolio";
import {
  playBookOpenSound,
  playPageTurnSound,
  unlockBookAudio,
} from "@/lib/bookAudio";

interface EditorialBookSectionProps {
  reels: ReelItem[];
  craft: CraftData;
  onSelectReel: (reel: ReelItem, startRaw?: boolean) => void;
  onSelectService: (serviceName: string) => void;
}

const TAPE_BADGE: Record<string, string> = {
  olive: "bg-[#C7BF7A] text-[#282B11]",
  blush: "bg-[#F5C9D7] text-[#651225]",
  amber: "bg-[#E8C57B] text-[#3A280A]",
};

function SpreadLeftContent({
  spreadIndex,
  reels,
  craft,
  rawView,
  seekSignal,
  activeBeatTime,
  onSeekBeat,
  onToggleRaw,
  onSelectReel,
  onPrev,
  interactive = true,
}: {
  spreadIndex: number;
  reels: ReelItem[];
  craft: CraftData;
  rawView: boolean;
  seekSignal?: { time: number; nonce: number } | null;
  activeBeatTime?: number | null;
  onSeekBeat?: (time: number) => void;
  onToggleRaw?: () => void;
  onSelectReel?: (reel: ReelItem, startRaw?: boolean) => void;
  onPrev?: () => void;
  interactive?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [pageMuted, setPageMuted] = useState(true);
  const isCraft = spreadIndex >= reels.length;
  const reel = !isCraft ? reels[spreadIndex] : null;
  const pageNum = String(spreadIndex * 2 + 1).padStart(2, "0");

  useEffect(() => {
    if (!interactive || !seekSignal || !videoRef.current) return;
    videoRef.current.currentTime = seekSignal.time;
    videoRef.current.play().catch(() => {});
  }, [seekSignal, interactive]);

  if (!isCraft && reel) {
    return (
      <div className="flex flex-col h-full justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8C1D35] font-semibold">
            Chapter 0{spreadIndex + 1} · Reel Cut
          </span>
          {interactive && onToggleRaw ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPageMuted((m) => !m)}
                aria-label={pageMuted ? "Unmute book video" : "Mute book video"}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-mono border bg-white text-[#1B1716] border-[#D5C9B5] hover:border-[#8C1D35] transition-colors"
              >
                {pageMuted ? <VolumeX className="w-3 h-3 text-[#8C1D35]" /> : <Volume2 className="w-3 h-3 text-emerald-700" />}
                <span>{pageMuted ? "Muted" : "Sound"}</span>
              </button>
              <button
                type="button"
                onClick={onToggleRaw}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-mono font-semibold border transition-colors ${
                  rawView
                    ? "bg-[#1B1716] text-white border-[#1B1716]"
                    : "bg-white text-[#1B1716] border-[#D5C9B5] hover:border-[#8C1D35]"
                }`}
              >
                <GitCompare className="w-3 h-3" />
                <span>{rawView ? "Viewing Raw" : "Switch to Raw"}</span>
              </button>
            </div>
          ) : (
            <span className="text-[11px] font-mono text-[#6E6359]">
              {reel.duration}
            </span>
          )}
        </div>

        <div className="relative max-w-[235px] w-full mx-auto">
          <div
            aria-hidden="true"
            className="tape-strip bg-[#E8C57B]/90 w-20 h-4 mx-auto -mb-2 relative z-20 -rotate-1"
          />
          <div className="bg-white p-2 pb-3 rounded-xl shadow-polaroid border border-[#E2D7C5]">
            <div className="flex items-center justify-between px-1 pb-1.5">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold ${
                  rawView
                    ? "bg-[#1B1716] text-amber-200"
                    : "bg-[#F8DCE6] text-[#8C1D35]"
                }`}
              >
                {rawView ? "Raw Clip" : reel.outcomeTag || "Final Master"}
              </span>
              <span className="font-mono text-[10px] text-[#6E6359]">
                {reel.duration}
              </span>
            </div>

            <div
              onClick={() => interactive && onSelectReel?.(reel, rawView)}
              className={`relative aspect-[9/14] rounded-lg overflow-hidden bg-[#161311] ${
                interactive ? "cursor-pointer group" : ""
              }`}
            >
              {interactive ? (
                <video
                  ref={videoRef}
                  key={`${reel.id}-${rawView ? "raw" : "final"}`}
                  src={rawView ? reel.rawSrc : reel.videoSrc}
                  poster={reel.posterSrc}
                  autoPlay
                  loop
                  muted={pageMuted}
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image
                  src={reel.posterSrc}
                  alt={reel.shortTitle}
                  fill
                  sizes="240px"
                  className="object-cover"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />

              <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between">
                <span className="text-[10px] font-mono text-white/90">
                  {reel.resolution} · {reel.fps}
                </span>
                <span className="w-8 h-8 rounded-full bg-white text-[#8C1D35] flex items-center justify-center shadow-lg">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Beat Keyframe Filmstrip */}
        <div className="mt-4 rounded-xl bg-[#1B1716] p-2.5 border border-[#3E3530] shadow-sm">
          <div className="flex items-center justify-between mb-2 px-0.5">
            <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#E6B975]">
              Storyboard Contact Strip · {reel.shortTitle}
            </span>
            <span className="text-[9px] font-mono text-white/60">
              Click frame to seek
            </span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
            {reel.beats.map((b) => {
              const isSelected = activeBeatTime === b.time;
              const shortTs = b.label.split(" · ")[0];
              return (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => interactive && onSeekBeat?.(b.time)}
                  className={`group rounded-lg overflow-hidden border text-left transition-all ${
                    isSelected
                      ? "border-[#E6B975] ring-2 ring-[#E6B975]/75 scale-[1.03]"
                      : "border-white/15 hover:border-[#E6B975]/60"
                  }`}
                >
                  <div className="relative aspect-[9/12] bg-black overflow-hidden">
                    {b.frameSrc ? (
                      <Image
                        src={b.frameSrc}
                        alt={b.label}
                        width={120}
                        height={160}
                        unoptimized
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : null}
                  </div>
                  <div
                    className={`px-1 py-0.5 text-center font-mono text-[9px] ${
                      isSelected
                        ? "bg-[#E6B975] text-[#1B1716] font-bold"
                        : "bg-[#2A2320] text-white/85"
                    }`}
                  >
                    {shortTs}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 pt-2.5 border-t border-[#E6DDD0] flex items-center justify-between text-xs font-mono text-[#6E6359]">
          {interactive && onPrev ? (
            <button
              type="button"
              onClick={onPrev}
              disabled={spreadIndex === 0}
              className="hover:text-[#8C1D35] disabled:opacity-35 transition-colors"
            >
              ← Previous Page
            </button>
          ) : (
            <span>← Previous Page</span>
          )}
          <span>Page {pageNum}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="mb-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8C1D35] font-semibold block mb-1.5">
            {craft.editor.role} · {craft.editor.year}
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#1B1716] leading-tight">
            {craft.editor.bioLead}
          </h3>
        </div>

        <p className="text-sm sm:text-base text-[#4A433E] leading-relaxed">
          {craft.editor.bioBody}
        </p>

        <div className="mt-6 space-y-4">
          {craft.pillars.map((pillar) => (
            <div key={pillar.id}>
              <span
                className={`tape-strip px-3 py-0.5 text-xs font-semibold mb-1.5 ${
                  TAPE_BADGE[pillar.tapeColor] || "bg-[#E8C57B] text-[#1B1716]"
                }`}
              >
                {pillar.badge}
              </span>
              <p className="text-xs sm:text-sm text-[#4A433E] leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 pt-3 border-t border-[#E6DDD0] flex items-center justify-between text-xs font-mono text-[#6E6359]">
        {interactive && onPrev ? (
          <button
            type="button"
            onClick={onPrev}
            className="hover:text-[#8C1D35] transition-colors"
          >
            ← Previous Page
          </button>
        ) : (
          <span>← Previous Page</span>
        )}
        <span>Page {pageNum}</span>
      </div>
    </div>
  );
}

function SpreadRightContent({
  spreadIndex,
  reels,
  craft,
  activeBeatTime,
  onSeekBeat,
  onSelectReel,
  onSelectService,
  onNext,
  onRestart,
  interactive = true,
}: {
  spreadIndex: number;
  reels: ReelItem[];
  craft: CraftData;
  activeBeatTime?: number | null;
  onSeekBeat?: (time: number) => void;
  onSelectReel?: (reel: ReelItem, startRaw?: boolean) => void;
  onSelectService?: (serviceName: string) => void;
  onNext?: () => void;
  onRestart?: () => void;
  interactive?: boolean;
}) {
  const isCraft = spreadIndex >= reels.length;
  const reel = !isCraft ? reels[spreadIndex] : null;
  const pageNum = String(spreadIndex * 2 + 2).padStart(2, "0");

  if (!isCraft && reel) {
    return (
      <div className="flex flex-col h-full justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="tape-strip bg-[#F8DCE6] text-[#8C1D35] px-3 py-0.5 text-xs font-mono font-semibold uppercase tracking-wider">
              {reel.category}
            </span>
            {interactive && onSelectReel && (
              <button
                type="button"
                onClick={() => onSelectReel(reel, false)}
                className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#0C8AF8] hover:text-[#8C1D35] transition-colors"
              >
                <span>Open Split Wipe Player</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium text-[#1B1716] leading-tight">
            {reel.title}
          </h3>

          <div className="mt-4 rounded-2xl bg-[#F4ECE0]/90 border border-[#DFD2BD] p-4">
            <span className="font-script text-2xl font-bold text-[#8C1D35] block leading-none mb-1.5">
              Motive Behind the Video
            </span>
            <p className="text-xs sm:text-sm text-[#352F2B] leading-relaxed">
              {reel.motiveBehindVideo}
            </p>
          </div>

          <div className="mt-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E554F] font-semibold block mb-2">
              How I Edited This Cut
            </span>
            <ol className="space-y-2">
              {reel.howIEdited.map((step, idx) => (
                <li
                  key={step}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-[#2A2421] leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-[#8C1D35] text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Clickable Beat Timestamps & Technique Readout */}
          <div className="mt-4 pt-3 border-t border-[#E6DDD0]">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E6359] block mb-2">
              Click a moment to jump the page video
            </span>
            <div className="flex flex-wrap gap-1.5">
              {reel.beats.map((b) => {
                const active = activeBeatTime === b.time;
                return (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() => interactive && onSeekBeat?.(b.time)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
                      active
                        ? "bg-[#8C1D35] text-white border-[#8C1D35] shadow-sm"
                        : "bg-white/90 text-[#3E3732] border-[#D5C9B5] hover:border-[#8C1D35] hover:text-[#8C1D35]"
                    }`}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>

            {(() => {
              const currentBeat =
                reel.beats.find((b) => b.time === activeBeatTime) || reel.beats[0];
              if (!currentBeat) return null;
              return (
                <div className="mt-3 rounded-xl bg-[#EFE7DA] border border-[#D4C5AE] px-3 py-2 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C1D35] font-semibold block">
                      Beat Note · {currentBeat.label}
                    </span>
                    <p className="text-xs text-[#2A2421] mt-0.5">
                      {currentBeat.note}
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-[#E6DDD0] flex items-center justify-between text-xs font-mono text-[#6E6359]">
          <span>Page {pageNum}</span>
          {interactive && onNext ? (
            <button
              type="button"
              onClick={onNext}
              className="group inline-flex items-center gap-1.5 font-semibold text-[#8C1D35] hover:text-[#651225] transition-colors"
            >
              <span>
                {spreadIndex === reels.length - 1
                  ? "Next: Specs & Rates"
                  : `Next: ${reels[spreadIndex + 1].shortTitle}`}
              </span>
              <span className="inline-block group-hover:translate-x-0.5 transition-transform">
                →
              </span>
            </button>
          ) : (
            <span>Turn Page →</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full justify-between">
      <div>
        <span className="font-script text-2xl font-bold text-[#8C1D35] block leading-none mb-1">
          Technical Specs & Formats
        </span>
        <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#1B1716] mb-4">
          Specs & Packages
        </h3>

        <div className="grid grid-cols-2 gap-3 mb-5">
          {craft.specs.map((spec) => (
            <div
              key={spec.label}
              className="rounded-xl bg-white/90 border border-[#DFD2BD] p-3"
            >
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C1D35] font-semibold block">
                {spec.label}
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#1B1716] mt-0.5 block">
                {spec.value}
              </span>
            </div>
          ))}
        </div>

        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E554F] font-semibold block mb-2.5">
          Choose a Format to Book
        </span>
        <div className="space-y-2">
          {craft.services.map((srv) => (
            <button
              key={srv.id}
              type="button"
              onClick={() => interactive && onSelectService?.(srv.name)}
              className="w-full text-left rounded-xl bg-white/90 hover:bg-[#F8DCE6]/55 border border-[#DFD2BD] hover:border-[#8C1D35] px-3.5 py-2.5 transition-all flex items-center justify-between gap-2 group"
            >
              <div className="flex items-center gap-2">
                <Film className="w-3.5 h-3.5 text-[#8C1D35]" />
                <span className="text-xs sm:text-sm font-bold text-[#1B1716]">
                  {srv.name}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EFE7DA] text-[#5E554F]">
                  {srv.turnaround}
                </span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#8C1D35] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 pt-3 border-t border-[#E6DDD0] flex items-center justify-between text-xs font-mono text-[#6E6359]">
        <span>Page {pageNum}</span>
        {interactive && onRestart ? (
          <button
            type="button"
            onClick={onRestart}
            className="font-semibold text-[#8C1D35] hover:text-[#651225] transition-colors"
          >
            Back to Page 01 ↺
          </button>
        ) : (
          <span>End of Book</span>
        )}
      </div>
    </div>
  );
}

export default function EditorialBookSection({
  reels,
  craft,
  onSelectReel,
  onSelectService,
}: EditorialBookSectionProps) {
  const totalSpreads = reels.length + 1;
  const bookRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(bookRef, { once: true, amount: 0.14 });
  const { scrollYProgress } = useScroll({
    target: bookRef,
    offset: ["start end", "center center"],
  });
  const scrollTiltX = useTransform(scrollYProgress, [0, 0.85], [10, 0]);

  const [isBookOpen, setIsBookOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipAnim, setFlipAnim] = useState<{
    from: number;
    to: number;
    dir: 1 | -1;
    key: number;
  } | null>(null);
  const [rawView, setRawView] = useState(false);
  const [seekSignal, setSeekSignal] = useState<{
    time: number;
    nonce: number;
  } | null>(null);
  const hasAutoOpenedRef = useRef(false);

  useEffect(() => {
    const unlock = () => unlockBookAudio();
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    if (isInView && !hasAutoOpenedRef.current) {
      hasAutoOpenedRef.current = true;
      const timer = setTimeout(() => {
        setIsBookOpen(true);
        if (soundEnabled) playBookOpenSound();
      }, 220);
      return () => clearTimeout(timer);
    }
  }, [isInView, soundEnabled]);

  const handleOpenBookManually = () => {
    unlockBookAudio();
    setIsBookOpen(true);
    if (soundEnabled) playBookOpenSound();
  };

  const handleCloseBook = () => {
    unlockBookAudio();
    setIsBookOpen(false);
    setFlipAnim(null);
    if (soundEnabled) playBookOpenSound();
  };

  const turnToSpread = useCallback(
    (target: number) => {
      if (target === spreadIndex || target < 0 || target >= totalSpreads || flipAnim) {
        return;
      }
      unlockBookAudio();
      if (!isBookOpen) {
        setIsBookOpen(true);
        if (soundEnabled) playBookOpenSound();
      } else if (soundEnabled) {
        playPageTurnSound();
      }

      const dir: 1 | -1 = target > spreadIndex ? 1 : -1;
      const from = spreadIndex;
      setRawView(false);
      setSeekSignal(null);
      setFlipAnim({ from, to: target, dir, key: Date.now() });

      setTimeout(() => {
        setSpreadIndex(target);
        setFlipAnim(null);
      }, 760);
    },
    [spreadIndex, totalSpreads, flipAnim, isBookOpen, soundEnabled]
  );

  const baseLeftIndex = flipAnim
    ? flipAnim.dir === 1
      ? flipAnim.from
      : flipAnim.to
    : spreadIndex;
  const baseRightIndex = flipAnim
    ? flipAnim.dir === 1
      ? flipAnim.to
      : flipAnim.from
    : spreadIndex;

  return (
    <section
      id="book"
      ref={bookRef}
      className="relative py-16 sm:py-24 scroll-mt-24 sm:scroll-mt-28 bg-[#ECE5D9] paper-texture border-t border-[#DED4C4] overflow-hidden"
    >
      <div className="w-full max-w-[1800px] mx-auto px-4 sm:px-7 md:px-10 lg:px-14 xl:px-20 2xl:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-end gap-6 mb-10">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-3 mb-2">
              <span className="font-script text-2xl font-bold text-[#8C1D35]">
                Story Book
              </span>
              <span className="w-10 h-[1px] bg-[#8C1D35]/45" />
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-[#1B1716]">
              Flip Through Every <span className="italic text-[#8C1D35]">Edit Story</span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <p className="text-sm sm:text-base text-[#5E554F] max-w-md lg:ml-auto">
              The hardcover book opens as you scroll in. Turn any page to jump across video timestamps and read the motive and editing breakdown behind each reel.
            </p>
          </div>
        </div>

        {/* Chapter Bookmark Tabs & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {reels.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => turnToSpread(i)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-t-xl text-xs font-mono font-semibold border transition-all ${
                  isBookOpen && spreadIndex === i
                    ? "bg-[#5B1323] text-white border-[#5B1323] shadow-sm"
                    : "bg-[#F8F3EA] text-[#5E554F] border-[#D7CBB8] hover:border-[#8C1D35] hover:text-[#8C1D35]"
                }`}
              >
                <Bookmark className="w-3 h-3" />
                <span>
                  0{i + 1} · {r.shortTitle}
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => turnToSpread(reels.length)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-t-xl text-xs font-mono font-semibold border transition-all ${
                isBookOpen && spreadIndex === reels.length
                  ? "bg-[#5B1323] text-white border-[#5B1323] shadow-sm"
                  : "bg-[#F8F3EA] text-[#5E554F] border-[#D7CBB8] hover:border-[#8C1D35] hover:text-[#8C1D35]"
              }`}
            >
              <BookOpen className="w-3 h-3" />
              <span>05 · Specs & Rates</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                unlockBookAudio();
                setSoundEnabled((s) => !s);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF8F2] border border-[#D4C8B6] hover:border-[#8C1D35] px-3 py-1.5 text-xs font-mono text-[#1B1716] transition-colors"
              title="Toggle paper page-turn sound"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#8C1D35]" />
                  <span>Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#6E6359]" />
                  <span>Muted</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={isBookOpen ? handleCloseBook : handleOpenBookManually}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF8F2] border border-[#D4C8B6] hover:border-[#8C1D35] px-3 py-1.5 text-xs font-mono text-[#1B1716] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isBookOpen ? "Close Book" : "Open Book"}</span>
            </button>

            <button
              type="button"
              onClick={() => turnToSpread(spreadIndex - 1)}
              disabled={!isBookOpen || spreadIndex === 0 || Boolean(flipAnim)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF8F2] border border-[#D4C8B6] hover:border-[#8C1D35] disabled:opacity-40 px-4 py-1.5 text-xs font-semibold text-[#1B1716] transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev Page</span>
            </button>
            <span className="font-mono text-xs text-[#5E554F] px-1">
              {spreadIndex + 1} / {totalSpreads}
            </span>
            <button
              type="button"
              onClick={() => turnToSpread(spreadIndex + 1)}
              disabled={spreadIndex === totalSpreads - 1 || Boolean(flipAnim)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#8C1D35] hover:bg-[#651225] disabled:opacity-40 px-4 py-1.5 text-xs font-semibold text-white transition-colors shadow-sm"
            >
              <span>Turn Page</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 3D HARDCOVER BOOK WITH SCROLL-DRIVEN 3D DESK PITCH */}
        <motion.div
          style={{ perspective: "2400px", rotateX: scrollTiltX }}
          className="relative min-h-[600px]"
        >
          <AnimatePresence mode="wait">
            {!isBookOpen ? (
              <motion.div
                key="closed-hardcover"
                initial={{ opacity: 0, rotateX: 12, scale: 0.96 }}
                animate={{ opacity: 1, rotateX: 0, scale: 1 }}
                exit={{
                  rotateY: -42,
                  scale: 1.02,
                  opacity: 0,
                  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                }}
                transition={{ duration: 0.55 }}
                style={{ transformStyle: "preserve-3d" }}
                onClick={handleOpenBookManually}
                className="cursor-pointer max-w-[440px] mx-auto my-6 group"
              >
                <div className="relative rounded-r-[26px] rounded-l-[10px] bg-gradient-to-br from-[#641628] via-[#4C0E1D] to-[#320711] p-7 sm:p-10 min-h-[540px] flex flex-col justify-between shadow-[18px_28px_60px_-14px_rgba(27,15,18,0.55),inset_18px_0_26px_rgba(20,4,8,0.45)] border border-[#7D2439] group-hover:-translate-y-1.5 transition-transform duration-300">
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-7 rounded-l-[10px] bg-gradient-to-r from-[#2D060F] via-[#5A1424] to-transparent border-r border-[#D4A857]/25"
                  />

                  <div
                    aria-hidden="true"
                    className="absolute top-3 bottom-3 -right-3 w-3 rounded-r-md border-y border-r border-[#C9B99F]"
                    style={{
                      background:
                        "repeating-linear-gradient(180deg, #E7DCC9 0px, #E7DCC9 2px, #FBF7EE 2px, #FBF7EE 4px)",
                    }}
                  />

                  <div className="relative z-10 border border-[#D4A857]/45 rounded-xl p-6 sm:p-8 flex-1 flex flex-col justify-between text-center">
                    <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#E6C580]">
                      Edition 2026 · Ansh
                    </span>

                    <div className="my-auto py-6">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full mx-auto mb-4 p-0.5 bg-[#D4A857]/30 border border-[#D4A857]/75 shadow-lg">
                        <Image
                          src="/images/ap-logo.png"
                          alt="A&P crest"
                          width={64}
                          height={64}
                          unoptimized
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      <span className="font-script text-3xl text-[#F5C9D7] block mb-2">
                        Editor&apos;s Cut
                      </span>
                      <h3 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F8E7C0] tracking-tight leading-none">
                        Video Editing
                        <span className="block italic font-normal text-3xl sm:text-4xl mt-2">
                          Story Book
                        </span>
                      </h3>
                      <div className="w-16 h-[1px] bg-[#D4A857]/60 mx-auto my-5" />
                      <p className="text-xs sm:text-sm text-[#EAD7DC]/85 max-w-[240px] mx-auto leading-relaxed">
                        Click to open the hardcover edition and read the motive and editing breakdown behind each video.
                      </p>
                    </div>

                    <span className="inline-flex items-center justify-center gap-2 mx-auto rounded-full bg-[#D4A857] text-[#2F0812] px-5 py-2 text-xs font-bold uppercase tracking-wider shadow-md group-hover:bg-[#F3D38D] transition-colors">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open Portfolio Book</span>
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="absolute -bottom-5 right-12 w-5 h-8 bg-gradient-to-b from-[#A8203B] to-[#6E0F23] shadow-md"
                    style={{
                      clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)",
                    }}
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="open-hardcover"
                initial={{ rotateY: 48, scale: 0.94, opacity: 0.55 }}
                animate={{ rotateY: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: "preserve-3d" }}
                className="relative"
              >
                <div className="relative rounded-[28px] bg-gradient-to-br from-[#5D1525] via-[#4A0F1D] to-[#360913] p-2.5 sm:p-4 lg:p-5 shadow-[0_32px_70px_-18px_rgba(32,12,18,0.48)] border border-[#742235]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-[#D4A857]/60 rounded-tl-xl"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-[#D4A857]/60 rounded-tr-xl"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-[#D4A857]/60 rounded-bl-xl"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-[#D4A857]/60 rounded-br-xl"
                  />

                  <div
                    className="relative rounded-[18px] p-1.5 sm:p-2 shadow-inner"
                    style={{
                      background:
                        "repeating-linear-gradient(90deg, #E4DAC8 0px, #E4DAC8 2px, #F4ECE0 2px, #F4ECE0 4px)",
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="hidden lg:block pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-3 z-30 w-4 h-7 bg-gradient-to-b from-[#9E1F36] to-[#6B0F21] shadow-md"
                      style={{
                        clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)",
                      }}
                    />

                    <div
                      style={{ perspective: "2200px" }}
                      className="relative grid grid-cols-1 lg:grid-cols-2 rounded-[14px] overflow-hidden bg-[#FBF8F1] border border-[#D5C9B5] min-h-[580px]"
                    >
                      <div
                        aria-hidden="true"
                        className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-12 z-20"
                        style={{
                          background:
                            "linear-gradient(90deg, rgba(27,23,22,0) 0%, rgba(27,23,22,0.1) 35%, rgba(27,23,22,0.24) 50%, rgba(27,23,22,0.1) 65%, rgba(27,23,22,0) 100%)",
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="hidden lg:block pointer-events-none absolute inset-y-6 left-1/2 -translate-x-1/2 w-[1px] z-20 border-l border-dashed border-[#8C7B65]/45"
                      />

                      <div className="relative p-5 sm:p-8 lg:p-10 bg-gradient-to-r from-[#F9F4EA] via-[#FBF8F1] to-[#F3ECE0] border-b lg:border-b-0 border-[#E2D6C2]">
                        <SpreadLeftContent
                          spreadIndex={baseLeftIndex}
                          reels={reels}
                          craft={craft}
                          rawView={rawView}
                          seekSignal={seekSignal}
                          activeBeatTime={seekSignal?.time ?? null}
                          onSeekBeat={(time) =>
                            setSeekSignal({ time, nonce: Date.now() })
                          }
                          onToggleRaw={() => setRawView((v) => !v)}
                          onSelectReel={onSelectReel}
                          onPrev={() => turnToSpread(spreadIndex - 1)}
                        />
                      </div>

                      <div className="relative p-5 sm:p-8 lg:p-10 bg-gradient-to-l from-[#F9F4EA] via-[#FBF8F1] to-[#F3ECE0] notebook-lines">
                        <SpreadRightContent
                          spreadIndex={baseRightIndex}
                          reels={reels}
                          craft={craft}
                          activeBeatTime={seekSignal?.time ?? null}
                          onSeekBeat={(time) =>
                            setSeekSignal({ time, nonce: Date.now() })
                          }
                          onSelectReel={onSelectReel}
                          onSelectService={onSelectService}
                          onNext={() => turnToSpread(spreadIndex + 1)}
                          onRestart={() => turnToSpread(0)}
                        />

                        {spreadIndex < totalSpreads - 1 && !flipAnim && (
                          <button
                            type="button"
                            onClick={() => turnToSpread(spreadIndex + 1)}
                            aria-label="Turn to next page"
                            title="Click corner to turn page"
                            className="hidden lg:block absolute bottom-0 right-0 w-14 h-14 overflow-hidden group cursor-pointer z-30"
                          >
                            <span
                              className="absolute bottom-0 right-0 w-full h-full transition-transform duration-300 group-hover:scale-125 origin-bottom-right"
                              style={{
                                background:
                                  "linear-gradient(135deg, transparent 50%, #DCD0B8 50%, #F7F1E6 74%, #C4B398 100%)",
                                boxShadow: "-4px -4px 12px rgba(27,23,22,0.18)",
                              }}
                            />
                          </button>
                        )}
                      </div>

                      {flipAnim && (
                        <>
                          <motion.div
                            key={`shadow-${flipAnim.key}`}
                            initial={{ opacity: 0.35 }}
                            animate={{ opacity: [0.18, 0.45, 0] }}
                            transition={{ duration: 0.74, ease: "easeInOut" }}
                            className="hidden lg:block pointer-events-none absolute inset-0 z-30 bg-black/25"
                          />

                          <motion.div
                            key={flipAnim.key}
                            initial={{ rotateY: 0 }}
                            animate={{
                              rotateY: flipAnim.dir === 1 ? -180 : 180,
                            }}
                            transition={{
                              duration: 0.75,
                              ease: [0.36, 0.08, 0.22, 1],
                            }}
                            style={{
                              transformStyle: "preserve-3d",
                              transformOrigin:
                                flipAnim.dir === 1
                                  ? "left center"
                                  : "right center",
                              left: flipAnim.dir === 1 ? "50%" : "0%",
                              width: "50%",
                            }}
                            className="hidden lg:block pointer-events-none absolute top-0 bottom-0 z-40"
                          >
                            <div
                              style={{ backfaceVisibility: "hidden" }}
                              className="absolute inset-0 p-8 lg:p-10 bg-gradient-to-l from-[#F7F1E6] via-[#FBF8F1] to-[#ECE2D0] border border-[#D4C7B2] shadow-2xl overflow-hidden notebook-lines"
                            >
                              {flipAnim.dir === 1 ? (
                                <SpreadRightContent
                                  spreadIndex={flipAnim.from}
                                  reels={reels}
                                  craft={craft}
                                  interactive={false}
                                />
                              ) : (
                                <SpreadLeftContent
                                  spreadIndex={flipAnim.from}
                                  reels={reels}
                                  craft={craft}
                                  rawView={false}
                                  interactive={false}
                                />
                              )}
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-black/5 pointer-events-none"
                              />
                            </div>

                            <div
                              style={{
                                backfaceVisibility: "hidden",
                                transform: "rotateY(180deg)",
                              }}
                              className="absolute inset-0 p-8 lg:p-10 bg-gradient-to-r from-[#F7F1E6] via-[#FBF8F1] to-[#ECE2D0] border border-[#D4C7B2] shadow-2xl overflow-hidden"
                            >
                              {flipAnim.dir === 1 ? (
                                <SpreadLeftContent
                                  spreadIndex={flipAnim.to}
                                  reels={reels}
                                  craft={craft}
                                  rawView={false}
                                  interactive={false}
                                />
                              ) : (
                                <SpreadRightContent
                                  spreadIndex={flipAnim.to}
                                  reels={reels}
                                  craft={craft}
                                  interactive={false}
                                />
                              )}
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-l from-black/10 via-transparent to-black/5 pointer-events-none"
                              />
                            </div>
                          </motion.div>
                        </>
                      )}

                      {flipAnim && (
                        <motion.div
                          key={`mob-${flipAnim.key}`}
                          initial={{
                            rotateY: 0,
                            opacity: 0.92,
                          }}
                          animate={{
                            rotateY: flipAnim.dir === 1 ? -110 : 110,
                            opacity: 0,
                          }}
                          transition={{ duration: 0.55, ease: "easeInOut" }}
                          style={{
                            transformOrigin:
                              flipAnim.dir === 1
                                ? "left center"
                                : "right center",
                          }}
                          className="lg:hidden pointer-events-none absolute inset-0 z-40 bg-gradient-to-r from-[#EFE6D6] via-[#FAF6EE] to-[#E5D9C4] border border-[#D4C7B2] shadow-2xl"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
