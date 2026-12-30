import { ogCard, ogSize } from "@/lib/ogCard";
import { site } from "@/lib/site";

export const dynamic = "force-static";
export const alt = `${site.name}, ${site.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ label: "PORTFOLIO //", title: "LAKKSHYA JHA.", footer: site.role });
}
