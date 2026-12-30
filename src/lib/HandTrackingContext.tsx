"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import type { HandLandmarker } from "@mediapipe/tasks-vision";

interface HandTrackingContextType {
  isCameraActive: boolean;
  toggleCamera: () => void;
  handPosition: { x: number; y: number } | null;
  getHandPosition: () => { x: number; y: number } | null;
  rawPosition: { x: number; y: number } | null;
  getRawPosition: () => { x: number; y: number } | null;
  getPinchStrength: () => number;
  getScrollDelta: () => number;
  isTwoFingerScrolling: boolean;
  isLoading: boolean;
  isHandVisible: boolean;
  videoElement: HTMLVideoElement | null;
  isPinching: boolean;
  isRightPinching: boolean;
  error: string | null;
}

const HandTrackingContext = createContext<HandTrackingContextType>({
  isCameraActive: false,
  toggleCamera: () => {},
  handPosition: null,
  getHandPosition: () => null,
  rawPosition: null,
  getRawPosition: () => null,
  getPinchStrength: () => 0,
  getScrollDelta: () => 0,
  isTwoFingerScrolling: false,
  isLoading: false,
  isHandVisible: false,
  videoElement: null,
  isPinching: false,
  isRightPinching: false,
  error: null,
});

export const useHandTracking = () => useContext(HandTrackingContext);

// Suppress harmless MediaPipe TFLite XNNPACK info messages logged via console.error
function isHarmlessMediaPipeLog(args: unknown[]): boolean {
  const msg = args.map((a) => String(a ?? "")).join(" ");
  return (
    msg.includes("TensorFlow Lite XNNPACK") ||
    msg.includes("Created TensorFlow Lite") ||
    msg.includes("XNNPACK delegate")
  );
}

