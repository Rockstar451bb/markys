import type { Band, MoveSize, SiteData } from './types';

export const DEFAULT_MOVE_SIZES: MoveSize[] = [
  { label: 'Studio', rooms: 1 },
  { label: '1 Bedroom', rooms: 2 },
  { label: '2 Bedroom', rooms: 3 },
  { label: '3 Bedroom', rooms: 4 },
  { label: '4+ Bedroom', rooms: 5 },
  { label: 'Office / Commercial', rooms: 3 },
];

export const BOROUGHS = [
  'Manhattan',
  'Brooklyn',
  'Queens',
  'The Bronx',
  'Staten Island',
  'Long Island',
  'Westchester',
  'New Jersey',
  'Philadelphia',
  'Boston',
  'Upstate NY',
];

export function tierFor(from: string, to: string): string {
  const a = (from || '').trim();
  const b = (to || '').trim();
  if (!a || !b) return 'Local (under 10 mi)';
  if (a === b) return 'Local (under 10 mi)';
  const set = new Set([a, b]);
  if (set.has('New Jersey')) return '15-25 miles';
  if (set.has('Boston') || set.has('Philadelphia') || set.has('Upstate NY')) return '50+ miles';
  if (set.has('Westchester')) return '25-50 miles';
  if (set.has('Manhattan')) return 'Under 15 miles';
  if (set.has('Long Island') || set.has('Staten Island')) return '15-25 miles';
  return '15-25 miles';
}

export function findBand(bands: Band[], tier: string, truckSize: string): Band | undefined {
  return bands.find((b) => b.distance_tier === tier && b.truck_size === truckSize);
}

export function moveSizesFrom(site: SiteData): MoveSize[] {
  const raw = site.settings.find((s) => s.key === 'move_sizes')?.value;
  if (!raw) return DEFAULT_MOVE_SIZES;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length) {
      return parsed.map((m: MoveSize) => ({ label: String(m.label), rooms: Number(m.rooms) || 1 }));
    }
  } catch {
    return DEFAULT_MOVE_SIZES;
  }
  return DEFAULT_MOVE_SIZES;
}

export function settingValue(site: SiteData | null, key: string, fallback = ''): string {
  const found = site?.settings.find((s) => s.key === key);
  return found && found.value ? found.value : fallback;
}
