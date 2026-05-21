import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Local cart (for non-authenticated users / optimistic updates)
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        const items = get().items
        const existing = items.find(i => i.productId === product.id)
        if (existing) {
          set({
            items: items.map(i =>
              i.productId === product.id
                ? { ...i, quantity: i.quantity + quantity }
                : i
            )
          })
        } else {
          set({
            items: [...items, {
              productId: product.id,
              name: product.name,
              price: product.price,
              quantity,
            }]
          })
        }
      },

      removeItem: (productId) => {
        set({ items: get().items.filter(i => i.productId !== productId) })
      },

      updateQuantity: (productId, quantity) => {
        if (quantity < 1) return get().removeItem(productId)
        set({
          items: get().items.map(i =>
            i.productId === productId ? { ...i, quantity } : i
          )
        })
      },

      clearCart: () => set({ items: [] }),

      get total() {
        return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0)
      },

      get count() {
        return get().items.reduce((sum, i) => sum + i.quantity, 0)
      },
    }),
    { name: 'claude-kart-cart' }
  )
)
