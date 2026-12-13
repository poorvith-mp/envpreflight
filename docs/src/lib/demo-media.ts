// Home demos are 60 fps WebP loops (0.5 to 2 MB) static files in docs/public/media/.
// On a slow, data-saver or offline connection the demo keeps its still frame instead.
// The choice is shared by every demo on the page and only ever goes down during a visit.
export type DemoTier = 'loop' | 'still';

interface Connection { online?: boolean; saveData?: boolean; effectiveType?: string }
interface Timing { transferSize: number; encodedBodySize: number; responseStart: number; responseEnd: number }

// Chrome's own downlink guess starts near 1.4 Mbps on a fresh profile, so it is ignored; the page speed measured below decides.
export function tierFromConnection({ online = true, saveData = false, effectiveType }: Connection = {}): DemoTier {
  if (!online || saveData || effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g') return 'still';
  return 'loop';
}

// Fast 4G measures about 4 to 5 Mbps and plays the loops; Slow 4G about 1 Mbps and keeps the stills.
export const tierFromSpeed = (mbps: number | null): DemoTier => (mbps !== null && mbps > 0 && mbps < 2 ? 'still' : 'loop');

// Page speed from resource timings: bytes over the time the network was busy. Parallel downloads share
// the link, so one file's own speed reads far too low. Cached and cross-origin entries are skipped.
export function measuredMbps(entries: Timing[]): number | null {
  const spans = entries
    .filter((e) => e.transferSize > 0 && e.encodedBodySize > 0 && e.responseEnd > e.responseStart)
    .map((e) => [e.responseStart, e.responseEnd, e.encodedBodySize])
    .sort((a, b) => a[0] - b[0]);
  const bytes = spans.reduce((sum, span) => sum + span[2], 0);
  if (bytes < 50000) return null;
  let busy = 0;
  let [start, end] = spans[0];
  for (const [s, e] of spans.slice(1)) {
    if (s > end) { busy += end - start; [start, end] = [s, e]; } else end = Math.max(end, e);
  }
  busy += end - start;
  return busy > 0 ? (bytes * 8) / (busy * 1000) : null;
}

let tier: DemoTier | null = null;
let measured = false;
const listeners = new Set<() => void>();

function readConnection(): Connection {
  if (typeof navigator === 'undefined') return {};
  const c = (navigator as Navigator & { connection?: Connection }).connection ?? {};
  return { online: navigator.onLine !== false, saveData: Boolean(c.saveData), effectiveType: c.effectiveType };
}

export function getDemoTier(): DemoTier {
  if (tier === null) tier = tierFromConnection(readConnection());
  return tier;
}

export function fallBackToStill() {
  if (getDemoTier() === 'still') return;
  tier = 'still';
  listeners.forEach((fn) => fn());
}

export function subscribeDemoTier(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

// Measure once, after the first still has loaded.
export function checkPageSpeed() {
  if (measured || typeof performance === 'undefined') return;
  measured = true;
  const entries = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')] as unknown as Timing[];
  if (tierFromSpeed(measuredMbps(entries)) === 'still') fallBackToStill();
}

export function resetDemoTierForTests(value: DemoTier | null = null) { tier = value; measured = false; listeners.clear(); }
