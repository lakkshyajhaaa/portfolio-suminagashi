import Link from "next/link";

const experience = [
  {
    role: "Software Engineering Intern",
    place: "COE-FS, Thapar",
    dates: "Mar 2026 – Now",
    summary:
      "Scoping and shipping the frontend of a research platform with 100+ active users.",
    href: "/work/coefs-platform",
  },
  {
    role: "Software Engineering Intern",
    place: "CTD, Thapar",
    dates: "Jan – Mar 2026",
    summary:
      "Built the attendance platform used by 3,000+ students and trainers, from requirements to launch.",
    href: "/work/ctd-platform",
  },
  {
    role: "Open Source Contributor",
    place: "LibreCube",
    dates: "Merged",
    summary:
      "Wrote the converter that moves XTCE telemetry schemas into Yamcs mission databases.",
    href: "/work/librecube",
  },
];

const leadership = [
  { role: "Innovator", place: "COE-DS&AI", dates: "Aug 2025 – Now" },
  { role: "Senior Coordinator", place: "CTD", dates: "Oct 2024 – Now" },
];

const skills = [
  { name: "Languages", items: "Python, TypeScript, JavaScript, C, C++" },
  { name: "Machine learning", items: "scikit-learn, NumPy, Pandas, risk scoring" },
  { name: "Web", items: "React, Next.js, FastAPI, PostgreSQL, Prisma" },
  { name: "Tooling", items: "Docker, Nginx, Git, Figma" },
];

const notes = [
  {
    title: "How I work",
    body: "First-principles reasoning, rapid iteration, and close collaboration with people who care deeply about what they ship.",
  },
  {
    title: "Philosophy",
    body: "Tools evolve. Curiosity remains. Everything here started as a question worth building an answer for.",
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="relative w-full px-6 py-24 md:p-24 md:px-32">
      <div className="grid w-full grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-sans text-[3rem] md:text-[5.5rem] tracking-[-0.05em] font-bold text-white leading-[0.8] whitespace-nowrap">
            ABOUT.
          </h2>
        </div>

        <div className="plate relative flex flex-col divide-y divide-white/20 lg:col-span-8">
          <div className="flex flex-col items-start gap-6 p-6 md:p-10">
            <p className="max-w-[60ch] text-lg md:text-2xl leading-relaxed md:leading-snug tracking-tight text-balance">
              I build data-driven, decision-oriented systems, from risk-scoring
              frameworks for AI inference to full-stack platforms for thousands
              of users.
            </p>
            <p className="text-base text-white/75">
              Computer Engineering at Thapar Institute, 2024–2028.
            </p>
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="plate-button"
            >
              VIEW RESUME ↘
            </a>
          </div>

          <div className="p-6 md:p-10">
            <h3 className="label text-ember">Experience</h3>
            <ol className="mt-3 divide-y divide-white/10">
              {experience.map((job) => (
                <li key={job.href}>
                  <Link
                    href={job.href}
                    className="group grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[9rem_1fr]"
                  >
                    <span className="text-sm leading-6 text-white/65 tabular-nums">{job.dates}</span>
                    <span className="flex flex-col gap-1">
                      <span className="font-bold transition-colors group-hover:text-ember">
                        {job.role}, {job.place} <span aria-hidden="true">↘</span>
                      </span>
                      <span className="max-w-[60ch] leading-relaxed text-white/80">{job.summary}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid gap-10 p-6 md:p-10 sm:grid-cols-2">
            <div>
              <h3 className="label text-ember">Skills</h3>
              <dl className="mt-5 flex flex-col gap-4">
                {skills.map((skill) => (
                  <div key={skill.name}>
                    <dt className="font-bold">{skill.name}</dt>
                    <dd className="text-white/80">{skill.items}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3 className="label text-ember">Leadership</h3>
              <ul className="mt-5 flex flex-col gap-4">
                {leadership.map((item) => (
                  <li key={item.place}>
                    <span className="block font-bold">
                      {item.role}, {item.place}
                    </span>
                    <span className="text-white/80 tabular-nums">{item.dates}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-10 p-6 md:p-10 sm:grid-cols-2">
            {notes.map((note) => (
              <div key={note.title}>
                <h3 className="label text-ember">{note.title}</h3>
                <p className="mt-4 leading-relaxed text-white/80">{note.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
