/** Portfolio categories. `value` is stored in the database and used in ?category= URLs. */
export const CATEGORIES = [
  { value: "business", label: "Business" },
  { value: "portfolio", label: "Portfolio" },
  { value: "web-app", label: "Web App" },
  { value: "store", label: "Store" },
  { value: "landing-page", label: "Landing Page" },
] as const;

export type Category = (typeof CATEGORIES)[number]["value"];

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.some((c) => c.value === value);
}

export function categoryLabel(value: string): string {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}
