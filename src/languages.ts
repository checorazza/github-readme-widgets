export interface RepoLanguages {
  isPrivate: boolean;
  languages: { name: string; color: string | null; size: number }[];
}

export interface LanguageShare {
  name: string;
  color: string;
  percent: number;
}

/** Share of bytes per language, largest first. Percentages are of all non-hidden code. */
export function topLanguages(repos: RepoLanguages[], limit: number, hidden: string[] = []): LanguageShare[] {
  const hiddenNames = new Set(hidden.map((name) => name.toLowerCase()));
  const totals = new Map<string, { color: string; size: number }>();
  for (const { name, color, size } of repos.flatMap((repo) => repo.languages)) {
    if (hiddenNames.has(name.toLowerCase())) continue;
    const entry = totals.get(name) ?? { color: color ?? "#858585", size: 0 };
    entry.size += size;
    totals.set(name, entry);
  }

  const all = [...totals].sort(([, a], [, b]) => b.size - a.size);
  const sum = all.reduce((acc, [, { size }]) => acc + size, 0);
  if (sum === 0) return [];
  return all.slice(0, limit).map(([name, { color, size }]) => ({ name, color, percent: (size / sum) * 100 }));
}
