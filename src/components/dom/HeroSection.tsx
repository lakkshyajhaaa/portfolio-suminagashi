"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useCursorShape } from "@/lib/CursorShapeContext";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { isOverlayActive } = useCursorShape();
  const [isSplit, setIsSplit] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.9, 0]);

  // Wait until MS Paint overlay closes, show centered lockup briefly, then split to corners
  useEffect(() => {
    if (isOverlayActive) {
      setIsSplit(false);
      return;
    }
    const timer = setTimeout(() => {
      setIsSplit(true);
    }, 850);
    return () => clearTimeout(timer);
  }, [isOverlayActive]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-[125dvh] w-full"
    >
      {/* Layer 1: Inverted Monumental Wordmarks (mix-blend-difference on sticky wrapper) */}
      <motion.div
        style={{ opacity: heroOpacity }}
        className="sticky top-0 flex h-[100dvh] w-full flex-col justify-center px-6 py-24 md:px-20 md:py-20 mix-blend-difference pointer-events-none"
      >
        <div
          className={`relative flex-1 w-full flex flex-col ${
            isSplit
              ? "justify-between py-6 md:py-10"
              : "justify-center items-center"
          }`}
        >
          {/* LAKKSHYA: starts centered, glides to top-left */}
          <div
            className={`w-full flex ${
              isSplit ? "justify-start" : "justify-center"
            }`}
          >
            <motion.h1
              layout
              transition={{ duration: 1.05, ease: EASE }}
              className="font-sans text-[11.5vw] md:text-[7.5rem] lg:text-[9.5rem] tracking-[-0.06em] font-bold text-white leading-[0.82] uppercase whitespace-nowrap select-none"
            >
              LAKKSHYA
            </motion.h1>
          </div>

          {/* JHA.: starts centered right below, glides to bottom-right */}
          <div
            className={`w-full flex ${
              isSplit ? "justify-end" : "justify-center mt-2 md:mt-3"
            }`}
          >
            <motion.h2
              layout
              transition={{ duration: 1.05, ease: EASE }}
              className="font-sans text-[11.5vw] md:text-[7.5rem] lg:text-[9.5rem] tracking-[-0.06em] font-bold text-white leading-[0.82] uppercase whitespace-nowrap select-none"
            >
              JHA.
            </motion.h2>
          </div>
        </div>
      </motion.div>

      {/* Layer 2: Non-inverted high-contrast orange intro + readable bottom anchors */}
      <div className="pointer-events-none absolute inset-0 w-full">
        <motion.div
          style={{ opacity: heroOpacity }}
          className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between px-6 py-24 md:px-20 md:py-20"
        >
          {/* Empty top spacer to keep intro dead-center */}
          <div />

          {/* Single-Line Orange Intro (#ff5500 matching navbar) */}
          {isSplit && (
            <div className="w-full flex justify-center px-2 overflow-hidden">
              <motion.p
                initial={{ y: "110%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.4, ease: EASE }}
                className="font-sans text-[3.4vw] sm:text-xs md:text-sm lg:text-base tracking-[0.22em] uppercase font-bold text-[#ff5500] whitespace-nowrap text-center"
              >
                Curious by nature, engineer by choice
              </motion.p>
            </div>
          )}

          {/* Readable Bottom Perimeter Anchor */}
          <motion.footer
            initial={{ opacity: 0 }}
            animate={{ opacity: isSplit ? 1 : 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
            className="w-full flex items-end justify-end pointer-events-auto md:pr-36"
          >
            <span className="font-mono text-[11px] md:text-xs tracking-[0.3em] font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              /01
            </span>
          </motion.footer>
        </motion.div>
      </div>
    </section>
  );
}
