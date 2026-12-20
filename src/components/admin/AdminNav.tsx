"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/pricing", label: "Pricing" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/testimonials", label: "Testimonials" },
];

export function AdminNav({ newCount }: { newCount: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {items.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="flex items-center justify-between gap-3 rounded-btn px-3 py-2 text-sm font-medium whitespace-nowrap text-muted hover:bg-line-soft hover:text-fg aria-[current=page]:bg-line-soft aria-[current=page]:text-fg"
              >
                {item.label}
                {item.href === "/admin/inquiries" && newCount > 0 ? (
                  <span className="pill pill-gold" aria-label={`${newCount} new`}>
                    {newCount}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
