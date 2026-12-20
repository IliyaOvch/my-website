import Link from "next/link";

/** Phase 2 placeholder. The full home page arrives in Phase 4. */
export default function HomePage() {
  return (
    <section className="force-dark bg-bg-hero">
      <div className="container-x flex min-h-[calc(100dvh-6.25rem)] flex-col items-center justify-center py-24 text-center">
        <h1 className="text-hero animate-enter max-w-4xl text-fg">
          Websites built by hand.
          <br />
          <span className="text-accent-text">Built to perform.</span>
        </h1>
        <p className="text-lead mt-6 max-w-2xl">
          Custom sites for small businesses, creators and student projects. Designed, coded and
          launched by <strong className="font-semibold text-fg">the people you talk to</strong>.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/work" className="btn btn-primary">
            See our work
          </Link>
          <Link href="/start" className="btn btn-ghost">
            Start a project
          </Link>
        </div>
      </div>
    </section>
  );
}
