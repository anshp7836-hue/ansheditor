"use client";

import { useState } from "react";
import Image from "next/image";
import Tilt3DCard from "./Tilt3DCard";
import { ArrowUpRight, Copy, Check, SlidersHorizontal, Instagram } from "lucide-react";
import { BriefPreset } from "@/types/portfolio";

interface ScopeAndFooterProps {
  email: string;
  instagramUrl: string;
  instagramHandle: string;
  onOpenContactWithBrief: (preset: BriefPreset) => void;
}

const FORMATS = [
  "Short-Form Retention Reel",
  "Podcast & Creator Cut",
  "Property & Brand Showcase",
];

const VOLUMES = [
  "Single Test Edit",
  "4-Reel Sprint",
  "8+ Monthly Retainer",
];

const ADDONS = [
  "Raw Audio Cleanup",
  "Custom Cover Frame",
  "Multi-Ratio (16:9 + 9:16)",
  "48h Rush Turnaround",
];

export default function ScopeAndFooter({
  email,
  instagramUrl,
  instagramHandle,
  onOpenContactWithBrief,
}: ScopeAndFooterProps) {
  const [format, setFormat] = useState(FORMATS[0]);
  const [volume, setVolume] = useState(VOLUMES[1]);
  const [addons, setAddons] = useState<string[]>(["Raw Audio Cleanup"]);
  const [copied, setCopied] = useState(false);

  const toggleAddon = (item: string) => {
    setAddons((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <footer
      id="scope"
      className="relative pt-14 sm:pt-20 pb-16 scroll-mt-24 sm:scroll-mt-28 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #D5EAFE 0%, #F6E6EE 18%, #F7DFEA 56%, #E7F0D8 88%, #D2E4B5 100%)",
      }}
    >
      <div className="w-full max-w-[1800px] mx-auto px-4 sm:px-7 md:px-10 lg:px-14 xl:px-20 2xl:px-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Project Scope & Package Picker */}
          <div className="lg:col-span-7 rounded-3xl bg-[#FBF8F2] border border-[#E2D5C5] shadow-folder p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <span className="tape-strip bg-[#E6B975] text-[#2E2009] px-3 py-0.5 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                  Project Scope
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1B1716]">
                  Choose Your <span className="italic text-[#8C1D35]">Edit Format</span>
                </h2>
              </div>

              <span className="font-script text-2xl text-[#8C1D35] font-bold">
                Ready in 48–72 hrs
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E554F] font-semibold block mb-2.5">
                  1. Edit Style
                </span>
                <div className="space-y-2">
                  {FORMATS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setFormat(item)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-all ${
                        format === item
                          ? "bg-[#1B1716] text-white border-[#1B1716] shadow-sm"
                          : "bg-white text-[#3E3732] border-[#DED4C5] hover:border-[#8C1D35]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E554F] font-semibold block mb-2.5">
                  2. Reel Volume
                </span>
                <div className="space-y-2">
                  {VOLUMES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setVolume(item)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-all ${
                        volume === item
                          ? "bg-[#8C1D35] text-white border-[#8C1D35] shadow-sm"
                          : "bg-white text-[#3E3732] border-[#DED4C5] hover:border-[#8C1D35]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E554F] font-semibold block mb-2.5">
                  3. Extras
                </span>
                <div className="flex flex-wrap gap-2">
                  {ADDONS.map((item) => {
                    const selected = addons.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleAddon(item)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                          selected
                            ? "bg-[#0C8AF8] text-white border-[#0C8AF8] shadow-sm"
                            : "bg-white text-[#4A433E] border-[#DED4C5] hover:border-[#0C8AF8]"
                        }`}
                      >
                        {selected ? "✓ " : "+ "}
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-[#E6DDD0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#3E3732] max-w-md">
                <SlidersHorizontal className="w-4 h-4 text-[#8C1D35] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#1B1716]">{format}</strong> ·{" "}
                  <strong className="text-[#1B1716]">{volume}</strong>
                  {addons.length > 0 ? ` · ${addons.join(", ")}` : ""}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenContactWithBrief({ format, volume, addons })}
                className="inline-flex items-center gap-2 rounded-full bg-[#8C1D35] hover:bg-[#651225] text-white px-6 py-3 text-sm font-semibold shadow-md transition-all active:scale-[0.98] shrink-0"
              >
                <span>Send This Brief</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right: 3D Tilt Perforated Notepad Thank You Postcard */}
          <div className="lg:col-span-5 relative">
            <Tilt3DCard
              maxTilt={8}
              restRotate={1}
              className="rounded-3xl"
            >
              <div className="relative bg-[#FBF8F2] rounded-3xl border border-[#DFD5C6] shadow-folder px-6 sm:px-9 py-9 sm:py-11 text-left">
              <div
                aria-hidden="true"
                style={{ transform: "translateZ(24px)" }}
                className="wax-seal absolute -top-4 -right-3 z-20 px-4 py-1.5 rounded-full text-white font-script text-lg font-bold shadow-lg rotate-6"
              >
                Ansh · 2026
              </div>

              <div
                aria-hidden="true"
                className="flex items-center justify-between gap-2 mb-6 opacity-50 overflow-hidden"
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-2.5 h-2.5 rounded-full bg-[#D2C7B7] shadow-inner shrink-0"
                  />
                ))}
              </div>

              <div className="flex items-start justify-between gap-4">
                <h2 className="font-sans text-4xl sm:text-5xl font-extrabold tracking-tight text-[#8C1D35] leading-[0.95] uppercase">
                  Thank You
                  <br />
                  So Much
                </h2>
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-[#D4C8B6] bg-white p-0.5 shadow-sm -rotate-6 shrink-0">
                  <Image
                    src="/images/ap-logo.png"
                    alt="A&P monogram stamp"
                    width={48}
                    height={48}
                    unoptimized
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
              </div>

              <p className="mt-2 font-script text-3xl font-bold text-[#8C1D35]">
                Let&apos;s Work Together
              </p>

              <p className="mt-3 text-xs sm:text-sm text-[#5E554F] leading-relaxed">
                Send your raw camera footage or podcast episode links. First cut arrives within 48 to 72 hours.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenContactWithBrief({ format, volume, addons })}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#0C8AF8] hover:bg-[#086DD2] text-white pl-5 pr-2 py-1.5 shadow-md transition-all"
                >
                  <span className="text-sm font-semibold">Start a Project</span>
                  <span className="w-8 h-8 rounded-full bg-white text-[#086DD2] flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>

                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C8B6] bg-white hover:bg-[#F8DCE6] hover:border-[#8C1D35] px-4 py-2 text-xs sm:text-sm font-semibold text-[#1B1716] hover:text-[#8C1D35] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#8C1D35]" />
                  <span>{instagramHandle}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>

                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C8B6] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#1B1716]">
                  <a
                    href={`mailto:${email}`}
                    className="hover:text-[#8C1D35] transition-colors"
                  >
                    {email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="p-1 rounded-full hover:bg-[#EFE7DA] text-[#5E554F] hover:text-[#1B1716] transition-colors"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-7 pt-4 border-t border-[#E6DDD0] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#6B615A]">
                <span className="inline-flex items-center gap-2">
                  <Image
                    src="/images/ap-logo.png"
                    alt="A&P"
                    width={20}
                    height={20}
                    unoptimized
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span>Ansh · Video Editor</span>
                </span>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#8C1D35] underline underline-offset-4"
                >
                  More works on Instagram ({instagramHandle})
                </a>
              </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </div>
    </footer>
  );
}
