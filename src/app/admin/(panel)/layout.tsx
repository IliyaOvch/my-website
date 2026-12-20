import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { LogoMark } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Icon } from "@/components/ui/Icon";
import { site } from "@/config/site";
import { requireAdmin } from "@/lib/admin/auth";
import { signOut } from "../login/actions";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const { supabase, email } = await requireAdmin();
  const { count } = await supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new");
  const newCount = count ?? 0;

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn btn-primary">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-[var(--glass)] backdrop-blur-md">
        <div className="flex h-14 items-center justify-between gap-4 px-4 md:px-6">
          <Link href="/admin" className="flex items-center gap-2.5 text-sm font-semibold">
            <LogoMark size={20} /> {site.name} <span className="font-normal text-muted">admin</span>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <Link href="/admin/inquiries?status=new" className="hidden items-center gap-2 rounded-btn px-2 py-1 text-muted hover:text-fg sm:inline-flex">
              New inquiries <span className={`pill ${newCount ? "pill-gold" : "pill-muted"}`} data-testid="new-count">{newCount}</span>
            </Link>
            <ThemeToggle />
            <Link href="/" className="hidden rounded-btn px-2 py-1 text-muted hover:text-fg md:inline">
              View site
            </Link>
            <form action={signOut}>
              <button type="submit" className="btn btn-ghost btn-sm" title={email ? `Signed in as ${email}` : undefined}>
                <Icon name="logout" size={16} /> Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="border-b border-line p-3 md:w-56 md:shrink-0 md:border-r md:border-b-0 md:p-4">
          <AdminNav newCount={newCount} />
        </aside>
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none md:p-8">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </>
  );
}
