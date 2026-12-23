import Link from "next/link";
import { CATEGORIES, type Category } from "@/lib/categories";

/** Filters are plain links (?category=…), so they work by keyboard, without JS, and can be shared. */
export function CategoryFilter({ active, counts }: { active: Category | null; counts: Record<string, number> }) {
  const items = [{ value: null, label: "All" }, ...CATEGORIES.filter((c) => counts[c.value])];
  return (
    <nav aria-label="Filter projects by category">
      <ul className="flex flex-wrap justify-center gap-2">
        {items.map((c) => {
          const isActive = active === c.value;
          return (
            <li key={c.label}>
              <Link
                href={c.value ? `/work?category=${c.value}` : "/work"}
                scroll={false}
                transitionTypes={["filter"]}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "border-transparent bg-[var(--btn-bg)] text-[var(--btn-ink)]"
                    : "border-line text-muted hover:border-line-strong hover:text-fg"
                }`}
              >
                {c.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
