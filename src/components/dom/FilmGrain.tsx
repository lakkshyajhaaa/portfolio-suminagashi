"use client";

import { useEffect, useRef } from "react";

export default function FilmGrain() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Pre-generate 4 fine 1:1 CSS-pixel noise tiles for zero-cost 24fps ultra-fine grain
    const TILE = 256;
    const tiles: HTMLCanvasElement[] = Array.from({ length: 4 }, () => {
      const off = document.createElement("canvas");
      off.width = TILE;
      off.height = TILE;
      const oCtx = off.getContext("2d")!;
      const imgData = oCtx.createImageData(TILE, TILE);
      const buf32 = new Uint32Array(imgData.data.buffer);

      for (let i = 0; i < buf32.length; i++) {
        const r = Math.random();
        if (r > 0.6) {
          const v = Math.floor(195 + Math.random() * 60);
          const a = Math.floor(14 + Math.random() * 26);
          buf32[i] = (a << 24) | (v << 16) | (v << 8) | v;
        } else if (r < 0.25) {
          const a = Math.floor(12 + Math.random() * 24);
          buf32[i] = (a << 24) | 0x000000;
        } else {
          buf32[i] = 0;
        }
      }
      oCtx.putImageData(imgData, 0, 0);
      return off;
    });

    const patterns = tiles
      .map((t) => ctx.createPattern(t, "repeat"))
      .filter((p): p is CanvasPattern => p !== null);

    let frame = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      frame = 0;
    };
    resize();
    window.addEventListener("resize", resize);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animId = 0;
    let lastTime = 0;
    const fpsInterval = 1000 / 24;

    const renderGrain = (now: number) => {
      animId = requestAnimationFrame(renderGrain);
      if (now - lastTime < fpsInterval || patterns.length === 0) return;
      if (still.matches && frame > 0) return;
      lastTime = now;

      const pat = patterns[frame % patterns.length];
      frame++;

      const ox = Math.floor(Math.random() * TILE);
      const oy = Math.floor(Math.random() * TILE);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(-ox, -oy);
      ctx.fillStyle = pat;
      ctx.fillRect(ox, oy, canvas.width, canvas.height);
      ctx.restore();
    };

    animId = requestAnimationFrame(renderGrain);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 pointer-events-none opacity-85"
    />
  );
}
