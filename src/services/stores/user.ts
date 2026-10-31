import { persist } from "zustand/middleware";
import { create } from "zustand";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role?: "user" | "admin";
  avatar?: string;
  avatarUrl?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  // undefined: not loaded yet (a store persisted before these existed);
  // null: known to be unverified / no change pending
  emailVerifiedAt?: string | null;
  pendingEmail?: string | null;
}

interface UserStore {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  updateProfile: (data: Partial<UserProfile>) => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      updateProfile: (data) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...data } : null,
        })),
    }),
    {
      name: "user-storage",
    }
  )
);

/** Whether a listing belongs to the signed-in user, who can't save or buy it. */
export const useIsOwnListing = (sellerId?: string) =>
  useUserStore((state) => !!state.user && state.user.id === sellerId);
