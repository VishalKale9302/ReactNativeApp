import { create } from 'zustand';
import { storage } from '@/services/storage';

interface FavoritesState {
  ids: string[];
  loaded: boolean;
  load: (email: string) => Promise<void>;
  toggle: (email: string, imageId: string) => Promise<void>;
  isFavorite: (imageId: string) => boolean;
  clear: () => void;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  ids: [],
  loaded: false,

  load: async (email) => {
    const ids = await storage.getFavorites(email);
    set({ ids, loaded: true });
  },

  toggle: async (email, imageId) => {
    const current = get().ids;
    const next = current.includes(imageId)
      ? current.filter((id) => id !== imageId)
      : [...current, imageId];
    set({ ids: next });
    await storage.saveFavorites(email, next);
  },

  isFavorite: (imageId) => get().ids.includes(imageId),

  clear: () => set({ ids: [], loaded: false }),
}));
