const KEY = 'vivah-studio-favorites';

export function readFavorites(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleFavorite(id: string): string[] {
  const current = new Set(readFavorites());
  if (current.has(id)) current.delete(id);
  else current.add(id);
  const next = [...current];
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
