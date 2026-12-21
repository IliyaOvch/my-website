import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${site.name} collects when you send a project request, and what we do with it.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  // Describe what the site actually does right now: with a database, requests are stored;
  // in starter mode (no database yet) they are only emailed to us.
  const stored = isSupabaseConfigured();
  return (
    <section className="section-y">
      <article className="container-x max-w-3xl">
        <h1 className="text-h2">Privacy, in plain English</h1>
        <p className="text-lead mt-4">Short version: we only collect what you send us, and we only use it to reply.</p>

        <div className="mt-10 space-y-8 text-muted [&_h2]:text-h3 [&_h2]:text-fg [&_p]:mt-2">
          <section>
            <h2>What we collect</h2>
            <p>
              When you fill in the <Link href="/start" className="text-fg underline underline-offset-2">project form</Link>,
              we {stored ? "save" : "receive by email"} what you typed: your name, email, project type, the features you
              picked, your budget and timeline, any reference links and your project description.
            </p>
            {stored ? (
              <p>
                To stop spam, we also store a one-way scrambled (hashed) version of your IP address. We can&apos;t turn it
                back into your real IP. It only lets us limit how many requests one connection can send per hour.
              </p>
            ) : (
              <p>
                To stop spam, our server briefly keeps a one-way scrambled (hashed) version of your IP address in memory to
                limit how many requests one connection can send per hour. It isn&apos;t saved anywhere.
              </p>
            )}
          </section>

          <section>
            <h2>What we do with it</h2>
            <p>
              We read your request, email you back, and keep it so we can follow up on your project. We don&apos;t sell it,
              share it for advertising, or add you to a mailing list.
            </p>
          </section>

          <section>
            <h2>Who else handles it</h2>
            <p>
              {stored
                ? "Your request is stored with our database provider (Supabase), and the notification email is sent through our email provider (Resend)."
                : "Your request is sent to our inbox through our email provider (Resend)."}{" "}
              The site is hosted on Vercel. They process data only to run these services.
            </p>
          </section>

          <section>
            <h2>Cookies</h2>
            <p>
              We don&apos;t use tracking or advertising cookies. Your browser remembers your light or dark theme choice and
              whether you closed the announcement bar. If you start the project form and leave or refresh the page, your
              answers are kept in that browser tab until you send them or close the tab. All of this stays on your device.
            </p>
          </section>

          <section>
            <h2>Deleting your data</h2>
            <p>
              Email <a href={`mailto:${site.email}`} className="text-fg underline underline-offset-2">{site.email}</a> and
              we&apos;ll delete your request.
            </p>
          </section>
        </div>
      </article>
    </section>
  );
}
