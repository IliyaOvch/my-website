import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = { title: "Pricing" };

/** Placeholder until Phase 6. */
export default function Page() {
  return (
    <section className="section-y">
      <div className="container-x">
        <PageIntro title="Every site is custom.">This page is being built.</PageIntro>
      </div>
    </section>
  );
}
