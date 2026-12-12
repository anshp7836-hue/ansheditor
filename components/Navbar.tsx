"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface NavbarProps {
  onOpenContact: () => void;
}

const NAV_LINKS = [
  { label: "Works", href: "#reels" },
  { label: "Story Book", href: "#book" },
  { label: "Workflow", href: "#process" },
  { label: "Scope", href: "#scope" },
];

export default function Navbar({ onOpenContact }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("#reels");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = ["reels", "book", "process", "scope"];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) {
          setActiveHref(`#${visible.target.id}`);
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-24 pt-3 sm:pt-4 pointer-events-none">
      <div
        className={`w-full max-w-[1800px] mx-auto rounded-full transition-all duration-300 pointer-events-auto flex items-center justify-between gap-3 sm:gap-6 px-4 sm:px-6 lg:px-8 py-2.5 ${
          scrolled
            ? "bg-[#FBF8F2] border border-[#D8CFC0] shadow-lg text-[#1B1716]"
            : "bg-[#065CB5]/75 backdrop-blur-md border border-white/40 text-white shadow-glass"
        }`}
      >
        {/* Left Brand */}
        <a href="#top" className="flex items-center gap-2.5 shrink-0">
          <span className="relative w-7 h-7 sm:w-8 sm:h-8 shrink-0">
            <Image
              src="/images/ap-logo.png"
              alt="A&P monogram"
              width={32}
              height={32}
              priority
              unoptimized
              className={`w-full h-full rounded-full object-cover ${
                scrolled
                  ? "ring-1 ring-[#D4C8B6] shadow-sm"
                  : "ring-1 ring-white/75 shadow-sm"
              }`}
            />
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ${
                scrolled
                  ? "bg-emerald-600 ring-[#FBF8F2]"
                  : "bg-emerald-300 ring-[#065CB5]"
              }`}
            />
          </span>
          <span className="font-semibold tracking-tight text-sm sm:text-[15px] xl:text-base">
            Ansh
          </span>
          <span
            className={`hidden sm:inline text-xs font-mono uppercase tracking-[0.14em] ${
              scrolled ? "text-[#5E554F]" : "text-white/90"
            }`}
          >
            Video Editor
          </span>
        </a>

        {/* Spread Navigation Links across Laptop, Desktop & TV */}
        <nav className="hidden lg:flex flex-1 items-center justify-evenly max-w-2xl xl:max-w-3xl 2xl:max-w-4xl mx-auto px-4 lg:px-6">
          {NAV_LINKS.map((link) => {
            const isActive = scrolled && activeHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`px-3 lg:px-4 py-1.5 rounded-full text-xs lg:text-sm xl:text-[15px] font-medium whitespace-nowrap transition-colors ${
                  scrolled
                    ? isActive
                      ? "bg-[#EFE7DA] text-[#8C1D35] font-semibold shadow-sm"
                      : "text-[#3E3732] hover:text-[#8C1D35] hover:bg-[#EFE7DA]"
                    : "text-white hover:bg-white/20"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right CTA & Tablet/Mobile Menu Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenContact}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 sm:px-5 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all active:scale-[0.98] ${
              scrolled
                ? "bg-[#8C1D35] text-white hover:bg-[#651225] shadow-sm"
                : "bg-white text-[#0C6AD4] hover:bg-[#FBF8F2] shadow-md"
            }`}
          >
            <span>Book an Edit</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`lg:hidden p-1.5 rounded-full transition-colors ${
              scrolled ? "hover:bg-[#EFE7DA]" : "hover:bg-white/15"
            }`}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden w-full max-w-[1800px] mx-auto mt-2 rounded-2xl bg-[#FBF8F2] border border-[#D8CFC0] shadow-xl p-3 pointer-events-auto"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#1B1716] hover:bg-[#EFE7DA] hover:text-[#8C1D35] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
