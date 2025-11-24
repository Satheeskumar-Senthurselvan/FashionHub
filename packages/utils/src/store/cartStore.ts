import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CartItem {
  product: any
  quantity: number
  size?: string
  color?: string
}

interface CartStore {
  items: CartItem[]
  discountCode: string | null
  addItem: (item: CartItem) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  getTotal: () => number
  getItemCount: () => number
  setDiscountCode: (code: string | null) => void
  clearDiscountCode: () => void
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      discountCode: null,
      setDiscountCode: (code) => set({ discountCode: code }),
      clearDiscountCode: () => set({ discountCode: null }),
      addItem: (item) => {
        const existingItem = get().items.find(
          (i) => i.product._id === item.product._id && 
                 i.size === item.size && 
                 i.color === item.color
        )
        if (existingItem) {
          set({
            items: get().items.map((i) =>
              i.product._id === item.product._id && 
              i.size === item.size && 
              i.color === item.color
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
          })
        } else {
          set({ items: [...get().items, item] })
        }
      },
      removeItem: (productId) => {
        set({ items: get().items.filter((i) => i.product._id !== productId) })
      },
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId)
        } else {
          set({
            items: get().items.map((i) =>
              i.product._id === productId ? { ...i, quantity } : i
            ),
          })
        }
      },
      clearCart: () => set({ items: [] }),
      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + (item.product?.price || 0) * item.quantity,
          0
        )
      },
      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0)
      },
    }),
    {
      name: 'cart-storage',
    }
  )
)

