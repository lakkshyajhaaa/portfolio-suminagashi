"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site";

const profiles = [
  { name: "GITHUB", href: site.github },
  { name: "LINKEDIN", href: site.linkedin },
];

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
    } catch {
      // Clipboard blocked: the address is on screen and can be selected by hand
    }
  };

  return (
    <section id="contact" className="relative min-h-[100dvh] w-full">
      {/* Large type inverts the ink; the address sits in normal flow above it on its own plate */}
      <div className="flex min-h-[100dvh] w-full flex-col justify-between gap-16 px-6 py-24 pb-32 md:p-24 md:px-32">
        <h2 className="font-sans text-[3rem] md:text-[6rem] tracking-[-0.05em] font-bold text-white leading-[0.8] whitespace-nowrap mix-blend-difference">
          CONTACT.
        </h2>

        <div className="flex flex-col items-center gap-8">
          <a href={`mailto:${site.email}`} className="group flex flex-col items-center mix-blend-difference">
            <span className="font-sans text-[9vw] md:text-[8vw] tracking-tighter font-bold text-white leading-none whitespace-nowrap">
              CONNECT ON MAIL
            </span>
            <span className="mt-3 h-[2px] w-0 bg-white transition-[width] duration-700 ease-out group-hover:w-full group-focus-visible:w-full" />
          </a>

          <div className="plate relative flex max-w-full flex-col items-center sm:flex-row">
            <span className="px-5 py-3 select-all">{site.email}</span>
            <button
              type="button"
              onClick={copyEmail}
              className="label min-h-11 w-full cursor-pointer border-t border-white/20 px-5 py-3 transition-colors hover:bg-white hover:text-black sm:w-40 sm:border-l sm:border-t-0"
            >
              <span aria-live="polite">{copied ? "COPIED" : "COPY EMAIL"}</span>
            </button>
          </div>

          <div className="flex flex-row gap-12 md:gap-32 mix-blend-difference">
            {profiles.map((profile) => (
              <a
                key={profile.name}
                href={profile.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col items-center py-2"
              >
                <span className="font-sans text-[6vw] md:text-[4vw] tracking-tighter font-bold text-white leading-none whitespace-nowrap">
                  {profile.name}
                </span>
                <span className="mt-2 h-[2px] w-0 bg-white transition-[width] duration-700 ease-out group-hover:w-full group-focus-visible:w-full" />
              </a>
            ))}
          </div>
        </div>

        <p className="plate relative self-start px-4 py-2 text-sm md:self-end">© {site.name}</p>
      </div>
    </section>
  );
}
