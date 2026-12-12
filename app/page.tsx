"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import SkyHero from "@/components/SkyHero";
import ReelShowcase from "@/components/ReelShowcase";
import EditorialBookSection from "@/components/EditorialBookSection";
import ProcessTimeline from "@/components/ProcessTimeline";
import ScopeAndFooter from "@/components/ScopeAndFooter";
import ReelModal from "@/components/ReelModal";
import ContactModal from "@/components/ContactModal";

import reelsJson from "@/data/reels.json";
import craftJson from "@/data/craft.json";
import processJson from "@/data/process.json";
import { BriefPreset, CraftData, ProcessStep, ReelItem } from "@/types/portfolio";

const REELS = reelsJson as ReelItem[];
const CRAFT = craftJson as CraftData;
const PROCESS = processJson as ProcessStep[];

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<string>("All Works");
  const [selectedReel, setSelectedReel] = useState<{
    reel: ReelItem;
    startMode: "final" | "raw" | "split";
    autoAdvance?: boolean;
  } | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [briefPreset, setBriefPreset] = useState<BriefPreset | null>(null);

  const handlePlayShowreel = () => {
    if (REELS[0]) {
      setSelectedReel({ reel: REELS[0], startMode: "final", autoAdvance: true });
    }
  };

  const handleBookSimilar = (reel: ReelItem) => {
    setSelectedReel(null);
    setBriefPreset({
      format:
        reel.category === "Real Estate"
          ? "Property & Brand Showcase"
          : reel.category === "Podcast & Creator"
          ? "Podcast & Creator Cut"
          : "Short-Form Retention Reel",
      volume: "4-Reel Sprint",
      addons: ["Raw Audio Cleanup"],
    });
    setIsContactOpen(true);
  };

  const handleSelectServiceFromBook = (serviceName: string) => {
    setBriefPreset({
      format: serviceName,
      volume: "4-Reel Sprint",
      addons: ["Raw Audio Cleanup"],
    });
    setIsContactOpen(true);
  };

  return (
    <main className="relative min-h-screen">
      <Navbar
        onOpenContact={() => {
          setBriefPreset(null);
          setIsContactOpen(true);
        }}
      />

      <SkyHero
        reels={REELS}
        onSelectReel={(reel) => setSelectedReel({ reel, startMode: "final" })}
        onPlayShowreel={handlePlayShowreel}
        onFilterCategory={(cat) => setActiveCategory(cat)}
      />

      <ReelShowcase
        reels={REELS}
        activeCategory={activeCategory}
        isModalOpen={Boolean(selectedReel)}
        instagramUrl={CRAFT.editor.instagram}
        instagramHandle={CRAFT.editor.instagramHandle}
        onCategoryChange={setActiveCategory}
        onSelectReel={(reel, startMode = "final") =>
          setSelectedReel({ reel, startMode })
        }
        onPlayShowreel={handlePlayShowreel}
        onBookSimilar={handleBookSimilar}
      />

      <EditorialBookSection
        reels={REELS}
        craft={CRAFT}
        onSelectReel={(reel, startRaw = false) =>
          setSelectedReel({ reel, startMode: startRaw ? "raw" : "final" })
        }
        onSelectService={handleSelectServiceFromBook}
      />

      <ProcessTimeline steps={PROCESS} />

      <ScopeAndFooter
        email={CRAFT.editor.email}
        instagramUrl={CRAFT.editor.instagram}
        instagramHandle={CRAFT.editor.instagramHandle}
        onOpenContactWithBrief={(preset) => {
          setBriefPreset(preset);
          setIsContactOpen(true);
        }}
      />

      {selectedReel && (
        <ReelModal
          reel={selectedReel.reel}
          reels={REELS}
          initialMode={selectedReel.startMode}
          initialShowreel={selectedReel.autoAdvance}
          onClose={() => setSelectedReel(null)}
          onSelectReel={(reel) =>
            setSelectedReel((prev) => ({
              reel,
              startMode: "final",
              autoAdvance: prev?.autoAdvance,
            }))
          }
          onBookSimilar={handleBookSimilar}
        />
      )}

      <ContactModal
        isOpen={isContactOpen}
        email={CRAFT.editor.email}
        initialPreset={briefPreset}
        onClose={() => setIsContactOpen(false)}
      />
    </main>
  );
}
