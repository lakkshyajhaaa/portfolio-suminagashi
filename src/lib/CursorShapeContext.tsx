"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export interface CursorShapeData {
  dataUrl: string;
  width: number;
  height: number;
  rawDrawingUrl?: string;
}

interface CursorShapeContextValue {
  customShape: CursorShapeData | null;
  setCustomShape: (shape: CursorShapeData | null) => void;
  isPaintOpen: boolean;
  setIsPaintOpen: (open: boolean) => void;
  isOverlayActive: boolean;
  setIsOverlayActive: (active: boolean) => void;
}

const STORAGE_KEY = "portfolio-custom-cursor-shape";

const CursorShapeContext = createContext<CursorShapeContextValue>({
  customShape: null,
  setCustomShape: () => {},
  isPaintOpen: false,
  setIsPaintOpen: () => {},
  isOverlayActive: false,
  setIsOverlayActive: () => {},
});

export function CursorShapeProvider({ children }: { children: React.ReactNode }) {
  const [customShape, setCustomShapeState] = useState<CursorShapeData | null>(null);
  const [isPaintOpen, setIsPaintOpen] = useState(false);
  const [isOverlayActive, setIsOverlayActive] = useState(false);

  // Restore shape from sessionStorage if the user already drew one this session
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CursorShapeData;
        if (parsed?.dataUrl && parsed?.width && parsed?.height) {
          setCustomShapeState(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setCustomShape = useCallback((shape: CursorShapeData | null) => {
    setCustomShapeState(shape);
    try {
      if (shape) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(shape));
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <CursorShapeContext.Provider
      value={{
        customShape,
        setCustomShape,
        isPaintOpen,
        setIsPaintOpen,
        isOverlayActive,
        setIsOverlayActive,
      }}
    >
      {children}
    </CursorShapeContext.Provider>
  );
}

export function useCursorShape() {
  return useContext(CursorShapeContext);
}
