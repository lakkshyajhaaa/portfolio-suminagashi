import type { Metadata } from "next";
import AboutSection from "@/components/dom/AboutSection";
import ContactSection from "@/components/dom/ContactSection";
import HeroSection from "@/components/dom/HeroSection";
import WorkSection from "@/components/dom/WorkSection";
import { getProjectSummaries } from "@/lib/projects";
import { site } from "@/lib/site";

const description =
  "Computer Engineering student at Thapar Institute of Engineering & Technology. AI and machine learning projects, full-stack development and open-source work by Lakkshya Jha.";

export const metadata: Metadata = {
  title: { absolute: `${site.name} | ${site.role}` },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", title: `${site.name} | ${site.role}`, description },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  email: `mailto:${site.email}`,
  jobTitle: site.role,
  sameAs: [site.github, site.linkedin],
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Thapar Institute of Engineering and Technology",
  },
};

export default function Home() {
  return (
    <main id="main" className="flex flex-col w-full bg-transparent overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <HeroSection />
      <AboutSection />
      <WorkSection projects={getProjectSummaries()} />
      <ContactSection />
    </main>
  );
}
