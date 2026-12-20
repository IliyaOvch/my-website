import type { Metadata } from "next";
import Link from "next/link";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <main id="main" className="section-y">
        <div className="container-x max-w-3xl text-center">
          <p className="text-eyebrow text-muted">Error 404</p>
          <h1 className="text-hero mt-4">
            This page doesn&apos;t exist.
            <br />
            <span className="text-accent-text">Yours could.</span>
          </h1>
          <p className="text-lead mx-auto mt-6 max-w-xl">
            The link may be old or mistyped. Try our work, or tell us about the site you want built.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/work" className="btn btn-primary">
              See our work
            </Link>
            <Link href="/" className="btn btn-ghost">
              Go home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
