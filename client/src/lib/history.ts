export interface HistoryEntry {
  id: string;
  text: string;
  source: "rewrite" | "greeting" | "expert" | "panic" | "polish";
  label: string;
  timestamp: number;
  isFavorite: boolean;
}

const HISTORY_KEY = "app-global-history";
const FAVORITES_KEY = "app-favorites";
const MAX_HISTORY = 10;

export function loadGlobalHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveGlobalHistory(entries: HistoryEntry[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, MAX_HISTORY)));
}

export function addToGlobalHistory(text: string, source: HistoryEntry["source"], label: string) {
  const entries = loadGlobalHistory();
  const entry: HistoryEntry = {
    id: Date.now().toString(),
    text,
    source,
    label,
    timestamp: Date.now(),
    isFavorite: false,
  };
  const updated = [entry, ...entries].slice(0, MAX_HISTORY);
  saveGlobalHistory(updated);
  return updated;
}

export function loadFavorites(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(entries: HistoryEntry[]) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(entries));
}

export function toggleFavorite(entryId: string): { history: HistoryEntry[]; favorites: HistoryEntry[] } {
  const history = loadGlobalHistory();
  const favorites = loadFavorites();

  const historyItem = history.find(h => h.id === entryId);
  const favIndex = favorites.findIndex(f => f.id === entryId);

  if (favIndex >= 0) {
    favorites.splice(favIndex, 1);
    const hIdx = history.findIndex(h => h.id === entryId);
    if (hIdx >= 0) history[hIdx].isFavorite = false;
  } else if (historyItem) {
    const favEntry = { ...historyItem, isFavorite: true };
    favorites.unshift(favEntry);
    const hIdx = history.findIndex(h => h.id === entryId);
    if (hIdx >= 0) history[hIdx].isFavorite = true;
  }

  saveGlobalHistory(history);
  saveFavorites(favorites);
  return { history, favorites };
}

export function removeFavorite(entryId: string): HistoryEntry[] {
  const favorites = loadFavorites();
  const updated = favorites.filter(f => f.id !== entryId);
  saveFavorites(updated);
  const history = loadGlobalHistory();
  const hIdx = history.findIndex(h => h.id === entryId);
  if (hIdx >= 0) {
    history[hIdx].isFavorite = false;
    saveGlobalHistory(history);
  }
  return updated;
}

export function clearGlobalHistory() {
  localStorage.removeItem(HISTORY_KEY);
}
