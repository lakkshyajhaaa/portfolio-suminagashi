import { ogCard, ogSize } from "@/lib/ogCard";
import { getProjects } from "@/lib/projects";
import { site } from "@/lib/site";

export const dynamic = "force-static";
export const alt = "Project preview";
export const size = ogSize;
export const contentType = "image/png";

// Drawn at build time, so nothing reads the project files on the live server
export function generateStaticParams() {
  return getProjects().map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjects().find((p) => p.slug === slug);

  return ogCard({
    label: `${project?.type ?? "WORK"} //`,
    title: `${project?.name ?? site.name}.`,
    footer: `${site.name} · ${project?.role ?? site.role}`,
  });
}
