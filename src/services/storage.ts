import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/utils/constants';
import { User } from '@/types';

/**
 * Centralized, typed wrapper around AsyncStorage so the rest of the app never
 * touches raw keys or JSON parsing directly. Keeps AsyncStorage usage
 * organized and easy to audit/change in one place.
 */
export const storage = {
  async getUsers(): Promise<User[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
    return raw ? (JSON.parse(raw) as User[]) : [];
  },

  async saveUsers(users: User[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  async addUser(user: User): Promise<void> {
    const users = await storage.getUsers();
    users.push(user);
    await storage.saveUsers(users);
  },

  async updateUser(email: string, updates: Partial<User>): Promise<User | null> {
    const users = await storage.getUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...updates };
    await storage.saveUsers(users);
    return users[idx];
  },

  async findUserByEmail(email: string): Promise<User | null> {
    const users = await storage.getUsers();
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  },

  async setSession(email: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.SESSION, email);
  },

  async getSession(): Promise<string | null> {
    return AsyncStorage.getItem(STORAGE_KEYS.SESSION);
  },

  async clearSession(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  async getFavorites(email: string): Promise<string[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITES_PREFIX + email.toLowerCase());
    return raw ? (JSON.parse(raw) as string[]) : [];
  },

  async saveFavorites(email: string, ids: string[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES_PREFIX + email.toLowerCase(), JSON.stringify(ids));
  },
};
