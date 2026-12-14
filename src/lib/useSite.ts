import { useCallback, useEffect, useState } from 'react';
import { apiGet } from './api';
import type { SiteData } from './types';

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
      setError(err instanceof Error ? err.message : 'Could not load the site');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}
