// ===========================================
// Authentication Store
// ===========================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserRole, UUID } from '@voice-screening/shared';
import { api } from '../lib/api';
import toast from 'react-hot-toast';

interface AuthState {
  user: {
    id: UUID;
    name: string;
    email: string;
    role: UserRole;
    organizationId: UUID;
  } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, organizationName: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  setUser: (user: AuthState['user']) => void;
  setToken: (token: string) => void;
  clearAuth: () => void;
}

type AuthStore = AuthState & AuthActions;

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/api/auth/login', { email, password });
          const { token, user } = response.data;

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });

          // Store token in localStorage
          localStorage.setItem('token', token);

          toast.success(`Welcome back, ${user.name}!`);
        } catch (error: any) {
          const message = error.response?.data?.error?.message || 'Login failed';
          set({
            isLoading: false,
            error: message,
          });
          toast.error(message);
          throw error;
        }
      },

      register: async (name: string, email: string, password: string, organizationName: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/api/auth/register', {
            name,
            email,
            password,
            organizationName,
          });
          const { token, user } = response.data;

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });

          // Store token in localStorage
          localStorage.setItem('token', token);

          toast.success(`Account created! Welcome, ${user.name}!`);
        } catch (error: any) {
          const message = error.response?.data?.error?.message || 'Registration failed';
          set({
            isLoading: false,
            error: message,
          });
          toast.error(message);
          throw error;
        }
      },

      logout: () => {
        // Clear token from localStorage
        localStorage.removeItem('token');

        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });

        toast.success('Logged out successfully');
      },

      checkAuth: async () => {
        const token = localStorage.getItem('token');
        
        if (!token) {
          set({ isAuthenticated: false });
          return;
        }

        set({ isLoading: true });
        
        try {
          // Set token for API requests
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          const response = await api.get('/api/auth/me');
          const { user } = response.data;

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error: any) {
          // Clear token if invalid
          localStorage.removeItem('token');
          delete api.defaults.headers.common['Authorization'];
          
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
      },

      setToken: (token) => {
        set({ token });
        if (token) {
          localStorage.setItem('token', token);
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
          localStorage.removeItem('token');
          delete api.defaults.headers.common['Authorization'];
        }
      },

      clearAuth: () => {
        localStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
