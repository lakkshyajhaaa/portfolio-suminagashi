"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import Suminagashi from "./Suminagashi";
import RefractionLens from "./RefractionLens";
import { Environment, PerformanceMonitor } from "@react-three/drei";
import SafeBoundary from "./SafeBoundary";

import CameraRig from "./CameraRig";
import PointerOverride from "./PointerOverride";
import { useTransitionMachine } from "@/lib/TransitionContext";
import { usePathname } from "next/navigation";

export default function Scene() {
  const { state } = useTransitionMachine();
  const pathname = usePathname();

  const [isMobile, setIsMobile] = useState(false);
  // Resolution steps down on machines that can't keep up; the ink is soft enough to hide it
  const [quality, setQuality] = useState(1);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <SafeBoundary>
      <Canvas 
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
        dpr={(isMobile ? 1 : 1.5) * quality}
        camera={{ position: [0, 0, 5], fov: 45 }}
        style={{ touchAction: 'auto', pointerEvents: 'none' }}
        eventSource={typeof window !== 'undefined' ? document.getElementById('root') || undefined : undefined}
        eventPrefix="client"
      >
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => setQuality((q) => Math.max(0.4, q - 0.2))}
          onIncline={() => setQuality((q) => Math.min(1, q + 0.2))}
          onFallback={() => setQuality(0.5)}
        />
        <Suspense fallback={null}>
          <PointerOverride />
          <CameraRig transitionState={state.value} />
          
          {/* The Suminagashi physics engine runs continuously across all routes */}
          <Suminagashi isWebGPU={false} pathname={pathname} transitionState={state.value} />
          
          {/* Cinematic lighting to illuminate the glass */}
          <ambientLight intensity={1.5} />
          <directionalLight position={[10, 10, 5]} intensity={3} color="#ffffff" />
          <directionalLight position={[-10, -10, -5]} intensity={1} color="#67e8f9" />
        </Suspense>

        {/* The glass prism and its reflections come from a remote file, so they load
            separately: a slow or failed download must not hold back the ink */}
        {!isMobile && (
          <SafeBoundary>
            <Suspense fallback={null}>
              <Environment preset="city" />
              <RefractionLens />
            </Suspense>
          </SafeBoundary>
        )}
      </Canvas>
      </SafeBoundary>
    </div>
  );
}
