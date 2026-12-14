import { useCallback, useEffect, useState } from 'react';
import { apiGet } from './api';
import type { SiteData } from './types';

const STATIC_SITE_DATA: SiteData = {
  settings: [
    { key: 'brand_name', value: "Marky's Moving", label: 'Brand name', group_name: 'Brand', field_type: 'text', editable: false, sort_order: 1 },
    { key: 'network_size', value: '100+', label: 'Network size', group_name: 'Brand', field_type: 'text', editable: false, sort_order: 2 },
    { key: 'proof_rating', value: '4.9/5 from 120+ NYC moves', label: 'Proof rating', group_name: 'Brand', field_type: 'text', editable: false, sort_order: 3 },
    { key: 'telegram', value: '+19179440184', label: 'Telegram', group_name: 'Contact', field_type: 'text', editable: false, sort_order: 4 },
    { key: 'whatsapp', value: '19179440184', label: 'WhatsApp', group_name: 'Contact', field_type: 'text', editable: false, sort_order: 5 },
    { key: 'phone_display', value: '(917) 944-0184', label: 'Phone', group_name: 'Contact', field_type: 'text', editable: false, sort_order: 6 },
    { key: 'email', value: 'quotes@markysmoving.com', label: 'Email', group_name: 'Contact', field_type: 'text', editable: false, sort_order: 7 },
  ],
  stats: [],
  services: [],
  areas: [],
  bands: [
    { id: 1, distance_tier: 'Under 15 miles', truck_size: '10ft Cargo Van', price_low: 390, price_high: 545, movers: 2, hours: 3, notes: null },
    { id: 2, distance_tier: 'Under 15 miles', truck_size: '26ft Truck', price_low: 1395, price_high: 1965, movers: 4, hours: 6, notes: null },
  ],
  extras: [],
  testimonials: [],
  faqs: [],
};

export function useSite() {
  const [data, setData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiGet<SiteData>('/api/site');
      setData(result);
    } catch (err) {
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
