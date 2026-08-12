import { useCallback, useEffect, useState } from 'react';
import { fetchImageById } from '@/services/api';
import { PicsumImage } from '@/types';

/**
 * Favorites are persisted as image ids only (lightweight storage).
 * This hook resolves those ids into full PicsumImage objects for display,
 * caching results across id-list changes so re-fetching is minimized.
 */
export function useFavoriteImages(ids: string[]) {
  const [images, setImages] = useState<PicsumImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, PicsumImage>>({});

  const resolve = useCallback(async () => {
    if (ids.length === 0) {
      setImages([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const missing = ids.filter((id) => !cache[id]);
      const fetched = await Promise.all(missing.map((id) => fetchImageById(id)));
      const nextCache = { ...cache };
      fetched.forEach((img, i) => {
        if (img) nextCache[missing[i]] = img;
      });
      setCache(nextCache);
      setImages(ids.map((id) => nextCache[id]).filter(Boolean) as PicsumImage[]);
    } catch {
      setError('Could not load your favorite images.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  useEffect(() => {
    resolve();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(',')]);

  return { images, loading, error, refresh: resolve };
}
