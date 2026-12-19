"use client";

import { useHandTracking } from "@/lib/HandTrackingContext";
import { useEffect, useState, useRef } from "react";
import { motion, useMotionValue, useAnimationFrame, AnimatePresence } from "framer-motion";

const PIP_W = 128;
const PIP_H = 96;
const DWELL_MS = 3000;

export default function HandCursor() {
  const {
    isCameraActive,
    toggleCamera,
    getHandPosition,
    getRawPosition,
    getScrollDelta,
    isTwoFingerScrolling,
    isLoading,
    isHandVisible,
    videoElement,
    isRightPinching,
  } = useHandTracking();

  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [showGuide, setShowGuide] = useState(false);
  const [showControlsMenu, setShowControlsMenu] = useState(false);
  const [scrollZone, setScrollZone] = useState<"up" | "down" | null>(null);
  const [dwellCount, setDwellCount] = useState<number | null>(null);

  const scrollZoneRef = useRef<"up" | "down" | null>(null);
  const dwellTargetRef = useRef<HTMLElement | null>(null);
  const dwellStartRef = useRef<number | null>(null);
  const dwellFiredRef = useRef<boolean>(false);
  const dwellCountRef = useRef<number | null>(null);

  const rightPinchLockRef = useRef(false);
  const hoveredElementRef = useRef<HTMLElement | null>(null);
  const pipVideoRef = useRef<HTMLVideoElement | null>(null);

  const cursorX = useMotionValue(-1000);
  const cursorY = useMotionValue(-1000);
  const pipDotX = useMotionValue(-100);
  const pipDotY = useMotionValue(-100);

  const resetDwell = () => {
    dwellTargetRef.current = null;
    dwellStartRef.current = null;
    dwellFiredRef.current = false;
    if (dwellCountRef.current !== null) {
      dwellCountRef.current = null;
      setDwellCount(null);
    }
  };

  // Escape exits Gesture Mode
  useEffect(() => {
    if (!isCameraActive) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggleCamera();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCameraActive, toggleCamera]);

  // Brief control summary banner once camera is ready
  useEffect(() => {
    if (isCameraActive && !isLoading) {
      setShowGuide(true);
      const timer = setTimeout(() => setShowGuide(false), 3200);
      return () => clearTimeout(timer);
    }
    setShowGuide(false);
  }, [isCameraActive, isLoading]);

  useEffect(() => {
    const handleResize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Attach webcam stream to mirrored PIP preview
  useEffect(() => {
    if (!isCameraActive || isLoading || !pipVideoRef.current || !videoElement?.srcObject) {
      return;
    }
    if (pipVideoRef.current.srcObject !== videoElement.srcObject) {
      pipVideoRef.current.srcObject = videoElement.srcObject;
      pipVideoRef.current.play().catch(() => {});
    }
  }, [isCameraActive, isLoading, videoElement]);

  // Clear hover outline & dwell timer when gesture mode turns off
  useEffect(() => {
    return () => {
      if (hoveredElementRef.current) {
        hoveredElementRef.current.style.outline = "";
        hoveredElementRef.current.style.outlineOffset = "";
        hoveredElementRef.current = null;
      }
      resetDwell();
    };
  }, [isCameraActive]);

  // High-frequency loop: Move cursor, two-finger scroll, hover-to-select (3s dwell)
  useAnimationFrame(() => {
    if (!isCameraActive || windowSize.width === 0) return;

    const hand = getHandPosition();

    if (hand) {
      const pX = ((hand.x + 1) / 2) * windowSize.width;
      const pY = ((-hand.y + 1) / 2) * windowSize.height;
      cursorX.set(pX);
      cursorY.set(pY);

      if (isTwoFingerScrolling) {
        if (hoveredElementRef.current) {
          hoveredElementRef.current.style.outline = "";
          hoveredElementRef.current.style.outlineOffset = "";
          hoveredElementRef.current = null;
        }
        resetDwell();

        const edgeZone = 0.45;
        let nextZone: "up" | "down" | null = null;

        if (hand.y > edgeZone) {
          const intensity = Math.min(1, (hand.y - edgeZone) / (1 - edgeZone));
          window.scrollBy({ top: -(6 + intensity * 22), behavior: "instant" });
          nextZone = "up";
        } else if (hand.y < -edgeZone) {
          const intensity = Math.min(1, (Math.abs(hand.y) - edgeZone) / (1 - edgeZone));
          window.scrollBy({ top: 6 + intensity * 22, behavior: "instant" });
          nextZone = "down";
        } else {
          const dy = getScrollDelta();
          if (Math.abs(dy) > 0.0005) {
            window.scrollBy({ top: dy * windowSize.height * 3.2, behavior: "instant" });
          }
        }

        if (nextZone !== scrollZoneRef.current) {
          scrollZoneRef.current = nextZone;
          setScrollZone(nextZone);
        }
      } else {
        if (scrollZoneRef.current !== null) {
          scrollZoneRef.current = null;
          setScrollZone(null);
        }

        // Precision hit-testing: prefer element directly under cursor, then tight 36px fallback
        const pointEl = document.elementFromPoint(pX, pY) as HTMLElement | null;
        let closestElement =
          (pointEl?.closest("a, button, [role='button'], [role='switch']") as HTMLElement | null) ||
          null;

        if (!closestElement) {
          const clickables = Array.from(
            document.querySelectorAll<HTMLElement>("a, button, [role='button'], [role='switch']")
          );
          let minDist = Infinity;
          const magnetRadius = 36;

          for (const el of clickables) {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            const dx = Math.max(rect.left - pX, 0, pX - rect.right);
            const dy = Math.max(rect.top - pY, 0, pY - rect.bottom);
            const dist = Math.hypot(dx, dy);
            if (dist < minDist && dist < magnetRadius) {
              minDist = dist;
              closestElement = el;
            }
          }
        }

        if (closestElement !== hoveredElementRef.current) {
          if (hoveredElementRef.current) {
            hoveredElementRef.current.style.outline = "";
            hoveredElementRef.current.style.outlineOffset = "";
            // Trigger React onMouseLeave (uses bubbling mouseout)
            hoveredElementRef.current.dispatchEvent(
              new MouseEvent("mouseout", { bubbles: true, cancelable: true })
            );
          }
          if (closestElement) {
            closestElement.style.outline = "1.5px solid #ff5500";
            closestElement.style.outlineOffset = "4px";
            // Trigger React onMouseEnter (uses bubbling mouseover) so project hover previews appear
            closestElement.dispatchEvent(
              new MouseEvent("mouseover", { bubbles: true, cancelable: true })
            );
          }
          hoveredElementRef.current = closestElement;
        }

        // Hover-to-select (3s dwell countdown: 3 -> 2 -> 1 -> click)
        if (closestElement && !isRightPinching) {
          if (dwellTargetRef.current !== closestElement) {
            dwellTargetRef.current = closestElement;
            dwellStartRef.current = performance.now();
            dwellFiredRef.current = false;
            dwellCountRef.current = 3;
            setDwellCount(3);
          } else if (!dwellFiredRef.current && dwellStartRef.current !== null) {
            const elapsed = performance.now() - dwellStartRef.current;
            const remaining = DWELL_MS - elapsed;
            if (remaining <= 0) {
              dwellFiredRef.current = true;
              dwellCountRef.current = null;
              setDwellCount(null);
              closestElement.click();
            } else {
              const sec = Math.ceil(remaining / 1000);
              if (sec !== dwellCountRef.current) {
                dwellCountRef.current = sec;
                setDwellCount(sec);
              }
            }
          }
        } else {
          resetDwell();
        }
      }
    } else {
      if (scrollZoneRef.current !== null) {
        scrollZoneRef.current = null;
        setScrollZone(null);
      }
      resetDwell();
    }

    const raw = getRawPosition();
    if (raw) {
      pipDotX.set(((raw.x + 1) / 2) * PIP_W);
      pipDotY.set(((-raw.y + 1) / 2) * PIP_H);
    }
  });

  // Right click (thumb + middle pinch -> open context menu)
  useEffect(() => {
    if (isRightPinching && !rightPinchLockRef.current && windowSize.width > 0) {
      rightPinchLockRef.current = true;
      const hand = getHandPosition();
      if (!hand) return;

      const pX = ((hand.x + 1) / 2) * windowSize.width;
      const pY = ((-hand.y + 1) / 2) * windowSize.height;
      const target = document.elementFromPoint(pX, pY) as HTMLElement | null;
      if (target) {
        const opts = {
          clientX: pX,
          clientY: pY,
          button: 2,
          buttons: 2,
          bubbles: true,
          cancelable: true,
        };
        target.dispatchEvent(new MouseEvent("contextmenu", opts));
      }
    } else if (!isRightPinching) {
      rightPinchLockRef.current = false;
    }
  }, [isRightPinching, getHandPosition, windowSize]);

  if (!isCameraActive) return null;

  if (isLoading) {
    return (
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[99] flex items-center justify-center border border-white/30 px-4 py-2.5 bg-[#09090b]/95 backdrop-blur-xl shadow-2xl">
        <span className="font-mono text-[10px] tracking-[0.28em] font-bold text-[#ff5500] uppercase animate-pulse">
          GESTURE // INITIALIZING CAMERA...
        </span>
      </div>
    );
  }

  const pipStatus = !isHandVisible
    ? "NO HAND"
    : isTwoFingerScrolling
    ? "SCROLL"
    : isRightPinching
    ? "RIGHT CLICK"
    : dwellCount !== null
    ? `SELECT ${dwellCount}...`
    : "TRACKING";

  return (
    <>
      {/* Controls Menu & Exit Gesture Mode */}
      <div className="fixed top-4 right-4 z-[99] pointer-events-auto flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowControlsMenu((open) => !open)}
            className={`px-3 py-1.5 border font-mono text-[10px] tracking-widest uppercase transition-all cursor-pointer shadow-xl ${
              showControlsMenu
                ? "border-[#ff5500] bg-[#ff5500] text-black font-bold"
                : "border-white/30 bg-[#09090b]/90 text-white hover:bg-white hover:text-black"
            }`}
            title="View gesture control mapping"
          >
            [ {showControlsMenu ? "CLOSE" : "CONTROLS"} ]
          </button>

          <button
            type="button"
            onClick={toggleCamera}
            className="px-3 py-1.5 border border-white/30 bg-[#09090b]/90 text-white font-mono text-[10px] tracking-widest uppercase hover:bg-white hover:text-black transition-all flex items-center gap-2 cursor-pointer shadow-xl"
            title="Turn off gesture mode"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff5500] animate-ping" />
            <span>Exit Gesture [ESC]</span>
          </button>
        </div>

        <AnimatePresence>
          {showControlsMenu && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-80 border border-white/25 bg-[#09090b]/95 backdrop-blur-xl p-4 shadow-2xl font-sans text-xs text-white"
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-3 font-mono text-[9px] tracking-[0.28em] uppercase text-[#ff5500]">
                <span>Gesture Controls</span>
                <span className="text-white/50">4 Actions</span>
              </div>
              <div className="flex flex-col gap-2.5 text-[11px]">
                <div className="grid grid-cols-[95px_1fr] gap-2 items-baseline">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-white/60">Move cursor</span>
                  <span><strong className="text-white">Index finger up</strong> — follows fingertip</span>
                </div>
                <div className="grid grid-cols-[95px_1fr] gap-2 items-baseline">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#ff5500]">Select</span>
                  <span><strong className="text-white">Hover 3s</strong> — countdown 3..2..1 clicks</span>
                </div>
                <div className="grid grid-cols-[95px_1fr] gap-2 items-baseline">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#67e8f9]">Scroll</span>
                  <span><strong className="text-white">Index + middle up</strong> — move or hold edge</span>
                </div>
                <div className="grid grid-cols-[95px_1fr] gap-2 items-baseline">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#a78bfa]">Right click</span>
                  <span><strong className="text-white">Thumb + middle pinch</strong> — context menu</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Continuous Scroll Zone Edge Bars */}
      {scrollZone === "up" && (
        <div className="fixed top-0 inset-x-0 h-1.5 z-[90] bg-gradient-to-r from-transparent via-[#67e8f9] to-transparent pointer-events-none" />
      )}
      {scrollZone === "down" && (
        <div className="fixed bottom-0 inset-x-0 h-1.5 z-[90] bg-gradient-to-r from-transparent via-[#67e8f9] to-transparent pointer-events-none" />
      )}

      {/* Brief Control Guide Banner */}
      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[95] px-5 py-3 border border-white/25 bg-[#09090b]/90 backdrop-blur-xl pointer-events-none flex flex-col items-center gap-1.5 shadow-2xl"
          >
            <span className="font-mono text-[10px] tracking-[0.35em] font-bold text-[#ff5500] uppercase">
              GESTURE MODE ACTIVE
            </span>
            <div className="flex flex-wrap justify-center gap-3 font-mono text-[9px] tracking-[0.18em] text-white/85 uppercase">
              <span>Index: Move</span>
              <span className="text-white/30">·</span>
              <span>Hover 3s: Select</span>
              <span className="text-white/30">·</span>
              <span>Index+Mid: Scroll</span>
              <span className="text-white/30">·</span>
              <span>Thumb+Mid: Right Click</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mini Mirrored Webcam PIP Preview */}
      <div
        className="hidden sm:block fixed bottom-6 left-6 z-[90] border border-white/25 bg-black/80 overflow-hidden pointer-events-none shadow-2xl"
        style={{ width: PIP_W, height: PIP_H }}
      >
        <video
          ref={pipVideoRef}
          playsInline
          muted
          autoPlay
          className="w-full h-full object-cover opacity-55"
          style={{ transform: "scaleX(-1)" }}
        />
        {isHandVisible && (
          <motion.div
            style={{ x: pipDotX, y: pipDotY }}
            className={`absolute top-0 left-0 w-2.5 h-2.5 -ml-[5px] -mt-[5px] rounded-full shadow-lg ${
              isTwoFingerScrolling
                ? "bg-[#67e8f9]"
                : isRightPinching
                ? "bg-[#a78bfa]"
                : "bg-[#ff5500]"
            }`}
          />
        )}
        <div className="absolute bottom-1 left-1.5 font-mono text-[8px] tracking-widest uppercase text-white/80">
          {pipStatus}
        </div>
      </div>

      {/* Precision Fingertip Reticle Cursor with 3..2..1 Dwell Countdown */}
      {isHandVisible && windowSize.width > 0 && (
        <motion.div
          className="fixed top-0 left-0 pointer-events-none z-[98] -translate-x-1/2 -translate-y-1/2"
          style={{ x: cursorX, y: cursorY }}
        >
          <div
            className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-colors duration-100 ${
              isTwoFingerScrolling
                ? "border-[#67e8f9] bg-[#67e8f9]/20"
                : isRightPinching
                ? "border-[#a78bfa] bg-[#a78bfa]/25"
                : dwellCount !== null
                ? "border-[#ff5500] bg-[#ff5500]/25"
                : "border-white/90 bg-white/5"
            }`}
          >
            {isTwoFingerScrolling ? (
              <span className="text-[#67e8f9] text-sm font-bold leading-none select-none">
                ↕
              </span>
            ) : isRightPinching ? (
              <span className="text-[#a78bfa] text-[9px] font-mono font-bold leading-none select-none">
                R
              </span>
            ) : dwellCount !== null ? (
              <span className="text-[#ff5500] text-sm font-mono font-extrabold leading-none select-none">
                {dwellCount}
              </span>
            ) : (
              <div className="w-2 h-2 rounded-full bg-white" />
            )}
          </div>
        </motion.div>
      )}
    </>
  );
}
