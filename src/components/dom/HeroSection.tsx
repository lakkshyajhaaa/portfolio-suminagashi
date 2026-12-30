"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useCursorShape } from "@/lib/CursorShapeContext";
import { site } from "@/lib/site";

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
        <h1
          aria-label="Lakkshya Jha"
          className={`relative flex-1 w-full flex flex-col ${
            isSplit
              ? "justify-between py-6 md:py-10"
              : "justify-center items-center"
          }`}
        >
          {/* LAKKSHYA: starts centered, glides to top-left */}
          <span
            className={`w-full flex ${
              isSplit ? "justify-start" : "justify-center"
            }`}
          >
            <motion.span
              layout
              transition={{ duration: 1.05, ease: EASE }}
              className="font-sans text-[11.5vw] md:text-[7.5rem] lg:text-[9.5rem] tracking-[-0.06em] font-bold text-white leading-[0.82] uppercase whitespace-nowrap select-none"
            >
              LAKKSHYA
            </motion.span>
          </span>

          {/* JHA.: starts centered right below, glides to bottom-right */}
          <span
            className={`w-full flex ${
              isSplit ? "justify-end" : "justify-center mt-2 md:mt-3"
            }`}
          >
            <motion.span
              layout
              transition={{ duration: 1.05, ease: EASE }}
              className="font-sans text-[11.5vw] md:text-[7.5rem] lg:text-[9.5rem] tracking-[-0.06em] font-bold text-white leading-[0.82] uppercase whitespace-nowrap select-none"
            >
              JHA.
            </motion.span>
          </span>
        </h1>
      </motion.div>

      {/* Layer 2: Non-inverted high-contrast orange intro + readable bottom anchors */}
      <div className="pointer-events-none absolute inset-0 w-full">
        <motion.div
          style={{ opacity: heroOpacity }}
          className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between px-6 py-24 md:px-20 md:py-20"
        >
          {/* Empty top spacer to keep intro dead-center */}
          <div />

          {/* Intro on a solid plate: the ink behind it runs from black to white */}
          {isSplit && (
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.4, ease: EASE }}
              className="plate pointer-events-auto self-center"
            >
              <div className="flex flex-col gap-2 px-6 py-5 text-center">
                <p className="text-xs md:text-sm lg:text-base tracking-[0.2em] uppercase font-bold text-ember text-balance">
                  Curious by nature, engineer by choice
                </p>
                <p className="text-white/85">{site.role}</p>
              </div>
              <div className="grid grid-cols-2 divide-x divide-white/20 border-t border-white/20 text-center">
                <a href="#work" className="label flex min-h-11 items-center justify-center px-4 transition-colors hover:bg-white hover:text-black">
                  WORK ↘
                </a>
                <a href="#contact" className="label flex min-h-11 items-center justify-center px-4 transition-colors hover:bg-white hover:text-black">
                  CONTACT ↘
                </a>
              </div>
            </motion.div>
          )}

          <div />
        </motion.div>
      </div>
    </section>
  );
}
