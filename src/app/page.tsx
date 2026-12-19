import { Metadata } from "next";
import HeroSection from "@/components/dom/HeroSection";
import WorkSection from "@/components/dom/WorkSection";

export const metadata: Metadata = {
  title: "Lakkshya Jha | AI Engineer • Full-Stack Developer • Computer Engineering Student",
  description:
    "Computer Engineering student at Thapar Institute of Engineering & Technology. Explore AI/ML projects, full-stack web development, UI/UX design, open-source contributions, research, and technical leadership by Lakkshya Jha.",
  openGraph: {
    title: "Lakkshya Jha | AI Engineer • Full-Stack Developer",
    description:
      "Computer Engineering student at Thapar Institute showcasing AI/ML, full-stack development, research, design, and open-source projects.",
  },
  twitter: {
    title: "Lakkshya Jha | AI Engineer • Full-Stack Developer",
    description:
      "Portfolio of Lakkshya Jha featuring AI, software engineering, full-stack development, research, and design.",
  },
};

export default function Home() {
  return (
    <main className="flex flex-col w-full bg-transparent overflow-x-clip">
      {/* SECTION 1: STICKY EDITORIAL HERO */}
      <HeroSection />

      {/* SECTION 2: ABOUT / PROFILE WITH STICKY LEFT RAIL */}
      <section
        id="about"
        className="relative w-full px-6 py-24 md:p-24 md:px-32 bg-transparent"
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Sticky Left Column: Title & Resume (mix-blend-difference on sticky element itself so it blends with Scene) */}
          <div className="lg:col-span-5 flex flex-col pointer-events-auto lg:sticky lg:top-24 lg:self-start mix-blend-difference">
            <span className="font-sans text-[10px] tracking-[0.4em] font-bold text-white uppercase">
              PROFILE // ABOUT
            </span>
            <h2 className="font-sans text-[3rem] md:text-[5.5rem] tracking-[-0.05em] font-bold text-white leading-[0.8] mt-4">
              ABOUT.
            </h2>

            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 inline-block font-sans text-[10px] tracking-[0.4em] font-bold text-white uppercase border-[1px] border-white/70 px-8 py-4 hover:bg-white hover:text-black transition-all w-fit"
            >
              DOWNLOAD RESUME ↘
            </a>
          </div>

          {/* Scrolling Right Column: Core Statement, Technical Grids & Compact Narrative */}
          <div className="lg:col-span-7 flex flex-col gap-12 pointer-events-auto">
            {/* Core Architectural Statement (Body Text) */}
            <div className="border-t-[1px] border-white/20 pt-6">
              <p className="font-sans text-base md:text-lg tracking-wide text-white leading-relaxed font-normal drop-shadow-[0_4px_15px_rgba(0,0,0,1)]">
                I build data-driven, decision-oriented systems—from risk-scoring
                frameworks for AI inference to full-stack platforms for
                thousands of users, bridging backend logic with product design.
              </p>
            </div>

            {/* Technical Grids */}
            <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div className="flex flex-col border-t-[1px] border-[#ff5500]/50 pt-4">
                <span className="font-sans text-[10px] tracking-[0.4em] font-bold text-[#ff5500] uppercase mb-3 drop-shadow-[0_2px_8px_rgba(0,0,0,1)]">
                  SKILLS //
                </span>
                <ul className="space-y-1.5 font-sans text-xs font-bold tracking-widest text-white uppercase drop-shadow-[0_4px_15px_rgba(0,0,0,1)]">
                  <li>Python / TS / C++</li>
                  <li>Machine Learning</li>
                  <li>Data Systems</li>
                  <li>Product &amp; Analysis</li>
                </ul>
              </div>

              <div className="flex flex-col border-t-[1px] border-[#ff5500]/50 pt-4">
                <span className="font-sans text-[10px] tracking-[0.4em] font-bold text-[#ff5500] uppercase mb-3 drop-shadow-[0_2px_8px_rgba(0,0,0,1)]">
                  EXPERIENCE //
                </span>
                <ul className="space-y-1.5 font-sans text-xs font-bold tracking-widest text-white uppercase drop-shadow-[0_4px_15px_rgba(0,0,0,1)]">
                  <li>
                    <span className="text-[#ff5500]">SWE INTERN</span> @ COE-FS
                  </li>
                  <li>
                    <span className="text-[#ff5500]">SWE INTERN</span> @ CTD
                  </li>
                  <li>
                    <span className="text-[#ff5500]">OS CONTRIB</span> @ LIBRECUBE
                  </li>
                </ul>
              </div>

              <div className="flex flex-col border-t-[1px] border-[#ff5500]/50 pt-4 col-span-2 sm:col-span-1">
                <span className="font-sans text-[10px] tracking-[0.4em] font-bold text-[#ff5500] uppercase mb-3 drop-shadow-[0_2px_8px_rgba(0,0,0,1)]">
                  LEADERSHIP //
                </span>
                <ul className="space-y-1.5 font-sans text-xs font-bold tracking-widest text-white uppercase drop-shadow-[0_4px_15px_rgba(0,0,0,1)]">
                  <li>
                    <span className="text-[#ff5500]">INNOVATOR</span> @ COE-DS&amp;AI
                  </li>
                  <li>
                    <span className="text-[#ff5500]">SR COORD</span> @ CTD
                  </li>
                </ul>
              </div>
            </div>

            {/* Compact 2x2 Narrative Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="flex flex-col border-t-[1px] border-white/20 pt-4">
                <span className="font-sans text-[10px] tracking-[0.4em] font-bold text-[#ff5500] uppercase mb-3 mix-blend-difference drop-shadow-[0_2px_8px_rgba(0,0,0,1)]">
                  01 // HELLO, WORLD.
                </span>
                <p className="font-sans text-sm md:text-base tracking-wide text-white/90 leading-relaxed font-normal drop-shadow-[0_4px_15px_rgba(0,0,0,1)]">
                  Computer Engineering student at Thapar Institute exploring where
                  software, AI, and visual design intersect.
                </p>
              </div>

              <div className="flex flex-col border-t-[1px] border-white/20 pt-4">
                <span className="font-sans text-[10px] tracking-[0.4em] font-bold text-[#ff5500] uppercase mb-3 mix-blend-difference drop-shadow-[0_2px_8px_rgba(0,0,0,1)]">
                  02 // HOW I WORK
                </span>
                <p className="font-sans text-sm md:text-base tracking-wide text-white/90 leading-relaxed font-normal drop-shadow-[0_4px_15px_rgba(0,0,0,1)]">
                  First-principles reasoning, rapid iteration, and close
                  collaboration with people who care deeply about what they ship.
                </p>
              </div>

              <div className="flex flex-col border-t-[1px] border-white/20 pt-4">
                <span className="font-sans text-[10px] tracking-[0.4em] font-bold text-[#ff5500] uppercase mb-3 mix-blend-difference drop-shadow-[0_2px_8px_rgba(0,0,0,1)]">
                  03 // WHAT I DO
                </span>
                <p className="font-sans text-sm md:text-base tracking-wide text-white/90 leading-relaxed font-normal drop-shadow-[0_4px_15px_rgba(0,0,0,1)]">
                  Full-stack products, ML systems, interactive WebGL experiences,
                  and open-source engineering across Python, TS, React &amp; C++.
                </p>
              </div>

              <div className="flex flex-col border-t-[1px] border-white/20 pt-4">
                <span className="font-sans text-[10px] tracking-[0.4em] font-bold text-[#ff5500] uppercase mb-3 mix-blend-difference drop-shadow-[0_2px_8px_rgba(0,0,0,1)]">
                  04 // PHILOSOPHY
                </span>
                <p className="font-sans text-sm md:text-base tracking-wide text-white/90 leading-relaxed font-normal drop-shadow-[0_4px_15px_rgba(0,0,0,1)]">
                  Tools evolve. Curiosity remains. Everything here started as a
                  question worth building an answer for.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: WORK (STICKY INDEX + SCROLLING LIST) */}
      <WorkSection />

      {/* SECTION 4: CONTACT (STICKY FINALE) */}
      <section id="contact" className="relative min-h-[115dvh] w-full">
        <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between px-6 py-24 pb-32 md:p-24 md:px-32 bg-transparent mix-blend-difference">
          {/* Top Section: Header */}
          <div className="flex flex-col w-full pointer-events-auto">
            <span className="font-sans text-[10px] tracking-[0.4em] font-bold text-[#ff5500] uppercase drop-shadow-[0_0_5px_rgba(255,85,0,0.5)]">
              SAY HELLO //
            </span>
            <h2 className="font-sans text-[3rem] md:text-[6rem] tracking-[-0.05em] font-bold text-white leading-[0.8] mt-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">
              CONTACT.
            </h2>
          </div>

          {/* Center Section: Massive Interaction Node */}
          <div className="w-full flex-grow flex flex-col justify-center items-center pointer-events-auto">
            <a
              href="mailto:3127.lakkshyajha@gmail.com"
              className="group relative flex flex-col items-center mt-8 md:mt-16"
            >
              <span className="font-sans text-[10px] tracking-widest text-[#ffe4e6] font-bold uppercase mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 drop-shadow-[0_0_5px_rgba(255,228,230,0.5)] absolute -top-8">
                SEND EMAIL ↘
              </span>

              <h3 className="font-sans text-[9vw] md:text-[8vw] tracking-tighter font-bold text-white whitespace-nowrap drop-shadow-[0_0_20px_rgba(255,255,255,0.2)] group-hover:text-[#ffe4e6] group-hover:drop-shadow-[0_0_30px_rgba(255,228,230,0.6)] transition-all duration-500 scale-y-110 group-hover:scale-y-100 group-hover:scale-x-105">
                CONNECT ON MAIL
              </h3>

              <div className="w-0 h-[2px] bg-[#ffe4e6] group-hover:w-full transition-all duration-700 ease-out mt-4 md:mt-6" />
            </a>

            <div className="flex flex-row gap-16 md:gap-32 mt-8 md:mt-10">
              <a
                href="https://github.com/lakkshyajhaaa"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex flex-col items-center"
              >
                <span className="font-sans text-[8px] md:text-[10px] tracking-widest text-[#ffe4e6]/50 font-bold uppercase mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 absolute -top-6">
                  VIEW REPOS ↘
                </span>
                <span className="font-sans text-[6vw] md:text-[4vw] tracking-tighter font-bold text-white/70 whitespace-nowrap drop-shadow-[0_0_10px_rgba(255,255,255,0.1)] group-hover:text-[#ffe4e6] group-hover:drop-shadow-[0_0_20px_rgba(255,228,230,0.5)] transition-all duration-500 scale-y-110 group-hover:scale-y-100 group-hover:scale-x-105">
                  GITHUB
                </span>
                <div className="w-0 h-[1px] bg-[#ffe4e6]/70 group-hover:w-full transition-all duration-700 ease-out mt-1" />
              </a>

              <a
                href="https://linkedin.com/in/lakkshyajha"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex flex-col items-center"
              >
                <span className="font-sans text-[8px] md:text-[10px] tracking-widest text-[#ffe4e6]/50 font-bold uppercase mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 absolute -top-6">
                  CONNECT ↘
                </span>
                <span className="font-sans text-[6vw] md:text-[4vw] tracking-tighter font-bold text-white/70 whitespace-nowrap drop-shadow-[0_0_10px_rgba(255,255,255,0.1)] group-hover:text-[#ffe4e6] group-hover:drop-shadow-[0_0_20px_rgba(255,228,230,0.5)] transition-all duration-500 scale-y-110 group-hover:scale-y-100 group-hover:scale-x-105">
                  LINKEDIN
                </span>
                <div className="w-0 h-[1px] bg-[#ffe4e6]/70 group-hover:w-full transition-all duration-700 ease-out mt-1" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
