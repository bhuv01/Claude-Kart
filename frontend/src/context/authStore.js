import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../hooks/useApi'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const res = await api.post('/auth/login', { email, password })
          const { token, user } = res.data
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          set({ user, token, isLoading: false })
          return { success: true }
        } catch (err) {
          const error = err.response?.data?.error || 'Login failed'
          set({ error, isLoading: false })
          return { success: false, error }
        }
      },

      register: async (email, name, password) => {
        set({ isLoading: true, error: null })
        try {
          const res = await api.post('/auth/register', { email, name, password })
          const { token, user } = res.data
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          set({ user, token, isLoading: false })
          return { success: true }
        } catch (err) {
          const error = err.response?.data?.error || 'Registration failed'
          set({ error, isLoading: false })
          return { success: false, error }
        }
      },

      logout: () => {
        delete api.defaults.headers.common['Authorization']
        set({ user: null, token: null, error: null })
      },

      initialize: () => {
        const { token } = get()
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        }
      },
    }),
    {
      name: 'claude-kart-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
)
