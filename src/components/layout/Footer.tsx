import Link from "next/link";
import { cacheLife } from "next/cache";
import { site } from "@/config/site";
import { CopyEmail } from "./CopyEmail";
import { Logo } from "./Logo";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const socials = Object.entries(site.social).filter(([, url]) => url) as [string, string][];

export function Footer() {
  return (
    <footer className="border-t border-line bg-bg">
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">{site.tagline}</p>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-eyebrow text-fg">Contact</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <a href={`mailto:${site.email}`} className="break-all hover:text-fg">
                {site.email}
              </a>
              <CopyEmail email={site.email} />
            </li>
            {socials.map(([name, url]) => (
              <li key={name}>
                <a href={url} className="capitalize hover:text-fg" rel="me noopener" target="_blank">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-eyebrow text-fg">Information</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            <li>
              <Link href="/work" className="hover:text-fg">
                Work
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-fg">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-fg">
                Privacy
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-4">
          <h2 className="text-eyebrow text-fg">Have a project in mind?</h2>
          <p className="mt-4 text-sm text-muted">
            Tell us what you need. We reply within {site.replyWithin} with next steps.
          </p>
          <Link href="/start" className="btn btn-primary mt-4 w-full">
            Start a project
          </Link>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="container-x py-6 text-center text-xs text-muted">
          © <CopyrightYear /> {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
