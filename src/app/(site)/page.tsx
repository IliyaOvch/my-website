import type { Metadata } from "next";
import { HowWeBuild } from "@/components/home/HowWeBuild";
import { Hero } from "@/components/home/Hero";
import { PricingTeaser } from "@/components/home/PricingTeaser";
import { ProvenBand } from "@/components/home/ProvenBand";
import { RecentWork } from "@/components/home/RecentWork";
import { SetsUsApart } from "@/components/home/SetsUsApart";
import { Showcase } from "@/components/home/Showcase";
import { SitePicker } from "@/components/home/SitePicker";
import { Testimonials } from "@/components/home/Testimonials";
import { FloatingPill } from "@/components/motion/FloatingPill";
import { ScrollFade } from "@/components/motion/ScrollFade";
import { getPublishedPricing } from "@/lib/data/pricing";
import { getPublishedProjects, getRecentProjects } from "@/lib/data/projects";
import { getPublishedTestimonials } from "@/lib/data/testimonials";
import { ProfessionalServiceJsonLd } from "@/lib/seo/json-ld";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [projects, recent, pricing, testimonials] = await Promise.all([
    getPublishedProjects(),
    getRecentProjects(3),
    getPublishedPricing(),
    getPublishedTestimonials(),
  ]);

  const featured = projects[0];
  const thumbs = projects.map((p) => p.cover_image).filter(Boolean) as string[];

  return (
    <>
      <ProfessionalServiceJsonLd />
      <Hero projects={projects} />
      <ProvenBand projects={projects} />
      {featured ? <Showcase project={featured} /> : null}
      <HowWeBuild project={projects[1] ?? featured} thumbs={thumbs} />
      <SetsUsApart />
      <SitePicker categoriesWithWork={[...new Set(projects.map((p) => p.category))]} />
      <Testimonials items={testimonials} />
      <RecentWork projects={recent} />
      <PricingTeaser features={pricing} />
      <FloatingPill targetId="recent-work" label="See our work" />
      <ScrollFade />
    </>
  );
}
