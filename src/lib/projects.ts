import fs from "fs";
import path from "path";
import matter from "gray-matter";

export interface Project {
  /** Position in the index ("01", "02"…). Derived from order, so there are never gaps. */
  number: string;
  slug: string;
  name: string;
  type: string;
  status: string;
  role: string;
  techStack: string[];
  image: string;
  excerpt: string;
  content: string;
}

export type ProjectSummary = Omit<Project, "content">;

const projectsDirectory = path.join(process.cwd(), "src", "projects");

/** First line of prose in the file, with markdown markers stripped. */
function getExcerpt(content: string) {
  const line = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 0 && !/^(#|\[|```|-|\*)/.test(l));

  return (line ?? "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`(.*?)`/g, "$1");
}

/** Every published project, ordered by its frontmatter `id`. Files starting with "_" are drafts. */
export function getProjects(): Project[] {
  return fs
    .readdirSync(projectsDirectory)
    .filter((file) => !file.startsWith("_") && file.endsWith(".mdx"))
    .map((file) => {
      const { data, content } = matter(
        fs.readFileSync(path.join(projectsDirectory, file), "utf8")
      );
      return { file, data, content };
    })
    .sort((a, b) => Number(a.data.id) - Number(b.data.id))
    .map(({ file, data, content }, index) => {
      const slug = file.replace(/\.mdx$/, "");
      return {
        number: String(index + 1).padStart(2, "0"),
        slug,
        name: data.name ?? slug,
        type: data.type ?? "",
        status: data.status ?? "",
        role: data.role ?? "",
        techStack: data.techStack ?? [],
        image: data.image ?? `/projects/${slug}.jpg`,
        excerpt: getExcerpt(content),
        content,
      };
    });
}

export function getProjectSummaries(): ProjectSummary[] {
  return getProjects().map((project) => {
    const { content, ...summary } = project;
    void content;
    return summary;
  });
}
