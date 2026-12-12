"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  Clapperboard,
  ArrowUpRight,
  MoveHorizontal,
} from "lucide-react";
import { ReelItem } from "@/types/portfolio";

interface ReelModalProps {
  reel: ReelItem;
  reels: ReelItem[];
  initialMode?: "final" | "raw" | "split";
  initialShowreel?: boolean;
  onClose: () => void;
  onSelectReel: (reel: ReelItem) => void;
  onBookSimilar: (reel: ReelItem) => void;
}

type ViewMode = "final" | "raw" | "split";

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function ReelModal({
  reel,
  reels,
  initialMode = "final",
  initialShowreel = false,
  onClose,
  onSelectReel,
  onBookSimilar,
}: ReelModalProps) {
  const finalVideoRef = useRef<HTMLVideoElement>(null);
  const rawVideoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingSplitRef = useRef(false);

  const [viewMode, setViewMode] = useState<ViewMode>(initialMode);
  const [autoAdvance, setAutoAdvance] = useState(initialShowreel);
  const [splitPct, setSplitPct] = useState(50);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(reel.durationSec);

  const currentIdx = reels.findIndex((r) => r.id === reel.id);

  const switchMode = useCallback((nextMode: ViewMode) => {
    const activeVid =
      viewMode === "raw" ? rawVideoRef.current : finalVideoRef.current;
    const targetTime = activeVid?.currentTime || 0;
    setViewMode(nextMode);
    requestAnimationFrame(() => {
      if (finalVideoRef.current && Math.abs(finalVideoRef.current.currentTime - targetTime) > 0.25) {
        finalVideoRef.current.currentTime = targetTime;
      }
      if (rawVideoRef.current && Math.abs(rawVideoRef.current.currentTime - targetTime) > 0.25) {
        rawVideoRef.current.currentTime = targetTime;
      }
      if (isPlaying) {
        finalVideoRef.current?.play().catch(() => {});
        rawVideoRef.current?.play().catch(() => {});
      }
    });
  }, [viewMode, isPlaying]);

  const handleNext = useCallback(() => {
    if (reels.length <= 1) return;
    const next = reels[(currentIdx + 1) % reels.length];
    setViewMode("final");
    setCurrentTime(0);
    onSelectReel(next);
  }, [currentIdx, reels, onSelectReel]);

  const handlePrev = useCallback(() => {
    if (reels.length <= 1) return;
    const prev = reels[(currentIdx - 1 + reels.length) % reels.length];
    setViewMode("final");
    setCurrentTime(0);
    onSelectReel(prev);
  }, [currentIdx, reels, onSelectReel]);

  const togglePlay = useCallback(() => {
    const f = finalVideoRef.current;
    const r = rawVideoRef.current;
    if (!f) return;
    if (f.paused) {
      f.play().catch(() => {});
      r?.play().catch(() => {});
      setIsPlaying(true);
    } else {
      f.pause();
      r?.pause();
      setIsPlaying(false);
    }
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      }
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key.toLowerCase() === "r") {
        switchMode(viewMode === "raw" ? "final" : "raw");
      }
      if (e.key.toLowerCase() === "s") {
        switchMode(viewMode === "split" ? "final" : "split");
      }
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose, togglePlay, handleNext, handlePrev, switchMode, viewMode]);

  const jumpToBeat = (time: number) => {
    if (finalVideoRef.current) finalVideoRef.current.currentTime = time;
    if (rawVideoRef.current) rawVideoRef.current.currentTime = time;
    setCurrentTime(time);
    if (!isPlaying) {
      finalVideoRef.current?.play().catch(() => {});
      rawVideoRef.current?.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const updateSplitFromClientX = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(8, Math.min(92, pct)));
  };

  const activeBeatIndex = reel.beats.reduce((acc, beat, idx) => {
    return currentTime >= beat.time ? idx : acc;
  }, 0);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-[#13100E]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.97 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl bg-[#FBF8F2] text-[#1B1716] rounded-3xl shadow-2xl border border-[#DDD3C3] overflow-hidden grid grid-cols-1 lg:grid-cols-12 max-h-[92vh]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-[#1B1716]/10 hover:bg-[#8C1D35] text-[#1B1716] hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left 9:16 Video Stage with Playlist, Final / Raw / Live Split Wipe */}
          <div className="lg:col-span-6 bg-[#141110] p-4 sm:p-6 flex flex-col items-center justify-center relative">
            {/* Showreel Playlist Tabs & Auto-Next Toggle */}
            <div className="mb-2.5 flex flex-wrap items-center justify-between w-full max-w-[335px] gap-1.5">
              <div className="flex items-center gap-1 overflow-x-auto">
                {reels.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCurrentTime(0);
                      onSelectReel(item);
                    }}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono transition-colors ${
                      item.id === reel.id
                        ? "bg-[#E6B975] text-[#1B1716] font-bold"
                        : "bg-white/10 text-white/70 hover:text-white"
                    }`}
                  >
                    0{i + 1}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAutoAdvance((a) => !a)}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono border transition-colors ${
                  autoAdvance
                    ? "bg-[#0C8AF8] text-white border-[#0C8AF8]"
                    : "bg-white/5 text-white/75 border-white/15 hover:text-white"
                }`}
              >
                Showreel: {autoAdvance ? "ON" : "OFF"}
              </button>
            </div>

            <div className="mb-3 flex flex-wrap items-center justify-between w-full max-w-[335px] gap-2">
              <div className="inline-flex items-center p-1 rounded-full bg-white/10 border border-white/15">
                <button
                  type="button"
                  onClick={() => switchMode("final")}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    viewMode === "final"
                      ? "bg-[#8C1D35] text-white shadow"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  Final Edit
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("split")}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    viewMode === "split"
                      ? "bg-[#0C8AF8] text-white shadow"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  <MoveHorizontal className="w-3 h-3" />
                  <span>Split Wipe</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("raw")}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    viewMode === "raw"
                      ? "bg-white text-[#1B1716] shadow"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  <GitCompare className="w-3 h-3" />
                  <span>Raw Clip</span>
                </button>
              </div>
            </div>

            {/* Dual-Synced Video Frame */}
            <div
              ref={stageRef}
              onPointerDown={(e) => {
                if (viewMode !== "split") return;
                draggingSplitRef.current = true;
                updateSplitFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (viewMode === "split" && draggingSplitRef.current) {
                  updateSplitFromClientX(e.clientX);
                }
              }}
              onPointerUp={() => {
                draggingSplitRef.current = false;
              }}
              onPointerLeave={() => {
                draggingSplitRef.current = false;
              }}
              className={`relative w-full max-w-[335px] aspect-[9/16] rounded-2xl overflow-hidden bg-black shadow-2xl border border-white/10 select-none ${
                viewMode === "split" ? "cursor-ew-resize" : "cursor-pointer"
              }`}
            >
              {/* Raw Clip Base Layer (Visible in Raw and right half of Split Wipe) */}
              <video
                ref={rawVideoRef}
                key={`${reel.id}-raw`}
                src={reel.rawSrc}
                poster={reel.posterSrc}
                autoPlay
                loop
                muted={viewMode !== "raw" || isMuted}
                playsInline
                onClick={() => {
                  if (viewMode !== "split") togglePlay();
                }}
                className={`absolute inset-0 w-full h-full object-cover ${
                  viewMode === "final" ? "opacity-0 pointer-events-none" : "opacity-100"
                }`}
              />

              {/* Final Master Layer (Full in Final, clipped to left side in Split Wipe) */}
              <video
                ref={finalVideoRef}
                key={`${reel.id}-final`}
                src={reel.videoSrc}
                poster={reel.posterSrc}
                autoPlay
                loop={!(autoAdvance && viewMode === "final")}
                muted={viewMode === "raw" || isMuted}
                playsInline
                onEnded={() => {
                  if (autoAdvance && viewMode === "final") {
                    handleNext();
                  }
                }}
                onLoadedMetadata={() => {
                  const f = finalVideoRef.current;
                  if (f && Number.isFinite(f.duration) && f.duration > 0) {
                    setDuration(f.duration);
                  }
                }}
                onTimeUpdate={() => {
                  const f = finalVideoRef.current;
                  if (!f) return;
                  setCurrentTime(f.currentTime);
                  // Keep raw clip locked in sync during Split Wipe
                  if (
                    viewMode === "split" &&
                    rawVideoRef.current &&
                    Math.abs(rawVideoRef.current.currentTime - f.currentTime) > 0.18
                  ) {
                    rawVideoRef.current.currentTime = f.currentTime;
                  }
                }}
                onClick={() => {
                  if (viewMode !== "split") togglePlay();
                }}
                style={{
                  clipPath:
                    viewMode === "split"
                      ? `inset(0 ${100 - splitPct}% 0 0)`
                      : undefined,
                }}
                className={`absolute inset-0 w-full h-full object-cover ${
                  viewMode === "raw" ? "opacity-0 pointer-events-none" : "opacity-100"
                }`}
              />

              {/* Top Overlay Tags */}
              {viewMode === "split" ? (
                <>
                  <span className="absolute top-3 left-3 pointer-events-none px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase bg-[#8C1D35]/90 text-white border border-white/20">
                    Final
                  </span>
                  <span className="absolute top-3 right-3 pointer-events-none px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase bg-black/75 text-amber-200 border border-amber-300/30">
                    Raw
                  </span>

                  {/* Draggable Split Wipe Handle */}
                  <div
                    style={{ left: `${splitPct}%` }}
                    className="pointer-events-none absolute inset-y-0 -translate-x-1/2 w-[2px] bg-white shadow-[0_0_12px_rgba(0,0,0,0.65)] z-20"
                  >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white text-[#8C1D35] shadow-xl border border-[#DDD3C3] flex items-center justify-center">
                      <MoveHorizontal className="w-4 h-4" />
                    </div>
                  </div>
                </>
              ) : (
                <div className="absolute top-3 left-3 pointer-events-none">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider backdrop-blur-md border ${
                      viewMode === "raw"
                        ? "bg-black/70 text-amber-200 border-amber-300/30"
                        : "bg-[#8C1D35]/85 text-white border-white/20"
                    }`}
                  >
                    {viewMode === "raw" ? "Raw Uncut Camera" : "Final Edited Master"}
                  </span>
                </div>
              )}

              {!isPlaying && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Resume video"
                  className="absolute inset-0 flex items-center justify-center bg-black/30 z-10"
                >
                  <span className="w-14 h-14 rounded-full bg-white text-[#8C1D35] flex items-center justify-center shadow-xl">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </span>
                </button>
              )}
            </div>

            {/* Scrubber & Transport */}
            <div className="mt-3 w-full max-w-[335px] text-white">
              <input
                type="range"
                min={0}
                max={duration || reel.durationSec}
                step={0.05}
                value={currentTime}
                onChange={(e) => jumpToBeat(parseFloat(e.target.value))}
                aria-label="Seek video timeline"
                className="w-full accent-[#E6B975] cursor-pointer h-1.5"
              />
              <div className="flex items-center justify-between text-xs mt-1.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                    aria-label={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted ? (
                      <VolumeX className="w-3.5 h-3.5 text-rose-300" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <span className="font-mono text-[11px] text-white/80">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                    aria-label="Previous reel"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                    aria-label="Next reel"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Breakdown & Beat Scrubber */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[88vh]">
            <div>
              <div className="flex flex-wrap items-center gap-2 pr-10">
                <span className="tape-strip bg-[#F8DCE6] text-[#8C1D35] px-3 py-0.5 text-xs font-mono font-semibold uppercase tracking-wider">
                  {reel.tag}
                </span>
                <span className="text-xs font-mono text-[#5E554F]">
                  {reel.resolution} · {reel.fps}
                </span>
              </div>

              <h3 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-[#1B1716] leading-tight">
                {reel.title}
              </h3>

              <p className="mt-3 text-sm text-[#4A433E] leading-relaxed">
                {reel.summary}
              </p>

              <div className="mt-6">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8C1D35] font-semibold">
                    Jump to Edit Beat
                  </span>
                  <span className="text-[11px] text-[#5E554F]">
                    Click any beat to scrub
                  </span>
                </div>

                <div className="space-y-2">
                  {reel.beats.map((beat, idx) => {
                    const active = idx === activeBeatIndex;
                    return (
                      <button
                        key={beat.label}
                        type="button"
                        onClick={() => jumpToBeat(beat.time)}
                        className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-all flex items-start justify-between gap-3 ${
                          active
                            ? "bg-[#1B1716] text-white border-[#1B1716] shadow-sm"
                            : "bg-[#F3EDE2] text-[#1B1716] border-[#E1D7C7] hover:border-[#8C1D35]"
                        }`}
                      >
                        <div>
                          <div className="font-mono text-xs font-semibold">
                            {beat.label}
                          </div>
                          <div
                            className={`text-xs mt-0.5 ${
                              active ? "text-white/80" : "text-[#5E554F]"
                            }`}
                          >
                            {beat.note}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full shrink-0 mt-0.5 ${
                            active
                              ? "bg-[#8C1D35] text-white"
                              : "bg-white/75 text-[#5E554F]"
                          }`}
                        >
                          {active ? "Playing" : "Jump"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#E4DBCC]">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E554F] font-semibold block mb-2.5">
                  Edit Breakdown
                </span>
                <ul className="space-y-2">
                  {reel.craftHighlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#2E2825]"
                    >
                      <Clapperboard className="w-3.5 h-3.5 text-[#8C1D35] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-[#E4DBCC] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => switchMode(viewMode === "split" ? "final" : "split")}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#0C8AF8] hover:text-[#8C1D35] underline underline-offset-4"
              >
                <MoveHorizontal className="w-3.5 h-3.5" />
                <span>{viewMode === "split" ? "Exit Split Wipe" : "Drag Raw vs. Final Split"}</span>
              </button>

              <button
                type="button"
                onClick={() => onBookSimilar(reel)}
                className="inline-flex items-center gap-2 rounded-full bg-[#8C1D35] hover:bg-[#651225] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-sm transition-colors"
              >
                <span>Request This Editing Style</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
