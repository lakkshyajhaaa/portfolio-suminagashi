import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

import Scene from "@/components/canvas/Scene";
import { TransitionProvider } from "@/lib/TransitionContext";
import { HandTrackingProvider } from "@/lib/HandTrackingContext";
import { CursorShapeProvider } from "@/lib/CursorShapeContext";
import Navigation from "@/components/dom/Navigation";
import HandCursor from "@/components/dom/HandCursor";
import InvertedCursorBox from "@/components/dom/InvertedCursorBox";
import LoadingScreen from "@/components/dom/LoadingScreen";
import FilmGrain from "@/components/dom/FilmGrain";
import MotionPreferences from "@/components/dom/MotionPreferences";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.role}`, template: `%s | ${site.name}` },
  description: `${site.role} studying Computer Engineering at Thapar Institute.`,
  openGraph: { type: "website", siteName: site.name },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#09090b" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} h-full antialiased`}
    >
      <body id="root" className="min-h-full flex flex-col bg-transparent text-white font-sans selection:bg-white/20">
        <a
          href="#main"
          className="action bg-ink px-5 fixed left-6 top-6 z-[120] -translate-y-24 focus:translate-y-0"
        >
          SKIP TO CONTENT
        </a>
        <MotionPreferences>
        <HandTrackingProvider>
          <CursorShapeProvider>
            <TransitionProvider>
              <Scene />
              <div className="cinematic-film-overlay" aria-hidden="true" />
              <FilmGrain />
              <Navigation />
              <HandCursor />
              <InvertedCursorBox />
              {children}
              <LoadingScreen />
            </TransitionProvider>
          </CursorShapeProvider>
        </HandTrackingProvider>
        </MotionPreferences>
      </body>
    </html>
  );
}
