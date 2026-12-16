/** One year's projects, in the order they were given. */
export interface YearGroup<T> {
  year: number;
  entries: T[];
}

/** Projects under their years, the newest year first. Within a year they keep the order they were given in. */
export function byYear<T extends { year: number }>(entries: readonly T[]): YearGroup<T>[] {
  const groups = new Map<number, T[]>();
  for (const entry of entries) {
    const group = groups.get(entry.year);
    if (group) group.push(entry);
    else groups.set(entry.year, [entry]);
  }
  return [...groups].sort(([a], [b]) => b - a).map(([year, list]) => ({ year, entries: list }));
}
