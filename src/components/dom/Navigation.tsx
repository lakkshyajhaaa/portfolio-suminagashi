"use client";

import { useTransitionMachine } from "@/lib/TransitionContext";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageRoute } from "@/lib/machine";
import { useSoundSystem } from "@/lib/useSoundSystem";
import { useHandTracking } from "@/lib/HandTrackingContext";
import { useCursorShape } from "@/lib/CursorShapeContext";

const navItems = [
  { label: "HOME", route: "home", href: "/#home" },
  { label: "ABOUT", route: "about", href: "/#about" },
  { label: "WORK", route: "work", href: "/#work" },
  { label: "CONTACT", route: "contact", href: "/#contact" },
];

export default function Navigation() {
  const { state, send } = useTransitionMachine();
  const pathname = usePathname();
  const router = useRouter();
  const { isMuted, setIsMuted } = useSoundSystem();
  const { isCameraActive, toggleCamera, isLoading: isCameraLoading } = useHandTracking();
  const { setIsPaintOpen } = useCursorShape();

  const [showControlsHelp, setShowControlsHelp] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");

  // Track which section is in view on the scrollable homepage
  useEffect(() => {
    if (pathname !== "/") return;
    const sectionIds = ["home", "about", "work", "contact"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (state.value === "void" && state.context.targetRoute) {
      const targetItem = navItems.find((item) => item.route === state.context.targetRoute);
      if (targetItem) {
        router.push(targetItem.href);
        setTimeout(() => {
          send({ type: "ANIMATION_END" });
          setTimeout(() => {
            send({ type: "ANIMATION_END" });
            setTimeout(() => {
              send({ type: "ANIMATION_END" });
              setTimeout(() => {
                send({ type: "ANIMATION_END" });
              }, 800);
            }, 800);
          }, 800);
        }, 500);
      }
    }
  }, [state.value, state.context.targetRoute, router, send]);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, route: PageRoute) => {
    e.preventDefault();
    if (pathname === "/") {
      const target = document.getElementById(route);
      if (target) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        window.history.replaceState(null, "", `/#${route}`);
        setActiveSection(route);
        return;
      }
    }

    router.push(`/#${route}`);
  };

  const isTransitioning = state.value !== "idle";

  return (
    <>
      {/* Screen edges fade to dark so the menu and controls need no background of their own */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-30 h-20 bg-gradient-to-b from-ink/80 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-28 bg-gradient-to-t from-ink via-ink/85 to-transparent md:hidden" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-y-0 left-0 z-30 hidden w-28 bg-gradient-to-r from-ink/90 via-ink/60 to-transparent md:block" />

      {/* Brutalist Vertical Spine (Navigation on PC, Bottom Dock on Mobile) */}
      <nav 
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-50 flex justify-around pb-[env(safe-area-inset-bottom)] pointer-events-auto md:inset-x-auto md:bottom-auto md:left-6 md:top-1/2 md:-translate-y-1/2 md:rotate-180 md:justify-start md:pb-0 md:[writing-mode:vertical-rl]"
      >
        {navItems.map((item) => {
          const isActive =
            pathname === "/"
              ? activeSection === item.route
              : item.route === "work" && pathname.startsWith("/work");
          const isTarget = state.context.targetRoute === item.route;
          
          let opacityClass = "opacity-100";
          if (isTransitioning && !isTarget && !isActive) {
            opacityClass = "opacity-0 pointer-events-none";
          }

          return (
            <a
              key={item.route}
              href={item.href}
              onClick={(e) => handleNav(e, item.route as PageRoute)}
              aria-current={isActive ? "true" : undefined}
              className={`flex min-h-12 items-center px-2 text-[11px] md:min-h-0 md:min-w-11 md:justify-center md:px-5 md:py-0 md:text-xs tracking-[0.2em] md:tracking-[0.3em] font-bold uppercase transition-colors duration-300 ${opacityClass} ${isActive ? "text-white underline underline-offset-[6px] decoration-ember decoration-2" : "text-white/80 hover:text-white"}`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* Desktop Controls HUD — Minimal Top-Right Inline Strip */}
      <aside
        aria-label="Experience Controls"
        className="hidden md:flex fixed top-7 right-8 items-end z-50 flex-col font-mono text-[10px] tracking-[0.2em] pointer-events-auto uppercase transition-all duration-300"
      >
        <div className="flex items-center text-white">
          <button
            type="button"
            onClick={toggleCamera}
            role="switch"
            aria-checked={isCameraActive}
            aria-label="Toggle Webcam Gesture Control"
            className={`px-3 py-1.5 flex items-center gap-1.5 transition-colors cursor-pointer ${
              isCameraActive ? "bg-[#ff5500] text-black font-bold" : "hover:bg-white/10"
            }`}
          >
            <span>GESTURE</span>
            <span className={isCameraActive ? "text-black" : "text-white/60"}>
              {isCameraLoading ? "…" : isCameraActive ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            role="switch"
            aria-checked={!isMuted}
            aria-label="Toggle Ambient Soundscape Audio"
            className={`px-3 py-1.5 flex items-center gap-1.5 transition-colors cursor-pointer ${
              !isMuted ? "bg-white text-black font-bold" : "hover:bg-white/10"
            }`}
          >
            <span>AUDIO</span>
            <span className={!isMuted ? "text-black" : "text-white/60"}>
              {isMuted ? "OFF" : "ON"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsPaintOpen(true)}
            title="Draw or reset custom cursor"
            className="hidden [@media(min-width:1024px)_and_(hover:hover)_and_(pointer:fine)]:block px-3 py-1.5 hover:bg-white/10 transition-colors cursor-pointer"
          >
            CURSOR
          </button>

          <button
            type="button"
            onClick={() => setShowControlsHelp(!showControlsHelp)}
            aria-label="Controls help"
            aria-expanded={showControlsHelp}
            title="What do these controls do?"
            className="px-2.5 py-1.5 text-[#67e8f9] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            ?
          </button>
        </div>

        {showControlsHelp && (
          <div className="mt-1.5 p-3.5 border border-white/25 w-72 text-[11px] text-white/90 normal-case bg-[#09090b]/95 backdrop-blur-xl leading-relaxed font-sans shadow-2xl">
            <p className="font-mono text-[9px] tracking-[0.24em] uppercase text-[#ff5500] mb-2">
              Gesture Controls
            </p>
            <ul className="space-y-1 text-[11px] mb-2.5">
              <li><strong>Index up:</strong> Move cursor</li>
              <li><strong>Hover 3s:</strong> Select (3..2..1)</li>
              <li><strong>Index + middle up:</strong> Scroll</li>
              <li><strong>Thumb + middle pinch:</strong> Right click</li>
            </ul>
            <p className="border-t border-white/15 pt-2">
              <strong className="text-[#67e8f9] uppercase">Audio:</strong> Ambient generative soundscape.
            </p>
          </div>
        )}
      </aside>

      {/* Mobile Audio Quick Toggle */}
      <div className="md:hidden fixed top-6 right-6 z-50 pointer-events-auto">
        <button
          type="button"
          onClick={() => setIsMuted(!isMuted)}
          role="switch"
          aria-checked={!isMuted}
          aria-label="Toggle Ambient Audio"
          className={`flex items-center gap-1.5 min-h-11 text-[11px] tracking-widest uppercase font-mono text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5500] ${
            !isMuted ? "font-bold" : ""
          }`}
        >
          <span>AUDIO:</span>
          <span className="font-bold">
            {isMuted ? "OFF" : "ON"}
          </span>
        </button>
      </div>

      {/* Top Left Logo Mark (LJ Monogram) */}
      <div className="absolute md:fixed top-8 left-6 md:left-10 z-50 mix-blend-difference pointer-events-none">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" className="opacity-100 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]">
          {/* L */}
          <path d="M2 2 H6 V14 H14 V18 H2 Z" />
          {/* J */}
          <path d="M22 22 H18 V10 H10 V6 H22 Z" />
        </svg>
      </div>
    </>
  );
}
