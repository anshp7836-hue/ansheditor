"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useVelocity,
} from "framer-motion";

interface BubbleSpec {
  id: number;
  uid: string;
  xPct: number;
  yPct: number;
  size: number;
  depth: number;
  driftX: number;
  driftY: number;
  duration: number;
  tint: "cyan" | "pink" | "crystal";
}

interface SplashDroplet {
  id: string;
  xPct: number;
  yPct: number;
  size: number;
  particles: {
    angle: number;
    dist: number;
    dropSize: number;
    hasMist: boolean;
  }[];
}

interface InteractiveBubblesProps {
  count?: number;
  pointerOffset?: { x: number; y: number };
  className?: string;
}

const TINTS: Record<BubbleSpec["tint"], string> = {
  cyan: "radial-gradient(circle at 28% 26%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.25) 30%, rgba(92,208,255,0.34) 64%, rgba(255,182,226,0.38) 88%, rgba(255,255,255,0.82) 100%)",
  pink: "radial-gradient(circle at 28% 28%, rgba(255,255,255,0.94) 0%, rgba(255,220,238,0.28) 36%, rgba(255,165,208,0.3) 70%, rgba(95,208,255,0.4) 92%, rgba(255,255,255,0.78) 100%)",
  crystal:
    "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.2) 34%, rgba(125,224,255,0.28) 68%, rgba(255,255,255,0.72) 100%)",
};

// Distinct non-overlapping regions across widescreen, laptop, and tablet
const DESKTOP_SLOTS: Array<[number, number, number]> = [
  [8, 18, 1.3],
  [44, 13, 0.9],
  [68, 15, 1.1],
  [93, 21, 1.4],
  [95, 52, 1.0],
  [60, 48, 0.8],
  [90, 74, 1.2],
  [46, 76, 1.1],
  [12, 76, 0.95],
];

// Clean outer-margin slots for mobile screens (keeps hero text & left tape unobstructed)
const MOBILE_SLOTS: Array<[number, number, number]> = [
  [90, 12, 0.95],
  [92, 34, 0.85],
  [90, 56, 1.1],
  [10, 86, 1.0],
  [88, 86, 0.9],
];

function makeBubble(
  slotIdx: number,
  seq: number,
  isMobile = false
): BubbleSpec {
  const tints: BubbleSpec["tint"][] = ["cyan", "pink", "crystal"];
  const minSize = isMobile ? 28 : 42;
  const maxExtra = isMobile ? 22 : 52;
  const slots = isMobile ? MOBILE_SLOTS : DESKTOP_SLOTS;
  const slot = slots[slotIdx % slots.length];
  const jitterX = (((slotIdx * 31 + seq * 17) % 100) / 100 - 0.5) * 3.5;
  const jitterY = (((slotIdx * 47 + seq * 23) % 100) / 100 - 0.5) * 3.5;
  const sizeFactor = ((slotIdx * 29 + seq * 41) % 100) / 100;

  return {
    id: slotIdx,
    uid: `slot-${slotIdx}-seq-${seq}`,
    xPct: Math.min(96, Math.max(4, slot[0] + jitterX)),
    yPct: Math.min(86, Math.max(10, slot[1] + jitterY)),
    size: Math.round(minSize + sizeFactor * maxExtra),
    depth: slot[2],
    driftX: (sizeFactor - 0.5) * 20,
    driftY: -12 - sizeFactor * 14,
    duration: 5.4 + sizeFactor * 3.8,
    tint: tints[(slotIdx + seq) % tints.length],
  };
}

function playBubblePopSound() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1020, now + 0.065);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
    setTimeout(() => ctx.close().catch(() => {}), 200);
  } catch {
    // Ignore blocked audio context silently
  }
}

