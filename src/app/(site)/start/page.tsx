import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = { title: "Start a project" };

/** Placeholder until Phase 6. */
export default function Page() {
  return (
    <section className="section-y">
      <div className="container-x">
        <PageIntro title="Tell us about your project.">This page is being built.</PageIntro>
      </div>
    </section>
  );
}
