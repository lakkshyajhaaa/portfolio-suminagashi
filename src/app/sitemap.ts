import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/projects";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, priority: 1 },
    ...getProjects().map(({ slug }) => ({
      url: `${site.url}/work/${slug}`,
      priority: 0.8,
    })),
  ];
}
