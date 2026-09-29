/** Project colour palette. Stored in the DB by key. */
export const PROJECT_COLORS = [
  { key: 'blue', label: 'Blue', hex: '#3b82f6' },
  { key: 'purple', label: 'Purple', hex: '#8b5cf6' },
  { key: 'green', label: 'Green', hex: '#22c55e' },
  { key: 'amber', label: 'Amber', hex: '#f59e0b' },
  { key: 'red', label: 'Red', hex: '#ef4444' },
  { key: 'teal', label: 'Teal', hex: '#14b8a6' },
  { key: 'pink', label: 'Pink', hex: '#ec4899' },
  { key: 'slate', label: 'Slate', hex: '#64748b' },
];

const BY_KEY = Object.fromEntries(PROJECT_COLORS.map((c) => [c.key, c.hex]));

/** Unfiled logs (no project) get a neutral spine. */
export const UNFILED_HEX = '#c4c4c9';

export function colorHex(key) {
  if (!key) return UNFILED_HEX;
  if (key.startsWith('#')) return key;
  return BY_KEY[key] || BY_KEY.slate;
}

/** Pick the least-used colour for a new project. */
export function suggestColor(projects = []) {
  const counts = Object.fromEntries(PROJECT_COLORS.map((c) => [c.key, 0]));
  projects.forEach((p) => {
    if (p.color in counts) counts[p.color] += 1;
  });
  return PROJECT_COLORS.slice().sort((a, b) => counts[a.key] - counts[b.key])[0].key;
}
