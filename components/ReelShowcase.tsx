"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Play,
  Layers,
  LayoutGrid,
  Scissors,
  ArrowUpRight,
  GitCompare,
  MoveHorizontal,
  Film,
} from "lucide-react";
import { ReelItem } from "@/types/portfolio";

interface ReelShowcaseProps {
  reels: ReelItem[];
  activeCategory: string;
  isModalOpen: boolean;
  instagramUrl: string;
  instagramHandle: string;
  onCategoryChange: (cat: string) => void;
  onSelectReel: (reel: ReelItem, startMode?: "final" | "raw" | "split") => void;
  onPlayShowreel: () => void;
  onBookSimilar: (reel: ReelItem) => void;
}

const CATEGORIES = [
  "All Works",
  "Podcast & Creator",
  "Real Estate",
  "Motion Edits",
];

const TAPE_COLORS: Record<ReelItem["tapeTone"], string> = {
  amber: "bg-[#E8C57B] text-[#3A280A]",
  olive: "bg-[#C7BF7A] text-[#282B11]",
  sky: "bg-[#B7E1FA] text-[#093A5B]",
  blush: "bg-[#F5C9D7] text-[#651225]",
};

function ReelCard({
  reel,
  index,
  total,
  viewMode,
  isFocused,
  isModalOpen,
  onFocus,
  onOpenModal,
}: {
  reel: ReelItem;
  index: number;
  total: number;
  viewMode: "fan" | "pinboard";
  isFocused: boolean;
  isModalOpen: boolean;
  onFocus: () => void;
  onOpenModal: (startRaw: boolean) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [previewRaw, setPreviewRaw] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (inView && !isModalOpen) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [inView, isModalOpen, previewRaw]);

  const centerOffset = index - (total - 1) / 2;
  const fanRotate =
    viewMode === "fan" ? centerOffset * 4.2 : index % 2 === 0 ? -1.5 : 1.5;
  const fanTranslateY =
    viewMode === "fan" ? Math.abs(centerOffset) * 12 : 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - ny) * 14,
      ry: (nx - 0.5) * 16,
      gx: Math.round(nx * 100),
      gy: Math.round(ny * 100),
    });
  };

  return (
    <motion.div
      ref={cardRef}
      layout
      initial={{ opacity: 1, y: 0 }}
      animate={{
        rotate: hovered ? 0 : fanRotate,
        y: hovered ? -8 : fanTranslateY,
        scale: hovered ? 1.03 : 1,
        rotateX: hovered ? tilt.rx : 0,
        rotateY: hovered ? tilt.ry : 0,
      }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      style={{ transformPerspective: 1200, transformStyle: "preserve-3d" }}
      onMouseEnter={() => {
        setHovered(true);
        onFocus();
        videoRef.current?.play().catch(() => {});
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
      }}
      onClick={() => onOpenModal(previewRaw)}
      className={`relative flex flex-col cursor-pointer group ${
        viewMode === "pinboard"
          ? "bg-[#FBF8F2] p-2.5 pb-3.5 rounded-2xl shadow-polaroid border border-[#E2D9C8]"
          : "bg-white/35 backdrop-blur-md p-2.5 pb-3.5 rounded-[24px] border border-white/70 shadow-glass"
      } ${isFocused ? "ring-2 ring-[#8C1D35]/40" : ""}`}
    >
      {viewMode === "pinboard" && (
        <div
          aria-hidden="true"
          className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none"
        >
          <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#D92D4C] to-[#7B1228] border-2 border-white shadow-md" />
        </div>
      )}

      {/* Top Tape Label & Raw/Final Switch */}
      <div className="flex items-center justify-between gap-1.5 mb-2 px-1">
        <span
          className={`tape-strip px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider whitespace-nowrap ${
            TAPE_COLORS[reel.tapeTone]
          }`}
        >
          {reel.tag}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPreviewRaw((prev) => !prev);
          }}
          title="Toggle between Raw Camera Clip and Final Edit"
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-semibold border transition-colors whitespace-nowrap ${
            previewRaw
              ? "bg-[#1B1716] text-white border-[#1B1716]"
              : "bg-white/90 text-[#1B1716] border-[#D7CEC0] hover:border-[#8C1D35]"
          }`}
        >
          <GitCompare className="w-3 h-3" />
          <span>{previewRaw ? "RAW" : "FINAL"}</span>
        </button>
      </div>

      {/* 9:16 Video Frame */}
      <div className="relative aspect-[9/14.5] w-full rounded-[16px] overflow-hidden bg-[#161311]">
        <video
          ref={videoRef}
          key={`${reel.id}-${previewRaw ? "raw" : "final"}`}
          src={previewRaw ? reel.rawSrc : reel.videoSrc}
          poster={reel.posterSrc}
          loop
          muted
          playsInline
          preload="metadata"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15 pointer-events-none" />

        <div
          style={{ transform: "translateZ(20px)" }}
          className="absolute top-3 right-3 z-10"
        >
          <span className="wax-seal w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-mono text-white font-semibold">
            {reel.duration}
          </span>
        </div>

        {/* Specular 3D glare overlay */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle 180px at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 75%)`,
            opacity: hovered ? 1 : 0,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-10"
        />

        <div className="absolute bottom-3 inset-x-3 flex items-end justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/65 backdrop-blur-sm text-[10px] font-mono text-white/95 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {previewRaw ? "Uncut Source" : reel.outcomeTag || `${reel.resolution}`}
            </span>
            <h3 className="text-white font-semibold text-sm sm:text-base leading-tight">
              {reel.shortTitle}
            </h3>
          </div>

          <span className="w-9 h-9 rounded-full bg-white text-[#8C1D35] flex items-center justify-center shadow-lg shrink-0 group-hover:scale-110 transition-transform">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </span>
        </div>
      </div>

      <div className="pt-2.5 px-1 flex items-center justify-between gap-2">
        <span className="font-script text-base sm:text-lg text-[#1B1716] leading-none font-semibold whitespace-nowrap">
          {reel.category}
        </span>
        <span className="text-[11px] font-mono text-[#5E554F] group-hover:text-[#8C1D35] transition-colors whitespace-nowrap">
          Inspect Cuts →
        </span>
      </div>
    </motion.div>
  );
}

