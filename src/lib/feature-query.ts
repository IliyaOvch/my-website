/** Feature picks shared between the estimator, the project form and copied links: ?features=id,id */
export function readFeatureQuery(search: string, known: Set<string>): string[] {
  const raw = new URLSearchParams(search).get("features");
  if (!raw) return [];
  return [...new Set(raw.split(","))].filter((id) => known.has(id));
}

/** Path with the picks in the query, or the bare path when nothing is picked. */
export function withFeatureQuery(path: string, ids: string[]): string {
  return ids.length ? `${path}?features=${ids.map(encodeURIComponent).join(",")}` : path;
}
