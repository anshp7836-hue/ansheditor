"use client";

import { useState, useRef, ReactNode } from "react";
import { motion } from "framer-motion";

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  restRotate?: number;
  restY?: number;
}

export default function Tilt3DCard({
  children,
  className = "",
  maxTilt = 10,
  glare = true,
  restRotate = 0,
  restY = 0,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - ny) * maxTilt * 2,
      ry: (nx - 0.5) * maxTilt * 2,
      gx: Math.round(nx * 100),
      gy: Math.round(ny * 100),
    });
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
      }}
      animate={{
        rotateX: hovered ? tilt.rx : 0,
        rotateY: hovered ? tilt.ry : 0,
        rotateZ: hovered ? 0 : restRotate,
        y: hovered ? -6 : restY,
        scale: hovered ? 1.02 : 1,
      }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      style={{
        transformStyle: "preserve-3d",
        transformPerspective: 1200,
      }}
      className={`relative ${className}`}
    >
      {children}

      {glare && (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle 220px at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 75%)`,
            opacity: hovered ? 1 : 0,
          }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-30"
        />
      )}
    </motion.div>
  );
}
