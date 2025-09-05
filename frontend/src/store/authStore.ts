import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'admin' | 'user' | 'viewer';
  tenant_id: number;
  is_active: boolean;
  is_verified: boolean;
  avatar_url?: string;
  phone?: string;
  bio?: string;
  created_at: string;
  updated_at?: string;
  last_login?: string;
}

export interface Tenant {
  id: number;
  name: string;
  subdomain: string;
  domain?: string;
  api_key: string;
  is_active: boolean;
  plan: 'free' | 'pro' | 'enterprise';
  max_apps: number;
  max_users: number;
  max_storage_gb: number;
  logo_url?: string;
  primary_color: string;
  secondary_color: string;
  settings?: Record<string, any>;
  created_at: string;
  updated_at?: string;
}

interface AuthState {
  // State
  user: User | null;
  tenant: Tenant | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  setAuth: (user: User, tenant: Tenant, token: string, refreshToken: string) => void;
  setUser: (user: User) => void;
  setTenant: (tenant: Tenant) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  
  // Computed
  isAdmin: () => boolean;
  canManageUsers: () => boolean;
  canCreateApps: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      tenant: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      
      // Actions
      setAuth: (user, tenant, token, refreshToken) => {
        set({
          user,
          tenant,
          token,
          refreshToken,
          isAuthenticated: true,
        });
      },
      
      setUser: (user) => set({ user }),
      
      setTenant: (tenant) => set({ tenant }),
      
      logout: () => set({
        user: null,
        tenant: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
      }),
      
      setLoading: (isLoading) => set({ isLoading }),
      
      // Computed getters
      isAdmin: () => {
        const { user } = get();
        return user?.role === 'admin';
      },
      
      canManageUsers: () => {
        const { user } = get();
        return user?.role === 'admin';
      },
      
      canCreateApps: () => {
        const { user } = get();
        return user?.role === 'admin' || user?.role === 'user';
      },
    }),
    {
      name: 'appforge-auth',
      partialize: (state) => ({
        user: state.user,
        tenant: state.tenant,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);