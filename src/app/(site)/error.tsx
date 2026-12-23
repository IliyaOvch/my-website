"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shown inside the normal header and footer when a page fails to render. */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="section-y" role="alert">
      <div className="container-x max-w-3xl text-center">
        <p className="text-eyebrow text-muted">Something broke</p>
        <h1 className="text-hero mt-4">
          That&apos;s on us.
          <br />
          <span className="text-accent-text">Try it again.</span>
        </h1>
        <p className="text-lead mx-auto mt-6 max-w-xl">
          This page didn&apos;t load properly. It&apos;s often temporary, so a second try usually fixes it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => retry()} className="btn btn-primary">
            Try again
          </button>
          <Link href="/" className="btn btn-ghost">
            Go home
          </Link>
        </div>
      </div>
    </section>
  );
}
