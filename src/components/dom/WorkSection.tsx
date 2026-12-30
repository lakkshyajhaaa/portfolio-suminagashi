"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProjectSummary } from "@/lib/projects";

export default function WorkSection({ projects }: { projects: ProjectSummary[] }) {
  // The last project pointed at stays on show, so the preview is never an empty gap
  const [activeSlug, setActiveSlug] = useState(projects[0]?.slug);

  return (
    <section
      id="work"
      className="relative flex w-full flex-col justify-between gap-12 px-6 py-24 md:p-24 md:px-32 lg:flex-row"
    >
      <div className="shrink-0 lg:sticky lg:top-24 lg:w-[340px] lg:self-start xl:w-[440px]">
        <h2 className="font-sans text-[3.5rem] md:text-[6rem] tracking-[-0.05em] font-bold text-white leading-[0.8] whitespace-nowrap">
          WORK.
        </h2>

        {/* Decorative: every project's image is also on its own page */}
        <div aria-hidden="true" className="plate relative mt-10 hidden aspect-[16/9] w-full overflow-hidden lg:block">
          {projects.map((project) => (
            <Image
              key={project.slug}
              src={project.image}
              alt=""
              fill
              sizes="440px"
              loading={project === projects[0] ? "eager" : "lazy"}
              className={`object-cover transition-opacity duration-300 ${
                project.slug === activeSlug ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>
      </div>

      <ul className="flex w-full flex-col gap-16 lg:mt-24 lg:max-w-[52vw] lg:items-end lg:gap-14">
        {projects.map((project) => (
          <li key={project.slug} className="w-full lg:w-auto">
            <Link
              href={`/work/${project.slug}`}
              onMouseEnter={() => setActiveSlug(project.slug)}
              onFocus={() => setActiveSlug(project.slug)}
              className="group flex flex-col lg:items-end"
            >
              <span className="plate relative mb-5 block aspect-[16/9] w-full overflow-hidden lg:hidden">
                <Image src={project.image} alt="" fill sizes="(min-width: 1024px) 1px, 100vw" className="object-cover" />
              </span>

              {/* No transform or opacity on the wrappers: either would stop the name inverting the ink behind it */}
              <h3 className="font-sans text-[9.5vw] md:text-[4rem] lg:text-[4.25rem] tracking-[-0.05em] font-bold text-white leading-[0.9] mix-blend-difference whitespace-nowrap transition-transform duration-500 ease-out lg:group-hover:-translate-x-6">
                {project.name}
              </h3>
              <span className="mt-2 block h-[2px] w-0 bg-white mix-blend-difference transition-[width] duration-700 ease-out group-hover:w-full group-focus-visible:w-full" />

              <span className="plate relative mt-3 flex max-w-xl flex-col gap-2 px-5 py-4">
                <span className="label text-white">
                  <span className="text-ember">{project.number}</span> {project.type}
                </span>
                <span className="line-clamp-3 leading-relaxed text-white/80">{project.excerpt}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
