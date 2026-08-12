import { API_BASE, PAGE_SIZE } from '@/utils/constants';
import { PicsumImage } from '@/types';

export class ApiError extends Error {}

/**
 * Fetches one page of images from the Picsum public API.
 * Throws ApiError on network/HTTP failure so callers can show a friendly message.
 */
export async function fetchImages(page: number, limit: number = PAGE_SIZE): Promise<PicsumImage[]> {
  const url = `${API_BASE}?page=${page}&limit=${limit}`;
  let response: Response;
  try {
    response = await fetch(url);
  } catch (e) {
    throw new ApiError('Network request failed. Please check your connection.');
  }

  if (!response.ok) {
    throw new ApiError(`Server responded with status ${response.status}.`);
  }

  const data = (await response.json()) as PicsumImage[];
  return data;
}

/**
 * Resolves full image metadata for a single Picsum image id.
 * Used to hydrate the Favorites screen, which only persists ids locally.
 */
export async function fetchImageById(id: string): Promise<PicsumImage | null> {
  try {
    const response = await fetch(`https://picsum.photos/id/${id}/info`);
    if (!response.ok) return null;
    return (await response.json()) as PicsumImage;
  } catch {
    return null;
  }
}
