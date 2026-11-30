export function createEditorialShareSummary(summary: string) {
  const normalized = summary.replace(/\s+/g, " ").trim();
  if (normalized.length <= 180) return normalized;
  const excerpt = normalized.slice(0, 177);
  const lastSpace = excerpt.lastIndexOf(" ");
  return `${excerpt.slice(0, lastSpace > 0 ? lastSpace : excerpt.length).trimEnd()}…`;
}