function OceanBubbleItem({
  bubble,
  pointerOffset,
  scrollYProgress,
  smoothVelocity,
  onPop,
}: {
  bubble: BubbleSpec;
  pointerOffset: { x: number; y: number };
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"];
  smoothVelocity: ReturnType<typeof useSpring>;
  onPop: (b: BubbleSpec, e: React.MouseEvent | React.TouchEvent) => void;
}) {
  // Buoyant ocean rise as the viewer scrolls deeper down the page
  const oceanLift = useTransform(
    scrollYProgress,
    [0, 1],
    [0, -140 * bubble.depth]
  );
  const smoothLift = useSpring(oceanLift, { stiffness: 90, damping: 20 });

  // Horizontal underwater current wobble from scroll speed
  const swayDir = bubble.id % 2 === 0 ? 1 : -1;
  const scrollSway = useTransform(
    smoothVelocity,
    [-1500, 0, 1500],
    [-22 * swayDir * bubble.depth, 0, 22 * swayDir * bubble.depth]
  );

  return (
    <motion.div
      style={{
        left: `${bubble.xPct}%`,
        top: `${bubble.yPct}%`,
        y: smoothLift,
        x: scrollSway,
      }}
      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
    >
      <motion.button
        type="button"
        aria-label="Pop floating bubble"
        onClick={(e) => onPop(bubble, e)}
        initial={{ scale: 0.15, opacity: 0, y: 26 }}
        animate={{
          scale: 1,
          opacity: 0.94,
          x: [
            pointerOffset.x * (bubble.size * 0.2),
            pointerOffset.x * (bubble.size * 0.2) + bubble.driftX,
            pointerOffset.x * (bubble.size * 0.2) - bubble.driftX * 0.45,
            pointerOffset.x * (bubble.size * 0.2),
          ],
          y: [
            pointerOffset.y * (bubble.size * 0.2),
            pointerOffset.y * (bubble.size * 0.2) + bubble.driftY,
            pointerOffset.y * (bubble.size * 0.2) + bubble.driftY * 0.35,
            pointerOffset.y * (bubble.size * 0.2),
          ],
        }}
        exit={{ scale: 1.5, opacity: 0, transition: { duration: 0.14 } }}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.88 }}
        transition={{
          scale: { type: "spring", stiffness: 260, damping: 18 },
          opacity: { duration: 0.45 },
          x: {
            duration: bubble.duration,
            repeat: Infinity,
            ease: "easeInOut",
          },
          y: {
            duration: bubble.duration * 1.15,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
        style={{
          width: bubble.size,
          height: bubble.size,
          background: TINTS[bubble.tint],
          boxShadow:
            "inset 0 0 18px rgba(255,255,255,0.75), inset -6px -8px 20px rgba(40,175,255,0.42), 0 12px 28px rgba(6,105,215,0.22)",
        }}
        className="pointer-events-auto relative rounded-full border border-white/75 cursor-pointer backdrop-blur-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        <span
          aria-hidden="true"
          className="absolute top-[16%] left-[18%] w-[28%] h-[18%] rounded-full bg-white/85 -rotate-25 blur-[0.5px]"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-[18%] right-[20%] w-[13%] h-[13%] rounded-full bg-white/65"
        />
      </motion.button>
    </motion.div>
  );
}

export default function InteractiveBubbles({
  count = 8,
  pointerOffset = { x: 0, y: 0 },
  className = "",
}: InteractiveBubblesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [bubbles, setBubbles] = useState<BubbleSpec[]>([]);
  const [splashes, setSplashes] = useState<SplashDroplet[]>([]);
  const seqRef = useRef(1);
  const timersRef = useRef<NodeJS.Timeout[]>([]);

  const { scrollYProgress, scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 120,
    damping: 24,
  });

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const slots = isMobile ? MOBILE_SLOTS : DESKTOP_SLOTS;
    const targetCount = Math.min(count, slots.length);
    const initial = Array.from({ length: targetCount }, (_, i) =>
      makeBubble(i, i + 1, isMobile)
    );
    setBubbles(initial);
  }, [count, isMobile]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  const popBubble = useCallback(
    (bubble: BubbleSpec, e: React.MouseEvent | React.TouchEvent) => {
      e.stopPropagation();
      playBubblePopSound();

      const particles = Array.from({ length: 14 }, (_, idx) => {
        const angle = (idx / 14) * Math.PI * 2 + ((idx % 3) - 1) * 0.18;
        const dist = bubble.size * 0.68 + (idx % 4) * 14;
        return {
          angle,
          dist,
          dropSize: idx % 3 === 0 ? 9 : idx % 2 === 0 ? 6 : 4,
          hasMist: idx % 2 === 0,
        };
      });

      const splashId = `${bubble.uid}-${Date.now()}`;
      setSplashes((prev) => [
        ...prev,
        {
          id: splashId,
          xPct: bubble.xPct,
          yPct: bubble.yPct,
          size: bubble.size,
          particles,
        },
      ]);

      setBubbles((prev) => prev.filter((b) => b.uid !== bubble.uid));

      const tSplash = setTimeout(() => {
        setSplashes((prev) => prev.filter((s) => s.id !== splashId));
      }, 800);
      timersRef.current.push(tSplash);

      const tSpawn = setTimeout(() => {
        seqRef.current += 1;
        const fresh = makeBubble(bubble.id, seqRef.current + 10, isMobile);
        setBubbles((prev) => [...prev, fresh]);
      }, 1050);
      timersRef.current.push(tSpawn);
    },
    [isMobile]
  );

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}
      aria-label="Interactive ocean bubbles"
    >
      <AnimatePresence>
        {bubbles.map((b) => (
          <OceanBubbleItem
            key={b.uid}
            bubble={b}
            pointerOffset={pointerOffset}
            scrollYProgress={scrollYProgress}
            smoothVelocity={smoothVelocity}
            onPop={popBubble}
          />
        ))}
      </AnimatePresence>

      {splashes.map((s) => (
        <div
          key={s.id}
          style={{ left: `${s.xPct}%`, top: `${s.yPct}%` }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30"
        >
          <motion.div
            initial={{
              width: s.size * 0.7,
              height: s.size * 0.7,
              opacity: 0.9,
              scale: 0.8,
            }}
            animate={{
              width: s.size * 1.9,
              height: s.size * 1.9,
              opacity: 0,
              scale: 1.3,
            }}
            transition={{ duration: 0.42, ease: "easeOut" }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/85 shadow-[0_0_16px_rgba(255,255,255,0.7)]"
          />

          {s.particles.map((p, idx) => {
            const dx = Math.cos(p.angle) * p.dist;
            const dy = Math.sin(p.angle) * p.dist;
            return (
              <motion.span
                key={idx}
                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{
                  x: dx,
                  y: dy + 24,
                  scale: 0.25,
                  opacity: 0,
                }}
                transition={{
                  duration: 0.58,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  width: p.dropSize,
                  height: p.dropSize * 1.25,
                }}
                className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  p.hasMist
                    ? "bg-gradient-to-b from-white via-sky-100 to-sky-300 shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                    : "bg-white/95 shadow-[0_0_6px_rgba(147,225,255,0.8)]"
                }`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
