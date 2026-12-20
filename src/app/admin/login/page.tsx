import type { Metadata } from "next";
import { Suspense } from "react";
import { LogoMark } from "@/components/layout/Logo";
import { site } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

async function Form({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const initialError = sp.error === "not-admin" ? "This account doesn't have admin access." : undefined;
  return <LoginForm next={next} initialError={initialError} />;
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main id="main" className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 font-semibold">
          <LogoMark /> {site.name} admin
        </div>
        <h1 className="text-h2 mt-6">Sign in</h1>
        {isSupabaseConfigured() ? (
          <>
            <p className="mt-2 text-sm text-muted">Admins only. Accounts are created in Supabase, not here.</p>
            <Suspense fallback={<div className="card mt-8 h-64" />}>
              <Form searchParams={searchParams} />
            </Suspense>
          </>
        ) : (
          <div className="card mt-8 text-sm" data-testid="admin-not-configured">
            <p className="font-semibold text-fg">The admin panel isn&apos;t connected yet.</p>
            <p className="mt-2 text-muted">
              The site is running on its built-in sample content. To edit projects, prices and requests here, create a free
              Supabase project and add its keys as environment variables (see &ldquo;Deploy&rdquo; in the README), then redeploy.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
