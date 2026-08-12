import { create } from 'zustand';
import { storage } from '@/services/storage';
import { RegisterFormValues, User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean; // true while checking for a persisted session on app start
  error: string | null;

  bootstrap: () => Promise<void>;
  register: (values: RegisterFormValues) => Promise<{ success: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isBootstrapping: true,
  error: null,

  bootstrap: async () => {
    try {
      const email = await storage.getSession();
      if (email) {
        const user = await storage.findUserByEmail(email);
        if (user) {
          set({ user, isAuthenticated: true });
        } else {
          await storage.clearSession();
        }
      }
    } finally {
      set({ isBootstrapping: false });
    }
  },

  register: async (values) => {
    const existing = await storage.findUserByEmail(values.email);
    if (existing) {
      const error = 'An account with this email already exists.';
      set({ error });
      return { success: false, error };
    }

    const newUser: User = {
      fullName: values.fullName.trim(),
      email: values.email.trim().toLowerCase(),
      gender: values.gender as User['gender'],
      mobile: values.mobile.trim(),
      address: values.address.trim(),
      city: values.city,
      password: values.password,
    };

    await storage.addUser(newUser);
    await storage.setSession(newUser.email);
    set({ user: newUser, isAuthenticated: true, error: null });
    return { success: true };
  },

  login: async (email, password) => {
    const user = await storage.findUserByEmail(email);
    if (!user || user.password !== password) {
      const error = 'Invalid email or password.';
      set({ error });
      return { success: false, error };
    }
    await storage.setSession(user.email);
    set({ user, isAuthenticated: true, error: null });
    return { success: true };
  },

  logout: async () => {
    await storage.clearSession();
    set({ user: null, isAuthenticated: false });
  },

  updateProfile: async (updates) => {
    const current = get().user;
    if (!current) return;
    const updated = await storage.updateUser(current.email, updates);
    if (updated) set({ user: updated });
  },

  clearError: () => set({ error: null }),
}));
