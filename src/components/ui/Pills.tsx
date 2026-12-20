import { categoryLabel } from "@/lib/categories";

/** Shown on every sample project so visitors are never misled. */
export function SamplePill({ className = "" }: { className?: string }) {
  return (
    <span className={`pill border border-dashed border-line-strong text-muted ${className}`} title="An example project, not a real client">
      Sample project
    </span>
  );
}

export function CategoryPill({ category, className = "" }: { category: string; className?: string }) {
  return <span className={`pill pill-muted ${className}`}>{categoryLabel(category)}</span>;
}
