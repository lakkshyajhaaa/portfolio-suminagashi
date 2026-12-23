"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  type: string;
  status: string;
  image?: string;
}

export default function WorkSection() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data) => setProjects(data))
      .catch((err) => console.error("Failed to load projects", err));
  }, []);

  return (
    <section
      id="work"
      className="relative flex min-h-[130dvh] w-full flex-col md:flex-row justify-between gap-12 px-6 py-24 md:p-24 md:px-32 bg-transparent"
    >
      {/* Sticky Brutalist Directory Header + Image-Only Hover Preview */}
      <div className="flex flex-col pointer-events-auto md:sticky md:top-24 md:self-start shrink-0 md:w-[340px] lg:w-[400px]">
        <div className="flex flex-col mix-blend-difference">
          <span className="font-sans text-[10px] tracking-[0.4em] font-bold text-white uppercase z-10">
            WORK // SELECTED PROJECTS
          </span>
          <h2 className="font-sans text-[3.5rem] md:text-[6rem] tracking-[-0.05em] font-bold text-white leading-[0.8] mt-4 z-10">
            INDEX.
          </h2>
        </div>

        {/* Pure Image Preview on Hover */}
        <div className="hidden md:block mt-10 aspect-[16/10] w-full">
          <AnimatePresence mode="wait">
            {hoveredProject && (
              <motion.div
                key={hoveredProject.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full overflow-hidden border border-white/20 bg-black/50 shadow-2xl pointer-events-none"
              >
                <img
                  src={hoveredProject.image || `/projects/${hoveredProject.slug}.jpg`}
                  alt={hoveredProject.name}
                  className="w-full h-full object-cover"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Scaled Brutalist Project List (Right Aligned) */}
      <div className="mt-8 md:mt-24 ml-auto flex flex-col items-end gap-6 md:gap-10 pointer-events-auto w-full md:max-w-[55vw] pb-24">
        {projects.map((project) => (
          <Link
            key={project.id}
            href={`/work/${project.slug}`}
            onMouseEnter={() => setHoveredProject(project)}
            onMouseLeave={() => setHoveredProject(null)}
            onFocus={() => setHoveredProject(project)}
            onBlur={() => setHoveredProject(null)}
            className="flex flex-col items-end group cursor-pointer"
          >
            <div className="flex flex-col md:flex-row items-end md:items-baseline gap-1 md:gap-6">
              <span className="font-sans text-[8px] md:text-[10px] tracking-widest text-white font-bold mb-1 md:mb-3 opacity-65 group-hover:opacity-100 transition-all duration-500 group-hover:-translate-x-2 md:group-hover:-translate-x-6 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
                {project.id} // {project.type} // {project.status}
              </span>
              <h3 className="font-sans text-[6vw] sm:text-[7vw] md:text-[3.25rem] lg:text-[4.25rem] tracking-[-0.05em] font-bold text-white leading-[0.9] mix-blend-difference transition-all duration-500 group-hover:-translate-x-2 md:group-hover:-translate-x-6 whitespace-nowrap">
                {project.name}
              </h3>
            </div>
            {/* Subtle underline that expands on hover */}
            <div className="w-0 h-[2px] bg-white mix-blend-difference group-hover:w-[105%] group-hover:-translate-x-2 md:group-hover:-translate-x-6 transition-all duration-700 ease-out mt-1 md:mt-2" />
          </Link>
        ))}
      </div>
    </section>
  );
}
