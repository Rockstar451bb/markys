import { useCallback, useEffect, useState } from 'react';
import { apiGet } from './api';
import type { Band, SiteData } from './types';

const BASE_TRUCK_RATES = [
  { truck_size: '10ft Cargo Van', price_low: 390, price_high: 545, movers: 2, hours: 3 },
  { truck_size: '14ft Truck', price_low: 650, price_high: 900, movers: 2, hours: 4 },
  { truck_size: '16ft Truck', price_low: 775, price_high: 1075, movers: 3, hours: 4 },
  { truck_size: '20ft Truck', price_low: 1025, price_high: 1425, movers: 3, hours: 5 },
  { truck_size: '26ft Truck', price_low: 1395, price_high: 1965, movers: 4, hours: 6 },
];

const MILEAGE_TIERS = [
  { distance_tier: '0-15 miles', multiplier: 1 },
  { distance_tier: '16-25 miles', multiplier: 1.12 },
  { distance_tier: '26-50 miles', multiplier: 1.25 },
  { distance_tier: '51+ miles', multiplier: 1.5 },
];

function buildStaticRateBands(): Band[] {
  return MILEAGE_TIERS.flatMap((tier, tierIndex) =>
    BASE_TRUCK_RATES.map((truck, truckIndex) => ({
      id: tierIndex * BASE_TRUCK_RATES.length + truckIndex + 1,
      distance_tier: tier.distance_tier,
      truck_size: truck.truck_size,
      price_low:
        tier.multiplier === 1
          ? truck.price_low
          : Math.round((truck.price_low * tier.multiplier) / 25) * 25,
      price_high:
        tier.multiplier === 1
          ? truck.price_high
          : Math.round((truck.price_high * tier.multiplier) / 25) * 25,
      movers: truck.movers,
      hours: truck.hours,
      notes:
        tier.distance_tier === '51+ miles'
          ? 'Planning estimate only; route-specific quote required.'
          : 'Planning estimate; final quote depends on move details.',
    })),
  );
}

const STATIC_SITE_DATA: SiteData = {
  settings: [
    { key: 'brand_name', value: 'Markys Moving NYC', label: 'Brand name', group_name: 'Brand', field_type: 'text', editable: false, sort_order: 1 },
    { key: 'network_size', value: '100+', label: 'Network size', group_name: 'Brand', field_type: 'text', editable: false, sort_order: 2 },
    { key: 'proof_rating', value: '4.9/5 from 120+ NYC moves', label: 'Proof rating', group_name: 'Brand', field_type: 'text', editable: false, sort_order: 3 },
    { key: 'telegram', value: '+19179440184', label: 'Telegram', group_name: 'Contact', field_type: 'text', editable: false, sort_order: 4 },
    { key: 'whatsapp', value: '19179440184', label: 'WhatsApp', group_name: 'Contact', field_type: 'text', editable: false, sort_order: 5 },
    { key: 'phone_display', value: '(917) 944-0184', label: 'Phone', group_name: 'Contact', field_type: 'text', editable: false, sort_order: 6 },
    { key: 'email', value: 'markysmoving@gmail.com', label: 'Email', group_name: 'Contact', field_type: 'text', editable: false, sort_order: 7 },
  ],
  stats: [],
  services: [],
  areas: [],
  bands: buildStaticRateBands(),
  extras: [],
  testimonials: [],
  faqs: [],
};

function isSiteData(value: unknown): value is SiteData {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const data = value as Record<string, unknown>;

  return [
    'settings',
    'stats',
    'services',
    'areas',
    'bands',
    'extras',
    'testimonials',
    'faqs',
  ].every((key) => Array.isArray(data[key]));
}

export function useSite() {
  const [data, setData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiGet<unknown>('/api/site');
      if (!isSiteData(result)) {
        throw new Error('Site API returned invalid data');
      }

      setData(result);
    } catch {
      setData(STATIC_SITE_DATA);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}