export const HandTrackingProvider = ({ children }: { children: React.ReactNode }) => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isHandVisible, setIsHandVisible] = useState(false);
  const [isPinching, setIsPinching] = useState(false);
  const [isRightPinching, setIsRightPinching] = useState(false);
  const [isTwoFingerScrolling, setIsTwoFingerScrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCameraActiveRef = useRef(false);
  const isHandVisibleRef = useRef(false);
  const isPinchingRef = useRef(false);
  const isRightPinchingRef = useRef(false);
  const isTwoFingerRef = useRef(false);
  const pinchStrengthRef = useRef(0);
  const lastScrollMidYRef = useRef<number | null>(null);
  const scrollDeltaRef = useRef<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const rafId = useRef<number | null>(null);

  const lastPosition = useRef<{ x: number; y: number } | null>(null);
  const lastRawPosition = useRef<{ x: number; y: number } | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const lastFrameTimeRef = useRef<number>(-1);
  const missingFramesRef = useRef<number>(0);

  // Temporal debounce counters (prevents 1-frame glitches)
  const leftPinchFramesRef = useRef<number>(0);
  const leftReleaseFramesRef = useRef<number>(0);
  const rightPinchFramesRef = useRef<number>(0);
  const rightReleaseFramesRef = useRef<number>(0);
  const scrollFramesRef = useRef<number>(0);
  const scrollExitFramesRef = useRef<number>(0);

  // Restore saved preference after mount to avoid hydration mismatches
  useEffect(() => {
    try {
      if (localStorage.getItem("suminagashi_camera") === "true") {
        setIsCameraActive(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Keep ref in sync with state
  useEffect(() => {
    isCameraActiveRef.current = isCameraActive;
  }, [isCameraActive]);

  // Persistent filter so async WASM MediaPipe INFO logs never trigger Next.js Console Error overlay
  useEffect(() => {
    const origError = console.error;
    const origWarn = console.warn;
    const origInfo = console.info;

    console.error = (...args: unknown[]) => {
      if (isHarmlessMediaPipeLog(args)) return;
      origError(...args);
    };
    console.warn = (...args: unknown[]) => {
      if (isHarmlessMediaPipeLog(args)) return;
      origWarn(...args);
    };
    console.info = (...args: unknown[]) => {
      if (isHarmlessMediaPipeLog(args)) return;
      origInfo(...args);
    };

    return () => {
      console.error = origError;
      console.warn = origWarn;
      console.info = origInfo;
    };
  }, []);

  const stopHandTracking = useCallback(() => {
    if (rafId.current !== null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    try {
      landmarkerRef.current?.close();
    } catch {
      // ignore close errors
    }
    landmarkerRef.current = null;

    isHandVisibleRef.current = false;
    isPinchingRef.current = false;
    isRightPinchingRef.current = false;
    isTwoFingerRef.current = false;
    pinchStrengthRef.current = 0;
    scrollDeltaRef.current = 0;
    lastScrollMidYRef.current = null;
    setIsHandVisible(false);
    setIsPinching(false);
    setIsRightPinching(false);
    setIsTwoFingerScrolling(false);

    lastPosition.current = null;
    lastRawPosition.current = null;
    lastVideoTimeRef.current = -1;
    lastFrameTimeRef.current = -1;
    missingFramesRef.current = 0;
    leftPinchFramesRef.current = 0;
    leftReleaseFramesRef.current = 0;
    rightPinchFramesRef.current = 0;
    rightReleaseFramesRef.current = 0;
    scrollFramesRef.current = 0;
    scrollExitFramesRef.current = 0;
  }, []);

  const predict = useCallback(() => {
    if (!isCameraActiveRef.current || !videoRef.current || !landmarkerRef.current) {
      return;
    }

    try {
      const video = videoRef.current;

      // Only run inference when a new video frame is actually available
      if (video.readyState >= 2 && video.currentTime !== lastFrameTimeRef.current) {
        lastFrameTimeRef.current = video.currentTime;

        let startTimeMs = performance.now();
        if (lastVideoTimeRef.current >= startTimeMs) {
          startTimeMs = lastVideoTimeRef.current + 1;
        }
        lastVideoTimeRef.current = startTimeMs;

        const results = landmarkerRef.current.detectForVideo(video, startTimeMs);

        if (results?.landmarks && results.landmarks.length > 0) {
          missingFramesRef.current = 0;
          const hand = results.landmarks[0];
          const wrist = hand[0];
          const middleMcp = hand[9];
          const indexTip = hand[8];
          const thumbTip = hand[4];

          if (indexTip && thumbTip && wrist && middleMcp) {
            const dist2D = (a: { x: number; y: number }, b: { x: number; y: number }) =>
              Math.hypot(a.x - b.x, a.y - b.y);

            // Scale-invariant palm size (wrist[0] -> middle_mcp[9])
            const palmSize = Math.max(0.06, dist2D(middleMcp, wrist));

            const middleTip = hand[12];
            // Use clean 2D palm-normalized distance (MediaPipe z is too noisy for pinch)
            const indexPinchNorm = dist2D(indexTip, thumbTip) / palmSize;
            const middlePinchNorm = middleTip
              ? dist2D(middleTip, thumbTip) / palmSize
              : 99;

            // Left pinch (thumb + index): enter < 0.42, exit > 0.56
            const rawLeftEnter =
              indexPinchNorm < 0.42 && indexPinchNorm <= middlePinchNorm * 0.95;
            const rawLeftExit = indexPinchNorm > 0.56;

            if (!isPinchingRef.current) {
              if (rawLeftEnter) {
                leftPinchFramesRef.current += 1;
                if (leftPinchFramesRef.current >= 2) {
                  isPinchingRef.current = true;
                  setIsPinching(true);
                  leftPinchFramesRef.current = 0;
                  leftReleaseFramesRef.current = 0;
                }
              } else {
                leftPinchFramesRef.current = 0;
              }
            } else if (rawLeftExit) {
              leftReleaseFramesRef.current += 1;
              if (leftReleaseFramesRef.current >= 2) {
                isPinchingRef.current = false;
                setIsPinching(false);
                leftReleaseFramesRef.current = 0;
              }
            } else {
              leftReleaseFramesRef.current = 0;
            }
            const nextPinching = isPinchingRef.current;

            // Right pinch (thumb + middle): mutually exclusive with left pinch
            const rawRightEnter =
              !nextPinching &&
              middlePinchNorm < 0.42 &&
              middlePinchNorm < indexPinchNorm * 0.95;
            const rawRightExit = middlePinchNorm > 0.56 || nextPinching;

            if (!isRightPinchingRef.current) {
              if (rawRightEnter) {
                rightPinchFramesRef.current += 1;
                if (rightPinchFramesRef.current >= 2) {
                  isRightPinchingRef.current = true;
                  setIsRightPinching(true);
                  rightPinchFramesRef.current = 0;
                  rightReleaseFramesRef.current = 0;
                }
              } else {
                rightPinchFramesRef.current = 0;
              }
            } else if (rawRightExit) {
              rightReleaseFramesRef.current += 1;
              if (rightReleaseFramesRef.current >= 2) {
                isRightPinchingRef.current = false;
                setIsRightPinching(false);
                rightReleaseFramesRef.current = 0;
              }
            } else {
              rightReleaseFramesRef.current = 0;
            }
            const nextRightPinching = isRightPinchingRef.current;

            // Continuous 0..1 pinch strength for reticle feedback
            pinchStrengthRef.current = Math.max(
              0,
              Math.min(1, (0.72 - indexPinchNorm) / (0.72 - 0.38))
            );

            // Robust finger extension/curl check using both MCP and wrist ratios
            const isExtended = (tipIdx: number, pipIdx: number, mcpIdx: number) => {
              const tip = hand[tipIdx];
              const pip = hand[pipIdx];
              const mcp = hand[mcpIdx];
              if (!tip || !pip || !mcp) return false;
              const tipW = dist2D(tip, wrist);
              const pipW = dist2D(pip, wrist);
              const tipM = dist2D(tip, mcp);
              const pipM = dist2D(pip, mcp);
              return tipW > pipW * 1.1 && tipM > pipM * 1.15;
            };
            const isCurled = (tipIdx: number, pipIdx: number, mcpIdx: number) => {
              const tip = hand[tipIdx];
              const pip = hand[pipIdx];
              const mcp = hand[mcpIdx];
              if (!tip || !pip || !mcp) return false;
              const tipW = dist2D(tip, wrist);
              const pipW = dist2D(pip, wrist);
              const tipM = dist2D(tip, mcp);
              const pipM = dist2D(pip, mcp);
              return tipW < pipW * 1.08 || tipM < pipM * 1.1;
            };

            const indexExt = isExtended(8, 6, 5);
            const middleExt = isExtended(12, 10, 9);
            const ringCurled = isCurled(16, 14, 13);
            const pinkyCurled = isCurled(20, 18, 17);

            // Two-finger scroll: index + middle extended, ring or pinky curled, not pinching
            const rawTwoFinger =
              !nextPinching &&
              !nextRightPinching &&
              indexExt &&
              middleExt &&
              ringCurled &&
              (pinkyCurled || (middleTip ? dist2D(indexTip, middleTip) / palmSize < 0.8 : false));

            if (!isTwoFingerRef.current) {
              if (rawTwoFinger) {
                scrollFramesRef.current += 1;
                if (scrollFramesRef.current >= 3) {
                  isTwoFingerRef.current = true;
                  setIsTwoFingerScrolling(true);
                  lastScrollMidYRef.current = null;
                  scrollDeltaRef.current = 0;
                  scrollFramesRef.current = 0;
                  scrollExitFramesRef.current = 0;
                }
              } else {
                scrollFramesRef.current = 0;
              }
            } else if (!rawTwoFinger) {
              scrollExitFramesRef.current += 1;
              if (scrollExitFramesRef.current >= 3) {
                isTwoFingerRef.current = false;
                setIsTwoFingerScrolling(false);
                lastScrollMidYRef.current = null;
                scrollDeltaRef.current = 0;
                scrollExitFramesRef.current = 0;
              }
            } else {
              scrollExitFramesRef.current = 0;
            }
            const nextTwoFinger = isTwoFingerRef.current;

            if (nextTwoFinger && middleTip) {
              const midY = (indexTip.y + middleTip.y) / 2;
              if (lastScrollMidYRef.current !== null) {
                const rawDelta = midY - lastScrollMidYRef.current;
                // Hand moves DOWN -> scroll DOWN (+); hand moves UP -> scroll UP (-)
                const filtered = Math.abs(rawDelta) < 0.002 ? 0 : rawDelta;
                scrollDeltaRef.current = scrollDeltaRef.current * 0.45 + filtered * 0.55;
              }
              lastScrollMidYRef.current = midY;
            } else {
              lastScrollMidYRef.current = null;
              scrollDeltaRef.current = 0;
            }

            // Blend index tip toward pinch midpoint as fingers close to prevent click-jump
            const indexMirroredX = 1.0 - indexTip.x;
            const indexY = indexTip.y;
            const midMirroredX = 1.0 - (indexTip.x + thumbTip.x) / 2;
            const midY = (indexTip.y + thumbTip.y) / 2;
            const blend = pinchStrengthRef.current * 0.7;

            const targetNormX = indexMirroredX * (1 - blend) + midMirroredX * blend;
            const targetNormY = indexY * (1 - blend) + midY * blend;

            // Raw position for video preview overlay
            const rawThreeX = targetNormX * 2 - 1;
            const rawThreeY = -(targetNormY * 2) + 1;

            if (lastRawPosition.current) {
              const alphaRaw = 0.35;
              lastRawPosition.current = {
                x: lastRawPosition.current.x * (1 - alphaRaw) + rawThreeX * alphaRaw,
                y: lastRawPosition.current.y * (1 - alphaRaw) + rawThreeY * alphaRaw,
              };
            } else {
              lastRawPosition.current = { x: rawThreeX, y: rawThreeY };
            }

            // Ergonomic active-box mapping (comfortable reach to all 4 screen edges)
            const SENSITIVITY = 1.55;
            let normX = (targetNormX - 0.5) * SENSITIVITY + 0.5;
            let normY = (targetNormY - 0.5) * SENSITIVITY + 0.5;
            normX = Math.max(0, Math.min(1, normX));
            normY = Math.max(0, Math.min(1, normY));

            const threeX = normX * 2 - 1;
            const threeY = -(normY * 2) + 1;

            // Adaptive velocity-based smoothing:
            // lock steady as pinch closes so clicking never drifts off the target
            if (lastPosition.current) {
              const delta = Math.hypot(
                threeX - lastPosition.current.x,
                threeY - lastPosition.current.y
              );
              const closingPinch = !nextPinching && pinchStrengthRef.current > 0.45;
              const baseAlpha = closingPinch ? 0.06 : nextPinching ? 0.16 : 0.18;
              const alpha = closingPinch
                ? 0.06
                : Math.min(0.68, baseAlpha + delta * 1.45);
              lastPosition.current = {
                x: lastPosition.current.x * (1 - alpha) + threeX * alpha,
                y: lastPosition.current.y * (1 - alpha) + threeY * alpha,
              };
            } else {
              lastPosition.current = { x: threeX, y: threeY };
            }

            if (!isHandVisibleRef.current) {
              isHandVisibleRef.current = true;
              setIsHandVisible(true);
            }
          }
        } else {
          // Grace period (~8 dropped frames) so brief tracking blips don't flicker cursor
          missingFramesRef.current += 1;
          if (missingFramesRef.current > 8) {
            if (isHandVisibleRef.current) {
              isHandVisibleRef.current = false;
              setIsHandVisible(false);
            }
            if (isPinchingRef.current) {
              isPinchingRef.current = false;
              setIsPinching(false);
            }
            if (isRightPinchingRef.current) {
              isRightPinchingRef.current = false;
              setIsRightPinching(false);
            }
            if (isTwoFingerRef.current) {
              isTwoFingerRef.current = false;
              setIsTwoFingerScrolling(false);
            }
            pinchStrengthRef.current = 0;
            scrollDeltaRef.current = 0;
            lastScrollMidYRef.current = null;
            lastPosition.current = null;
            lastRawPosition.current = null;
          }
        }
      }
    } catch {
      // Ignore transient per-frame WASM timestamp errors
    }

    if (isCameraActiveRef.current) {
      rafId.current = requestAnimationFrame(predict);
    }
  }, []);

  const initHandTracking = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Loaded on demand: most visitors never turn gesture control on
      const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm"
      );

      const handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      if (!isCameraActiveRef.current) {
        handLandmarker.close();
        return;
      }

      landmarkerRef.current = handLandmarker;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      });

      if (!isCameraActiveRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        handLandmarker.close();
        return;
      }

      if (!videoRef.current) {
        const video = document.createElement("video");
        video.width = 640;
        video.height = 480;
        video.playsInline = true;
        video.muted = true;
        videoRef.current = video;
      }

      videoRef.current.srcObject = stream;
      await new Promise<void>((resolve) => {
        const video = videoRef.current;
        if (!video) return resolve();
        video.onloadedmetadata = () => {
          video.play().catch(() => {});
          resolve();
        };
      });

      setIsLoading(false);
      rafId.current = requestAnimationFrame(predict);
    } catch (err) {
      console.warn("Hand tracking unavailable:", err);
      setError("Camera access denied or unavailable.");
      setIsCameraActive(false);
      setIsLoading(false);
      try {
        // Don't ask for the camera again on every visit after a refusal
        localStorage.setItem("suminagashi_camera", "false");
      } catch {
        // ignore storage errors
      }
    }
  }, [predict]);

  const toggleCamera = useCallback(() => {
    setIsCameraActive((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("suminagashi_camera", String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (isCameraActive) {
      initHandTracking();
    } else {
      stopHandTracking();
    }
    return () => stopHandTracking();
  }, [isCameraActive, initHandTracking, stopHandTracking]);

  return (
    <HandTrackingContext.Provider
      value={{
        isCameraActive,
        toggleCamera,
        handPosition: isHandVisible ? lastPosition.current : null,
        getHandPosition: () => lastPosition.current,
        getRawPosition: () => lastRawPosition.current,
        rawPosition: isHandVisible ? lastRawPosition.current : null,
        getPinchStrength: () => pinchStrengthRef.current,
        getScrollDelta: () => scrollDeltaRef.current,
        isTwoFingerScrolling,
        isLoading,
        isHandVisible,
        videoElement: videoRef.current,
        isPinching,
        isRightPinching,
        error,
      }}
    >
      {children}
    </HandTrackingContext.Provider>
  );
};
