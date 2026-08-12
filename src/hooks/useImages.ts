import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchImages, ApiError } from '@/services/api';
import { PicsumImage } from '@/types';

interface UseImagesResult {
  images: PicsumImage[];
  loading: boolean; // initial load
  loadingMore: boolean; // pagination
  refreshing: boolean; // pull-to-refresh
  error: string | null;
  loadMore: () => void;
  refresh: () => void;
}

/**
 * Handles paginated fetching from the Picsum API, including:
 * - initial load state
 * - infinite-scroll "load more"
 * - pull-to-refresh (which resets to page 1)
 * - guarding against duplicate in-flight requests
 */
export function useImages(): UseImagesResult {
  const [images, setImages] = useState<PicsumImage[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const inFlight = useRef(false);

  const load = useCallback(async (targetPage: number, mode: 'initial' | 'more' | 'refresh') => {
    if (inFlight.current) return; // prevent duplicate calls
    inFlight.current = true;
    setError(null);
    if (mode === 'initial') setLoading(true);
    if (mode === 'more') setLoadingMore(true);
    if (mode === 'refresh') setRefreshing(true);

    try {
      const data = await fetchImages(targetPage);
      setHasMore(data.length > 0);
      setImages((prev) => (mode === 'more' ? [...prev, ...data] : data));
      setPage(targetPage);
    } catch (e) {
      const message = e instanceof ApiError ? e.message : 'Something went wrong while loading images.';
      setError(message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    load(1, 'initial');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMore = useCallback(() => {
    if (inFlight.current || !hasMore || loading) return;
    load(page + 1, 'more');
  }, [hasMore, loading, load, page]);

  const refresh = useCallback(() => {
    if (inFlight.current) return;
    setHasMore(true);
    load(1, 'refresh');
  }, [load]);

  return { images, loading, loadingMore, refreshing, error, loadMore, refresh };
}
