// ===========================================
// UI Store
// ===========================================

import { create } from 'zustand';

interface UiState {
  sidebarOpen: boolean;
  currentTheme: 'light' | 'dark';
  isLoading: boolean;
  error: string | null;
}

interface UiActions {
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

type UiStore = UiState & UiActions;

const initialState: UiState = {
  sidebarOpen: true,
  currentTheme: 'light',
  isLoading: false,
  error: null,
};

export const useUiStore = create<UiStore>((set) => ({
  ...initialState,

  toggleSidebar: () => {
    set((state) => ({ sidebarOpen: !state.sidebarOpen }));
  },

  setSidebarOpen: (open) => {
    set({ sidebarOpen: open });
  },

  setTheme: (theme) => {
    set({ currentTheme: theme });
    // Update document class
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  },

  toggleTheme: () => {
    set((state) => {
      const newTheme = state.currentTheme === 'light' ? 'dark' : 'light';
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(newTheme);
      return { currentTheme: newTheme };
    });
  },

  setLoading: (loading) => {
    set({ isLoading: loading });
  },

  setError: (error) => {
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useUiStore;
