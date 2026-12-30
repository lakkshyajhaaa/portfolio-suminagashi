"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { Howl } from "howler";

const STORAGE_KEY = "suminagashi_audio";
const listeners = new Set<() => void>();
// Used when storage is unavailable, so the button still works for this visit
let muted: boolean | null = null;

function readMuted() {
  if (muted === null) {
    try {
      muted = localStorage.getItem(STORAGE_KEY) !== "false";
    } catch {
      muted = true;
    }
  }
  return muted;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSoundSystem() {
  const isMuted = useSyncExternalStore(subscribe, readMuted, () => true);
  const track = useRef<Howl | null>(null);

  const setIsMuted = useCallback((next: boolean) => {
    muted = next;
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // ignore storage errors
    }
    listeners.forEach((listener) => listener());
  }, []);

  // The 1.5 MB track is only downloaded once someone turns audio on
  useEffect(() => {
    if (isMuted) {
      track.current?.pause();
      return;
    }

    let cancelled = false;
    (async () => {
      if (!track.current) {
        const { Howl } = await import("howler");
        if (cancelled) return;
        track.current = new Howl({
          src: ["/sound/gigidelaromusic-deep-calm-texture-short-450960.mp3"],
          loop: true,
          volume: 0.5,
        });
      }
      if (!track.current.playing()) {
        track.current.play();
        track.current.fade(0, 0.5, 1000);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isMuted]);

  useEffect(
    () => () => {
      track.current?.unload();
      track.current = null;
    },
    []
  );

  return { isMuted, setIsMuted };
}
