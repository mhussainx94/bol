// Counts how often each phrase is chosen, in this browser only, to fill "Most used".
import { BY_ID } from './vocab.js';

const KEY = 'bol-usage-v1';
let counts = {};
try { counts = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { counts = {}; }

export function bump(id) {
  counts[id] = (counts[id] || 0) + 1;
  try { localStorage.setItem(KEY, JSON.stringify(counts)); } catch (e) { /* not saved */ }
}

// The n most used phrase ids, topped up from the fallback list.
export function top(n, fallback) {
  const ids = Object.entries(counts)
    .filter(([id]) => BY_ID.has(id))
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
  for (const id of fallback) {
    if (ids.length >= n) break;
    if (!ids.includes(id)) ids.push(id);
  }
  return ids.slice(0, n);
}

export function clearUsage() {
  counts = {};
  try { localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ }
}