export default function ReelShowcase({
  reels,
  activeCategory,
  isModalOpen,
  instagramUrl,
  instagramHandle,
  onCategoryChange,
  onSelectReel,
  onPlayShowreel,
  onBookSimilar,
}: ReelShowcaseProps) {
  const [viewMode, setViewMode] = useState<"fan" | "pinboard">("fan");
  const [focusedId, setFocusedId] = useState<string>(reels[0]?.id || "");

  const filteredReels =
    activeCategory === "All Works"
      ? reels
      : reels.filter((r) => r.category === activeCategory);

  const focusedReel =
    filteredReels.find((r) => r.id === focusedId) ||
    filteredReels[0] ||
    reels[0];

  return (
    <section
      id="reels"
      className="relative py-14 sm:py-20 scroll-mt-24 sm:scroll-mt-28 overflow-hidden paper-texture border-t border-[#E4DBCC]"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-14 h-[520px] transition-opacity duration-500 ${
          viewMode === "fan" ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(ellipse 85% 60% at 50% 45%, rgba(12, 138, 248, 0.18) 0%, rgba(118, 197, 255, 0.08) 55%, transparent 82%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1800px] mx-auto px-4 sm:px-7 md:px-10 lg:px-14 xl:px-20 2xl:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-end gap-5 mb-6">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-3 mb-2">
              <span className="tape-strip bg-[#E6B975] text-[#2F210B] px-3 py-0.5 text-xs font-mono font-semibold uppercase tracking-[0.14em]">
                Selected Works
              </span>
              <span className="font-script text-2xl text-[#8C1D35] font-bold">
                Raw to Final Master
              </span>
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-[#1B1716]">
              Featured <span className="italic text-[#8C1D35]">Video Edits</span>
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#5E554F] max-w-2xl">
              Live muted cut previews play in view. Toggle{" "}
              <strong className="text-[#1B1716] font-semibold">RAW / FINAL</strong> on any card or launch the 1:52 continuous showreel.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap items-center justify-start lg:justify-end gap-2.5">
            <button
              type="button"
              onClick={onPlayShowreel}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#8C1D35] hover:bg-[#651225] text-white px-4 py-1.5 text-xs font-semibold transition-colors shadow-sm"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Play Showreel (1:52)</span>
            </button>

            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#F8DCE6] border border-[#D4C8B6] hover:border-[#8C1D35] px-4 py-1.5 text-xs font-semibold text-[#1B1716] hover:text-[#8C1D35] transition-colors shadow-sm"
            >
              <span>More Edits on {instagramHandle}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EAE2D4] border border-[#D4C8B6]">
              <button
                type="button"
                onClick={() => setViewMode("fan")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  viewMode === "fan"
                    ? "bg-[#0C8AF8] text-white shadow-sm"
                    : "text-[#5E554F] hover:text-[#1B1716]"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Sky Fan</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("pinboard")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  viewMode === "pinboard"
                    ? "bg-[#8C1D35] text-white shadow-sm"
                    : "text-[#5E554F] hover:text-[#1B1716]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Pinboard</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-7">
          {CATEGORIES.map((category) => {
            const count =
              category === "All Works"
                ? reels.length
                : reels.filter((r) => r.category === category).length;
            const active = activeCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium border transition-all ${
                  active
                    ? "bg-[#1B1716] text-white border-[#1B1716] shadow-md"
                    : "bg-[#FBF8F2] text-[#463F3B] border-[#D8CFC0] hover:border-[#8C1D35] hover:text-[#8C1D35]"
                }`}
              >
                <span>{category}</span>
                <span
                  className={`text-[11px] font-mono px-1.5 rounded-full ${
                    active ? "bg-white/20 text-white" : "bg-[#EDE5D8] text-[#5E554F]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 4-Column Fanned / Pinboard Grid */}
        <div
          className={`grid gap-5 sm:gap-6 items-start ${
            filteredReels.length === 1
              ? "grid-cols-1 max-w-xs"
              : filteredReels.length === 2
              ? "grid-cols-1 sm:grid-cols-2 max-w-2xl"
              : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          } ${viewMode === "fan" ? "py-3 sm:py-6" : "py-2"}`}
        >
          {filteredReels.map((reel, idx) => (
            <ReelCard
              key={reel.id}
              reel={reel}
              index={idx}
              total={filteredReels.length}
              viewMode={viewMode}
              isFocused={focusedReel?.id === reel.id}
              isModalOpen={isModalOpen}
              onFocus={() => setFocusedId(reel.id)}
              onOpenModal={(startRaw) =>
                onSelectReel(reel, startRaw ? "raw" : "final")
              }
            />
          ))}
        </div>

        {/* Active Reel Breakdown Strip */}
        {focusedReel && (
          <motion.div
            key={focusedReel.id}
            initial={{ opacity: 0.9, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-8 rounded-3xl bg-[#FBF8F2] border border-[#DDD3C3] shadow-folder p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8C1D35] font-semibold">
                  Selected Edit · {focusedReel.tag}
                </span>
                <span className="text-xs font-mono text-[#5E554F]">
                  {focusedReel.duration} · {focusedReel.resolution}
                </span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#1B1716]">
                {focusedReel.title}
              </h3>
              <p className="mt-1.5 text-sm text-[#4A433E] leading-relaxed">
                {focusedReel.summary}
              </p>

              <ul className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {focusedReel.craftHighlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 rounded-xl bg-[#F2ECE1] px-3 py-2 text-xs text-[#2E2825] border border-[#E3D9C9]"
                  >
                    <Scissors className="w-3.5 h-3.5 text-[#8C1D35] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-2.5 lg:items-end justify-end">
              <button
                type="button"
                onClick={() => onSelectReel(focusedReel, "final")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1B1716] hover:bg-[#8C1D35] text-white px-5 py-3 text-sm font-semibold transition-colors shadow-sm w-full sm:w-auto lg:w-full"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Open Interactive Player</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectReel(focusedReel, "split")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0C8AF8] hover:bg-[#086DD2] text-white px-5 py-2.5 text-sm font-semibold transition-colors shadow-sm w-full sm:w-auto lg:w-full"
              >
                <MoveHorizontal className="w-4 h-4" />
                <span>Drag Raw vs. Final Split</span>
              </button>

              <button
                type="button"
                onClick={() => onBookSimilar(focusedReel)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#F8DCE6] text-[#1B1716] hover:text-[#8C1D35] border border-[#D4C8B6] px-5 py-2.5 text-sm font-medium transition-colors w-full sm:w-auto lg:w-full"
              >
                <span>Request This Editing Style</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
