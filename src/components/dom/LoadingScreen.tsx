"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { useCursorShape, CursorShapeData } from "@/lib/CursorShapeContext";

type Tool = "brush" | "fill" | "eraser" | "line" | "rect" | "oval";
type BrushSize = 8 | 16 | 28;

const CANVAS_W = 480;
const CANVAS_H = 320;
const MAX_HISTORY = 20;

export default function LoadingScreen() {
  const pathname = usePathname();
  const isHomepage = pathname === "/";
  const { customShape, setCustomShape, isPaintOpen, setIsPaintOpen, setIsOverlayActive } = useCursorShape();

  const [show, setShow] = useState(true);
  const [tool, setTool] = useState<Tool>("brush");
  const [brushSize, setBrushSize] = useState<BrushSize>(16);
  const [shapeFilled, setShapeFilled] = useState<boolean>(true);
  const [hasDrawn, setHasDrawn] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);

  // Skip the start screen when navigating directly to a section hash (e.g. /#work)
  useEffect(() => {
    try {
      if (window.location.hash) {
        setShow(false);
      }
    } catch {
      // ignore
    }
  }, []);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const [canUndo, setCanUndo] = useState(false);

  const isVisible = (show && isHomepage) || isPaintOpen;

  useEffect(() => {
    setIsOverlayActive(isVisible);
    return () => setIsOverlayActive(false);
  }, [isVisible, setIsOverlayActive]);

  // Restore last drawn artwork onto the canvas whenever the Paint window opens
  useEffect(() => {
    if (!isVisible || !customShape?.rawDrawingUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      setHasDrawn(true);
    };
    img.src = customShape.rawDrawingUrl;
  }, [isVisible, customShape?.rawDrawingUrl]);

  // Save current canvas snapshot for Undo
  const pushHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    historyRef.current.push(snap);
    if (historyRef.current.length > MAX_HISTORY) {
      historyRef.current.shift();
    }
    setCanUndo(historyRef.current.length > 0);
  }, []);

  const checkHasDrawn = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return false;
    const data = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 10) {
        setHasDrawn(true);
        return true;
      }
    }
    setHasDrawn(false);
    return false;
  }, []);

  const handleUndo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length === 0) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const prev = historyRef.current.pop();
    if (prev) {
      ctx.putImageData(prev, 0, 0);
    }
    setCanUndo(historyRef.current.length > 0);
    checkHasDrawn();
  }, [checkHasDrawn]);

  const handleClear = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    pushHistory();
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    setHasDrawn(false);
  }, [pushHistory]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: Math.max(0, Math.min(CANVAS_W, (e.clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(CANVAS_H, (e.clientY - rect.top) * scaleY)),
    };
  };

  // Iterative scanline flood fill on transparent/black canvas
  const floodFill = (startX: number, startY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const sx = Math.floor(startX);
    const sy = Math.floor(startY);
    if (sx < 0 || sx >= CANVAS_W || sy < 0 || sy >= CANVAS_H) return;

    const img = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const data = img.data;
    const startAlpha = data[(sy * CANVAS_W + sx) * 4 + 3];
    const targetFilled = startAlpha < 128; // Fill transparent region with black; if already filled, no-op
    if (!targetFilled) return;

    const visited = new Uint8Array(CANVAS_W * CANVAS_H);
    const stack: number[] = [sx, sy];

    while (stack.length > 0) {
      const y = stack.pop()!;
      const x = stack.pop()!;
      const idx = y * CANVAS_W + x;
      if (visited[idx]) continue;
      if (data[idx * 4 + 3] >= 128) continue;

      visited[idx] = 1;
      data[idx * 4] = 10;
      data[idx * 4 + 1] = 10;
      data[idx * 4 + 2] = 10;
      data[idx * 4 + 3] = 255;

      if (x > 0) stack.push(x - 1, y);
      if (x < CANVAS_W - 1) stack.push(x + 1, y);
      if (y > 0) stack.push(x, y - 1);
      if (y < CANVAS_H - 1) stack.push(x, y + 1);
    }

    ctx.putImageData(img, 0, 0);
    setHasDrawn(true);
  };

  const drawShapeOnCtx = (
    ctx: CanvasRenderingContext2D,
    activeTool: Tool,
    p1: { x: number; y: number },
    p2: { x: number; y: number },
    filled: boolean,
    strokeW: number
  ) => {
    ctx.save();
    ctx.strokeStyle = "#0a0a0a";
    ctx.fillStyle = "#0a0a0a";
    ctx.lineWidth = strokeW;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (activeTool === "line") {
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    } else if (activeTool === "rect") {
      const x = Math.min(p1.x, p2.x);
      const y = Math.min(p1.y, p2.y);
      const w = Math.abs(p2.x - p1.x);
      const h = Math.abs(p2.y - p1.y);
      if (filled) {
        ctx.fillRect(x, y, w, h);
      } else {
        ctx.strokeRect(x, y, w, h);
      }
    } else if (activeTool === "oval") {
      const cx = (p1.x + p2.x) / 2;
      const cy = (p1.y + p2.y) / 2;
      const rx = Math.abs(p2.x - p1.x) / 2;
      const ry = Math.abs(p2.y - p1.y) / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
      if (filled) {
        ctx.fill();
      } else {
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);

    if (tool === "fill") {
      pushHistory();
      floodFill(pt.x, pt.y);
      return;
    }

    pushHistory();
    isDrawingRef.current = true;
    startPosRef.current = pt;
    lastPosRef.current = pt;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    if (tool === "brush" || tool === "eraser") {
      ctx.save();
      ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
      ctx.fillStyle = "#0a0a0a";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (tool === "brush") setHasDrawn(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const pt = getCanvasPoint(e);

    if (tool === "brush" || tool === "eraser") {
      const canvas = canvasRef.current;
      if (!canvas || !lastPosRef.current) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      ctx.save();
      ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
      ctx.strokeStyle = "#0a0a0a";
      ctx.lineWidth = brushSize;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();

      lastPosRef.current = pt;
      if (tool === "brush") setHasDrawn(true);
    } else if ((tool === "line" || tool === "rect" || tool === "oval") && startPosRef.current) {
      const preview = previewCanvasRef.current;
      if (!preview) return;
      const pCtx = preview.getContext("2d");
      if (!pCtx) return;
      pCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      drawShapeOnCtx(pCtx, tool, startPosRef.current, pt, shapeFilled, brushSize);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const pt = getCanvasPoint(e);

    if ((tool === "line" || tool === "rect" || tool === "oval") && startPosRef.current) {
      const preview = previewCanvasRef.current;
      if (preview) {
        preview.getContext("2d")?.clearRect(0, 0, CANVAS_W, CANVAS_H);
      }
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        drawShapeOnCtx(ctx, tool, startPosRef.current, pt, shapeFilled, brushSize);
      }
      setHasDrawn(true);
    } else if (tool === "eraser") {
      checkHasDrawn();
    }

    startPosRef.current = null;
    lastPosRef.current = null;
  };

  // Crop bounding box, normalize drawn pixels to solid mask, and scale for cursor
  const exportDrawnShape = useCallback((): CursorShapeData | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;

    const img = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const data = img.data;

    let minX = CANVAS_W;
    let minY = CANVAS_H;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < CANVAS_H; y++) {
      for (let x = 0; x < CANVAS_W; x++) {
        const a = data[(y * CANVAS_W + x) * 4 + 3];
        if (a > 10) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) return null;

    const pad = 4;
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(CANVAS_W - 1, maxX + pad);
    maxY = Math.min(CANVAS_H - 1, maxY + pad);

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;

    // Normalize scale so cursor stays in a crisp 64px..240px footprint
    const maxCursorW = 240;
    const maxCursorH = 180;
    const minCursorDim = 64;
    let scale = Math.min(maxCursorW / cropW, maxCursorH / cropH, 1.35);
    if (Math.max(cropW, cropH) * scale < minCursorDim) {
      scale = minCursorDim / Math.max(cropW, cropH);
    }

    const outW = Math.round(cropW * scale);
    const outH = Math.round(cropH * scale);

    const offscreen = document.createElement("canvas");
    offscreen.width = outW;
    offscreen.height = outH;
    const oCtx = offscreen.getContext("2d");
    if (!oCtx) return null;

    oCtx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, outW, outH);

    // Ensure mask RGB is pure white (alpha channel controls mask shape)
    const outImg = oCtx.getImageData(0, 0, outW, outH);
    const od = outImg.data;
    for (let i = 0; i < od.length; i += 4) {
      if (od[i + 3] > 0) {
        od[i] = 255;
        od[i + 1] = 255;
        od[i + 2] = 255;
      }
    }
    oCtx.putImageData(outImg, 0, 0);

    return {
      dataUrl: offscreen.toDataURL("image/png"),
      width: outW,
      height: outH,
      rawDrawingUrl: canvas.toDataURL("image/png"),
    };
  }, []);

  const closeOverlay = useCallback(() => {
    setShow(false);
    setIsPaintOpen(false);
  }, [setIsPaintOpen]);

  const handleApplyAndEnter = useCallback(() => {
    const shape = exportDrawnShape();
    if (shape) {
      setCustomShape(shape);
      closeOverlay();
    } else {
      setIsHelpOpen(true);
    }
  }, [exportDrawnShape, setCustomShape, closeOverlay]);

  const handleSkip = useCallback(() => {
    setCustomShape(null);
    closeOverlay();
  }, [setCustomShape, closeOverlay]);

  // Keyboard shortcuts: Ctrl/Cmd+Z for undo, Escape to skip
  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      } else if (e.key === "Escape") {
        if (isHelpOpen) {
          setIsHelpOpen(false);
        } else {
          handleSkip();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVisible, isHelpOpen, handleUndo, handleSkip]);

  const tools: { id: Tool; label: string; glyph: string }[] = [
    { id: "brush", label: "Brush", glyph: "✎" },
    { id: "fill", label: "Fill", glyph: "▧" },
    { id: "eraser", label: "Eraser", glyph: "⌫" },
    { id: "line", label: "Line", glyph: "╱" },
    { id: "rect", label: "Rectangle", glyph: "▭" },
    { id: "oval", label: "Oval", glyph: "◯" },
  ];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="ms-paint-start"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] bg-[#0a0a0a]/92 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 pointer-events-auto select-none"
        >
          {/* Classic Win95/98 MS Paint Window */}
          <div
            className="w-full max-w-[700px] bg-[#c0c0c0] text-black flex flex-col shadow-[6px_6px_0px_rgba(0,0,0,0.65)]"
            style={{
              borderTop: "2px solid #ffffff",
              borderLeft: "2px solid #ffffff",
              borderRight: "2px solid #404040",
              borderBottom: "2px solid #404040",
              fontFamily: "'MS Sans Serif', Tahoma, Geneva, sans-serif",
            }}
          >
            {/* Title Bar */}
            <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white px-2 py-1 flex items-center justify-between text-xs font-bold tracking-wide">
              <div className="flex items-center gap-1.5">
                <span className="inline-block w-3.5 h-3.5 bg-white/90 text-[#000080] text-[10px] leading-[14px] text-center font-mono">
                  ✎
                </span>
                <span>lakkshyajha.cursor</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleSkip}
                  title="Minimize / Skip"
                  className="w-4 h-3.5 bg-[#c0c0c0] text-black text-[10px] leading-none flex items-center justify-center font-bold border-t border-l border-white border-r border-b border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040]"
                >
                  _
                </button>
                <button
                  type="button"
                  onClick={handleSkip}
                  title="Close & Skip"
                  className="w-4 h-3.5 bg-[#c0c0c0] text-black text-[10px] leading-none flex items-center justify-center font-bold border-t border-l border-white border-r border-b border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040]"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Menu Bar */}
            <div className="flex items-center gap-3 px-2 py-0.5 text-[11px] border-b border-[#808080]">
              <button
                type="button"
                onClick={handleClear}
                className="hover:bg-[#000080] hover:text-white px-1 cursor-pointer"
              >
                <span className="underline">F</span>ile (New)
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo}
                className="hover:bg-[#000080] hover:text-white px-1 disabled:opacity-40 cursor-pointer"
              >
                <span className="underline">E</span>dit (Undo)
              </button>
              <span className="text-black/70 px-1">
                <span className="underline">I</span>mage
              </span>
              <button
                type="button"
                onClick={() => setIsHelpOpen(true)}
                className="hover:bg-[#000080] hover:text-white px-1 cursor-pointer"
              >
                <span className="underline">H</span>elp
              </button>
            </div>

            {/* Main Workspace: Left Toolbox + Canvas */}
            <div className="flex flex-col sm:flex-row gap-2 p-2 bg-[#c0c0c0]">
              {/* Left Toolbox */}
              <div className="flex sm:flex-col items-center sm:items-stretch justify-between sm:justify-start gap-2 shrink-0">
                <div className="grid grid-cols-6 sm:grid-cols-2 gap-1 p-1 bg-[#c0c0c0] border-t border-l border-[#808080] border-r border-b border-r-white border-b-white">
                  {tools.map((t) => {
                    const activeTool = tool === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTool(t.id)}
                        title={t.label}
                        className={`w-7 h-7 flex items-center justify-center text-sm cursor-pointer ${
                          activeTool
                            ? "bg-[#e0e0e0] border-t-2 border-l-2 border-[#404040] border-r border-b border-r-white border-b-white font-bold"
                            : "bg-[#c0c0c0] border-t border-l border-white border-r border-b border-r-[#404040] border-b-[#404040] hover:bg-[#d4d4d4]"
                        }`}
                      >
                        {t.glyph}
                      </button>
                    );
                  })}
                </div>

                {/* Tool Options Box (Brush Size / Shape Fill) */}
                <div className="p-1.5 bg-[#c0c0c0] border-t border-l border-[#808080] border-r border-b border-r-white border-b-white flex sm:flex-col gap-1 items-center">
                  {(tool === "rect" || tool === "oval") ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setShapeFilled(true)}
                        className={`w-full px-1.5 py-0.5 text-[10px] cursor-pointer ${
                          shapeFilled
                            ? "bg-[#000080] text-white"
                            : "bg-[#c0c0c0] text-black border border-[#808080]"
                        }`}
                      >
                        Solid
                      </button>
                      <button
                        type="button"
                        onClick={() => setShapeFilled(false)}
                        className={`w-full px-1.5 py-0.5 text-[10px] cursor-pointer ${
                          !shapeFilled
                            ? "bg-[#000080] text-white"
                            : "bg-[#c0c0c0] text-black border border-[#808080]"
                        }`}
                      >
                        Outline
                      </button>
                    </>
                  ) : (
                    <div className="flex sm:flex-col gap-1 w-full items-center">
                      {([8, 16, 28] as BrushSize[]).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setBrushSize(sz)}
                          title={`Size ${sz}px`}
                          className={`w-7 sm:w-full h-5 flex items-center justify-center cursor-pointer ${
                            brushSize === sz
                              ? "bg-[#000080]"
                              : "hover:bg-[#d4d4d4]"
                          }`}
                        >
                          <span
                            className="rounded-full block"
                            style={{
                              width: sz === 8 ? 5 : sz === 16 ? 9 : 14,
                              height: sz === 8 ? 5 : sz === 16 ? 9 : 14,
                              backgroundColor: brushSize === sz ? "#ffffff" : "#0a0a0a",
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recessed Canvas Container */}
              <div
                className="flex-1 bg-[#808080] p-1.5 overflow-hidden flex items-center justify-center"
                style={{
                  borderTop: "2px solid #404040",
                  borderLeft: "2px solid #404040",
                  borderRight: "2px solid #ffffff",
                  borderBottom: "2px solid #ffffff",
                }}
              >
                <div className="relative w-full aspect-[3/2] bg-white shadow-[2px_2px_0px_#000000] touch-none">
                  <canvas
                    ref={canvasRef}
                    width={CANVAS_W}
                    height={CANVAS_H}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="w-full h-full block cursor-crosshair"
                  />
                  <canvas
                    ref={previewCanvasRef}
                    width={CANVAS_W}
                    height={CANVAS_H}
                    className="pointer-events-none absolute inset-0 w-full h-full block"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="px-2 py-2 border-t border-[#808080] flex flex-wrap items-center justify-between gap-2 bg-[#c0c0c0]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={!canUndo}
                  className="px-2.5 py-1 text-xs bg-[#c0c0c0] border-t border-l border-white border-r-2 border-b-2 border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] disabled:opacity-40 cursor-pointer"
                >
                  Undo
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-2.5 py-1 text-xs bg-[#c0c0c0] border-t border-l border-white border-r-2 border-b-2 border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="px-3 py-1 text-xs bg-[#c0c0c0] border-t border-l border-white border-r-2 border-b-2 border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] cursor-pointer"
                >
                  Skip (Default Box)
                </button>
                <button
                  type="button"
                  onClick={handleApplyAndEnter}
                  className={`px-3.5 py-1 text-xs font-bold cursor-pointer border-t border-l border-white border-r-2 border-b-2 border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] ${
                    hasDrawn
                      ? "bg-[#000080] text-white"
                      : "bg-[#c0c0c0] text-black"
                  }`}
                >
                  Use Shape &amp; Enter →
                </button>
              </div>
            </div>

            {/* Classic MS Paint Status Bar */}
            <div className="px-2 py-0.5 border-t border-white text-[11px] text-[#222] flex items-center justify-start bg-[#c0c0c0]">
              <button
                type="button"
                onClick={() => setIsHelpOpen(true)}
                className="underline hover:text-[#000080] cursor-pointer text-left"
              >
                For help click here
              </button>
            </div>
          </div>

          {/* Retro Help Dialog */}
          {isHelpOpen && (
            <div
              className="fixed inset-0 z-[110] bg-black/40 flex items-center justify-center p-4"
              onClick={() => setIsHelpOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[420px] bg-[#c0c0c0] text-black flex flex-col shadow-[6px_6px_0px_rgba(0,0,0,0.7)]"
                style={{
                  borderTop: "2px solid #ffffff",
                  borderLeft: "2px solid #ffffff",
                  borderRight: "2px solid #404040",
                  borderBottom: "2px solid #404040",
                  fontFamily: "'MS Sans Serif', Tahoma, Geneva, sans-serif",
                }}
              >
                {/* Dialog Title Bar */}
                <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white px-2 py-1 flex items-center justify-between text-xs font-bold">
                  <span>Help — lakkshyajha.cursor</span>
                  <button
                    type="button"
                    onClick={() => setIsHelpOpen(false)}
                    className="w-4 h-3.5 bg-[#c0c0c0] text-black text-[10px] leading-none flex items-center justify-center font-bold border-t border-l border-white border-r border-b border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] cursor-pointer"
                  >
                    ×
                  </button>
                </div>

                {/* Dialog Body */}
                <div className="p-3.5 text-xs leading-relaxed flex flex-col gap-2.5">
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 shrink-0 bg-[#000080] text-white font-bold text-sm flex items-center justify-center border border-[#404040]">
                      ?
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <p className="font-bold">Custom Negative-Color Cursor</p>
                      <p>
                        Draw any shape on the white canvas using the Brush, Fill
                        bucket, Rectangle, or Oval tools.
                      </p>
                      <p>
                        When you click <strong>Use Shape &amp; Enter →</strong>,
                        the default rectangular cursor is replaced with your
                        drawn shape—inverting colors (negative lens) wherever
                        your cursor moves across the site.
                      </p>
                      <p className="text-[#333]">
                        Tip: Use <strong>Fill (▧)</strong> inside a closed loop
                        or pick <strong>Solid</strong> shapes for a bold
                        inverted area. Click <strong>Skip (Default Box)</strong>{" "}
                        anytime to keep the standard 3:2 box.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setIsHelpOpen(false)}
                      className="px-5 py-1 text-xs font-bold bg-[#c0c0c0] border-t border-l border-white border-r-2 border-b-2 border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] cursor-pointer"
                    >
                      OK
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
