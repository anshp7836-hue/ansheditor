"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Play,
  Clapperboard,
  Scissors,
  Volume2,
  ChevronLeft,
  ChevronRight,
  Pause,
} from "lucide-react";
import { ReelItem } from "@/types/portfolio";
import InteractiveBubbles from "./InteractiveBubbles";

interface SkyHeroProps {
  reels: ReelItem[];
  onSelectReel: (reel: ReelItem) => void;
  onPlayShowreel: () => void;
  onFilterCategory: (category: string) => void;
}

const CYCLE_MS = 5000;

export default function SkyHero({
  reels,
  onSelectReel,
  onPlayShowreel,
  onFilterCategory,
}: SkyHeroProps) {
  const [heroIndex, setHeroIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [heroMuted, setHeroMuted] = useState(true);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLElement>(null);

  const count = reels.length;

  const advanceNext = useCallback(() => {
    if (count <= 1) return;
    setHeroIndex((prev) => (prev + 1) % count);
  }, [count]);

  const advancePrev = useCallback(() => {
    if (count <= 1) return;
    setHeroIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (isPaused || count <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % count);
    }, CYCLE_MS);
    return () => clearInterval(timer);
  }, [isPaused, count, heroIndex]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointer({ x: nx, y: ny });
  };

  const handleSkillClick = (category: string) => {
    onFilterCategory(category);
    const el = document.getElementById("reels");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const orderedStack = reels.map((_, offset) => {
    const idx = (heroIndex + offset) % count;
    return { reel: reels[idx], realIndex: idx, stackPos: offset };
  });

  return (
    <section
      id="top"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-[90vh] sm:min-h-screen overflow-hidden flex flex-col justify-between pt-24 pb-14 sm:pb-16 text-white"
      style={{
        background:
          "linear-gradient(180deg, #067CF0 0%, #1C98FA 38%, #63C2FF 72%, #DDF0FF 90%, #F4EFE6 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[560px] h-[320px] rounded-full bg-white/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 right-[-80px] w-[480px] h-[280px] rounded-full bg-pink-200/25 blur-3xl"
      />

      {/* Interactive Ocean-Buoyancy Bubbles along perimeter sky */}
      <InteractiveBubbles count={9} pointerOffset={pointer} className="z-10" />

      <div className="relative z-20 w-full max-w-[1800px] mx-auto px-4 sm:px-7 md:px-10 lg:px-14 xl:px-20 2xl:px-24 flex-1 flex flex-col justify-center pointer-events-none">
        {/* Top editorial bar (hidden on narrow mobile to avoid duplicate nav header) */}
        <div className="hidden sm:flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-white/95 mb-6 sm:mb-8 pointer-events-auto">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Image
              src="/images/ap-logo.png"
              alt="A&P monogram"
              width={28}
              height={28}
              priority
              unoptimized
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover ring-1 ring-white/60 shadow-sm shrink-0"
            />
            <span>Video Editor & Motion Designer</span>
            <span className="inline-block w-8 h-[1px] bg-white/50" />
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/85">
              Pop any floating bubble
            </span>
          </div>
          <span className="font-mono text-[11px] tracking-[0.22em] uppercase px-3 py-1 rounded-full bg-white/20 border border-white/30 backdrop-blur-sm">
            Edition · 2026
          </span>
        </div>

        {/* Wide Asymmetric 12-Column Hero Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 text-left pointer-events-auto">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-3 mb-4"
            >
              <span className="tape-strip bg-[#F8DCE6] text-[#8C1D35] px-4 py-1 text-base sm:text-lg font-script font-bold -rotate-2">
                Ansh · Video Editor
              </span>
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-white/90">
                Edited Frame by Frame
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06 }}
              className="font-serif font-medium tracking-[-0.03em] leading-[0.92] text-[48px] sm:text-[78px] lg:text-[98px] xl:text-[124px] 2xl:text-[144px] text-white drop-shadow-[0_10px_28px_rgba(6,82,168,0.28)]"
            >
              Cuts That <span className="italic text-[#FFF2B2]">Hold</span>
              <br />
              Attention
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14 }}
              className="mt-4 text-base sm:text-lg xl:text-xl text-white/95 max-w-2xl leading-relaxed font-normal"
            >
              Vertical reels, podcast clips, and property showcases cut with breath-timed pacing, custom motion plates, and balanced voice mixing.
            </motion.p>

            {/* Interactive Skill Filter Pills */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="mt-6 flex flex-wrap items-center justify-start gap-2.5"
            >
              <button
                type="button"
                onClick={() => handleSkillClick("Podcast & Creator")}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/18 hover:bg-white hover:text-[#086DD2] px-4 py-1.5 text-xs sm:text-sm font-medium backdrop-blur-sm transition-all"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Retention Cuts</span>
              </button>
              <button
                type="button"
                onClick={() => handleSkillClick("Motion Edits")}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/18 hover:bg-white hover:text-[#086DD2] px-4 py-1.5 text-xs sm:text-sm font-medium backdrop-blur-sm transition-all"
              >
                <Clapperboard className="w-3.5 h-3.5" />
                <span>Motion Graphics</span>
              </button>
              <button
                type="button"
                onClick={() => handleSkillClick("Real Estate")}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/18 hover:bg-white hover:text-[#086DD2] px-4 py-1.5 text-xs sm:text-sm font-medium backdrop-blur-sm transition-all"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Sound & Color</span>
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.26 }}
              className="mt-7 flex flex-wrap items-center justify-start gap-3"
            >
              <a
                href="#reels"
                className="group inline-flex items-center gap-2 rounded-full border border-white/75 bg-white/20 hover:bg-white/30 pl-5 pr-2 py-1.5 backdrop-blur-md transition-all"
              >
                <span className="text-sm sm:text-base font-medium text-white">
                  Selected Works
                </span>
                <span className="w-8 h-8 rounded-full bg-white text-[#086DD2] flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </a>

              <button
                type="button"
                onClick={onPlayShowreel}
                className="inline-flex items-center gap-2 rounded-full bg-[#8C1D35] hover:bg-[#651225] text-white px-5 py-2.5 text-sm font-semibold shadow-lg transition-all active:scale-[0.98]"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Play Showreel (1:52)</span>
              </button>

              <a
                href="#book"
                className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/15 hover:bg-white/25 text-white px-4 py-2.5 text-sm font-medium backdrop-blur-sm transition-all"
              >
                <span>Open Story Book</span>
              </a>
            </motion.div>

            {/* Verified Outcomes Strip */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.32 }}
              className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-4 max-w-xl"
            >
              <div className="rounded-2xl bg-[#044A94]/50 backdrop-blur-md border border-white/25 px-3.5 py-2.5">
                <div className="font-serif text-xl sm:text-2xl font-semibold text-[#FFF2B2] leading-none">
                  46,446+
                </div>
                <div className="text-[11px] font-mono text-white/90 mt-1">
                  Listing Views Cut
                </div>
              </div>
              <div className="rounded-2xl bg-[#044A94]/50 backdrop-blur-md border border-white/25 px-3.5 py-2.5">
                <div className="font-serif text-xl sm:text-2xl font-semibold text-[#FFF2B2] leading-none">
                  +340%
                </div>
                <div className="text-[11px] font-mono text-white/90 mt-1">
                  Growth Story Cuts
                </div>
              </div>
              <div className="rounded-2xl bg-[#044A94]/50 backdrop-blur-md border border-white/25 px-3.5 py-2.5">
                <div className="font-serif text-xl sm:text-2xl font-semibold text-[#FFF2B2] leading-none">
                  48–72h
                </div>
                <div className="text-[11px] font-mono text-white/90 mt-1">
                  1080×1920 Master
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right 3D Auto-Shuffling Polaroid Video Stack (Cycles Every 5s) */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end pointer-events-auto">
            <div
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              style={{ perspective: "1400px" }}
              className="relative w-full max-w-[295px] sm:max-w-[335px] lg:max-w-[355px] xl:max-w-[400px] 2xl:max-w-[430px] h-[495px] sm:h-[545px] xl:h-[600px]"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-1 top-3 bottom-3 rounded-3xl bg-[#E6B975] rotate-[-5deg] shadow-folder border border-[#CE9B52]"
              />

              <AnimatePresence initial={false} mode="popLayout">
                {orderedStack
                  .slice()
                  .reverse()
                  .map(({ reel, stackPos }) => {
                    const isFront = stackPos === 0;
                    const offsetX = stackPos * 10;
                    const offsetY = stackPos * 8;
                    const rotDeg = isFront ? 1 : stackPos % 2 === 1 ? -3.5 : 4;
                    const scale = 1 - stackPos * 0.045;

                    return (
                      <motion.div
                        key={reel.id}
                        style={{
                          zIndex: count - stackPos,
                          transformStyle: "preserve-3d",
                        }}
                        initial={
                          isFront
                            ? {
                                x: 0,
                                y: 24,
                                scale: 0.94,
                                rotate: -3,
                                opacity: 0.9,
                              }
                            : {
                                x: offsetX,
                                y: offsetY,
                                scale,
                                rotate: rotDeg,
                                opacity: 0.88,
                              }
                        }
                        animate={{
                          x: isFront ? 0 : offsetX,
                          y: isFront ? 0 : offsetY,
                          scale,
                          rotate: rotDeg,
                          opacity: isFront
                            ? 1
                            : Math.max(0.55, 0.94 - stackPos * 0.14),
                        }}
                        exit={{
                          x: 170,
                          y: -18,
                          rotate: 14,
                          scale: 0.88,
                          opacity: 0,
                          transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 220,
                          damping: 22,
                        }}
                        whileHover={
                          isFront ? { rotate: 0, y: -6, scale: 1.015 } : undefined
                        }
                        onClick={() => {
                          if (isFront) {
                            onSelectReel(reel);
                          } else {
                            advanceNext();
                          }
                        }}
                        className="absolute inset-0 cursor-pointer"
                      >
                        {isFront && (
                          <div
                            aria-hidden="true"
                            className="wax-seal absolute -top-3 -right-3 z-30 w-12 h-12 rounded-full flex items-center justify-center text-white font-serif italic text-xs font-bold rotate-12 select-none"
                          >
                            {reel.duration}
                          </div>
                        )}

                        {isFront && (
                          <div
                            aria-hidden="true"
                            className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 w-10 h-5 rounded-t-md bg-gradient-to-b from-zinc-200 to-zinc-400 border border-zinc-500/40 shadow-md flex items-center justify-center"
                          >
                            <div className="w-5 h-1.5 rounded-full bg-zinc-600/30" />
                          </div>
                        )}

                        <div
                          className={`h-full rounded-2xl p-3 pb-4 border shadow-polaroid flex flex-col justify-between ${
                            isFront
                              ? "bg-[#FBF8F2] border-[#E4DDD0]"
                              : "bg-[#F6EFE3] border-[#D8CBB8]"
                          }`}
                        >
                          <div className="relative flex-1 rounded-xl overflow-hidden bg-[#1B1716]">
                            {isFront ? (
                              <video
                                key={reel.videoSrc}
                                src={reel.videoSrc}
                                poster={reel.posterSrc}
                                autoPlay
                                loop
                                muted={heroMuted}
                                playsInline
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Image
                                src={reel.posterSrc}
                                alt={reel.shortTitle}
                                fill
                                sizes="340px"
                                className="object-cover opacity-85"
                              />
                            )}

                            {isFront && (
                              <div className="absolute top-3 left-3 right-12 flex items-center justify-between gap-2">
                                <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-white border border-white/15">
                                  {reel.tag}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setHeroMuted((m) => !m);
                                  }}
                                  aria-label={heroMuted ? "Unmute preview audio" : "Mute preview audio"}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 hover:bg-[#8C1D35] backdrop-blur-md text-[10px] font-mono text-white border border-white/25 transition-colors"
                                >
                                  <Volume2 className="w-3 h-3" />
                                  <span>{heroMuted ? "Audio Off" : "Audio On"}</span>
                                </button>
                              </div>
                            )}

                            {isFront && (
                              <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white/95 text-[#8C1D35] flex items-center justify-center shadow-lg">
                                <Play className="w-4 h-4 fill-current ml-0.5" />
                              </span>
                            )}
                          </div>

                          <div className="pt-3 px-1">
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="font-script text-xl leading-none text-[#1B1716] font-bold">
                                  {reel.shortTitle}
                                </p>
                                <p className="text-[11px] font-mono text-[#5E554F] mt-1">
                                  Click to inspect raw vs. final
                                </p>
                              </div>

                              <div
                                className="flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={advancePrev}
                                  aria-label="Previous video card"
                                  className="w-6 h-6 rounded-full bg-[#EFE7DA] hover:bg-[#8C1D35] text-[#1B1716] hover:text-white flex items-center justify-center transition-colors"
                                >
                                  <ChevronLeft className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setIsPaused((p) => !p)}
                                  aria-label={
                                    isPaused ? "Resume 5s rotation" : "Pause 5s rotation"
                                  }
                                  className="w-6 h-6 rounded-full bg-[#EFE7DA] hover:bg-[#8C1D35] text-[#1B1716] hover:text-white flex items-center justify-center transition-colors"
                                >
                                  {isPaused ? (
                                    <Play className="w-3 h-3" />
                                  ) : (
                                    <Pause className="w-3 h-3" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={advanceNext}
                                  aria-label="Next video card"
                                  className="w-6 h-6 rounded-full bg-[#EFE7DA] hover:bg-[#8C1D35] text-[#1B1716] hover:text-white flex items-center justify-center transition-colors"
                                >
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {isFront && (
                              <div className="mt-2.5 h-1 w-full rounded-full bg-[#E5DDD0] overflow-hidden">
                                {!isPaused ? (
                                  <motion.div
                                    key={`${heroIndex}-progress`}
                                    initial={{ width: "0%" }}
                                    animate={{ width: "100%" }}
                                    transition={{
                                      duration: CYCLE_MS / 1000,
                                      ease: "linear",
                                    }}
                                    className="h-full bg-[#8C1D35] rounded-full"
                                  />
                                ) : (
                                  <div className="h-full w-1/3 bg-[#8C1D35]/60 rounded-full" />
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
              </AnimatePresence>
            </div>

            {/* Readable Deck Pill Indicator over Cream Fade */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1B1716]/75 backdrop-blur-md px-3.5 py-1.5 border border-white/25 shadow-sm">
              {reels.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setHeroIndex(i)}
                  aria-label={`Show ${r.shortTitle} card`}
                  className={`h-2 rounded-full transition-all ${
                    i === heroIndex
                      ? "w-6 bg-white"
                      : "w-2 bg-white/45 hover:bg-white/80"
                  }`}
                />
              ))}
              <span className="ml-1.5 text-[11px] font-mono text-white">
                5s auto-shuffle
              </span>
            </div>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-16 bg-gradient-to-b from-transparent to-[#F4EFE6]"
      />
    </section>
  );
}
