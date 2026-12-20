import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = { title: "Work" };

/** Placeholder until Phase 5. */
export default function Page() {
  return (
    <section className="section-y">
      <div className="container-x">
        <PageIntro title="Our work">This page is being built.</PageIntro>
      </div>
    </section>
  );
}
