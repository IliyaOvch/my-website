import Link from "next/link";
import type { ReactNode } from "react";

export function AdminPageHeader({ title, description, action }: { title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="text-h2">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "todo" | "success" | "error"; children: ReactNode }) {
  const styles = {
    info: "border-line bg-card text-muted",
    todo: "border-accent/50 bg-accent/10 text-fg",
    success: "border-success/40 bg-success/10 text-fg",
    error: "border-danger/40 bg-danger/10 text-danger",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-btn border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-medium text-fg underline underline-offset-2 hover:no-underline">
      {children}
    </Link>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-danger">
      {message}
    </p>
  );
}

export const STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
};

export function StatusPill({ status }: { status: string }) {
  const cls =
    status === "new" ? "pill-gold" : status === "won" ? "pill-success" : "pill-muted";
  return <span className={`pill ${cls}`}>{STATUS_LABELS[status] ?? status}</span>;
}
