import type { ComponentProps, CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getProjects } from "@/lib/projects";

type PageProps = { params: Promise<{ slug: string }> };

// Only the files in src/projects are pages; anything else is a 404
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjects().find((p) => p.slug === slug);
  if (!project) return {};

  return {
    title: project.name,
    description: project.excerpt,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      type: "article",
      url: `/work/${slug}`,
      title: project.name,
      description: project.excerpt,
    },
  };
}

const components = {
  h1: (props: ComponentProps<"h2">) => <h2 className="mt-14 mb-5 text-3xl md:text-5xl tracking-[-0.03em] font-bold first:mt-0" {...props} />,
  h2: (props: ComponentProps<"h2">) => <h2 className="mt-14 mb-5 text-2xl md:text-4xl tracking-[-0.03em] font-bold first:mt-0" {...props} />,
  h3: (props: ComponentProps<"h3">) => <h3 className="mt-8 mb-3 text-lg md:text-xl font-bold" {...props} />,
  p: (props: ComponentProps<"p">) => <p className="mb-5 max-w-[68ch] text-base md:text-lg leading-relaxed text-white/95" {...props} />,
  a: ({ href = "", ...props }: ComponentProps<"a">) => (
    <a
      href={href}
      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="font-bold text-white underline decoration-ember decoration-2 underline-offset-4 transition-colors hover:decoration-white"
      {...props}
    />
  ),
  ul: (props: ComponentProps<"ul">) => <ul className="mb-6 max-w-[68ch] list-disc space-y-2.5 pl-5 leading-relaxed text-white/95 marker:text-ember [&_ul]:mt-2.5 [&_ul]:mb-0" {...props} />,
  ol: (props: ComponentProps<"ol">) => <ol className="mb-6 max-w-[68ch] list-decimal space-y-2.5 pl-5 leading-relaxed text-white/95 marker:text-ember" {...props} />,
  strong: (props: ComponentProps<"strong">) => <strong className="font-bold text-white" {...props} />,
  code: (props: ComponentProps<"code">) => <code className="font-mono font-bold text-[0.88em] text-white [overflow-wrap:anywhere]" {...props} />,
  pre: (props: ComponentProps<"pre">) => <pre tabIndex={0} className="mb-6 overflow-x-auto py-2 text-base md:text-xl leading-relaxed [&_code]:[overflow-wrap:normal]" {...props} />,
};

/** Titles never wrap, so the size is worked out from the name's length to keep it on screen. */
function titleSize(name: string): CSSProperties {
  const ems = (name.length + 1) * 0.66;
  return { fontSize: `min(10rem, calc((100vw - var(--title-gutter)) / ${ems.toFixed(2)}))` };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const projects = getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <main
      id="main"
      className="relative flex min-h-screen flex-col gap-12 px-6 pt-28 pb-32 [--dim:70%] md:px-32 md:pt-24 [--title-gutter:3rem] md:[--title-gutter:17rem]"
    >
      {/* Artwork stays vivid behind the title, then dims for reading */}
      <div aria-hidden="true" className="absolute inset-0 -z-[1] flex flex-col">
        <div className="dim-in h-[26rem] shrink-0" />
        <div className="dimmed grow" />
      </div>

      <Link href="/#work" className="action relative self-start">
        ← ALL WORK
      </Link>

      <h1
        style={titleSize(project.name)}
        className="font-sans tracking-[-0.05em] font-bold text-white leading-[0.9] whitespace-nowrap mix-blend-difference"
      >
        {project.name}.
      </h1>

      <div className="flex w-full max-w-5xl flex-col gap-12">
        <article className="relative">
          <Image
            src={project.image}
            alt={`Preview of ${project.name}`}
            width={2000}
            height={1124}
            sizes="(min-width: 1280px) 1024px, 100vw"
            loading="eager"
            className="h-auto w-full"
          />

          <dl className="grid gap-8 py-12 md:grid-cols-4 md:py-16">
            <div>
              <dt className="label text-white/85">Role</dt>
              <dd className="mt-2">{project.role}</dd>
            </div>
            <div>
              <dt className="label text-white/85">Status</dt>
              <dd className="mt-2 capitalize">{project.status.toLowerCase()}</dd>
            </div>
            <div className="md:col-span-2">
              <dt className="label text-white/85">Stack</dt>
              <dd className="mt-2">{project.techStack.join(", ")}</dd>
            </div>
          </dl>

          <div>
            <MDXRemote source={project.content} components={components} />
          </div>
        </article>

        <Link href={`/work/${next.slug}`} className="group flex flex-col items-end">
          <span className="label relative">Next project</span>
          <span className="mt-4 font-sans text-[9vw] md:text-[4.25rem] tracking-[-0.05em] font-bold leading-[0.9] whitespace-nowrap text-white mix-blend-difference transition-transform duration-500 ease-out md:group-hover:-translate-x-6">
            {next.name} ↘
          </span>
        </Link>
      </div>
    </main>
  );
}
