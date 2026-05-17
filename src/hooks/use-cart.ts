'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, Product } from '@/types/shop'

interface CartStore {
  items: (CartItem & { product: Product })[]
  isOpen: boolean
  addItem: (productId: string, quantity: number) => Promise<void>
  removeItem: (cartItemId: string) => Promise<void>
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>
  clearCart: () => Promise<void>
  toggleCart: () => void
  subtotal: number
  itemCount: number
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: async (productId: string, quantity: number) => {
        try {
          const response = await fetch('/api/shop/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId, quantity }),
          })
          if (!response.ok) { const error = await response.json(); throw new Error(error.error) }
          const cart = await response.json()
          set({ items: cart.items })
        } catch (error) { console.error('Failed to add item to cart:', error); throw error }
      },
      removeItem: async (cartItemId: string) => {
        try {
          await fetch(`/api/shop/cart/${cartItemId}`, { method: 'DELETE' })
          set((state) => ({ items: state.items.filter(i => i.id !== cartItemId) }))
        } catch (error) { console.error('Failed to remove item:', error) }
      },
      updateQuantity: async (cartItemId: string, quantity: number) => {
        try {
          const response = await fetch(`/api/shop/cart/${cartItemId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity }),
          })
          if (!response.ok) { const error = await response.json(); throw new Error(error.error) }
          const cart = await response.json()
          set({ items: cart.items })
        } catch (error) { console.error('Failed to update quantity:', error); throw error }
      },
      clearCart: async () => { set({ items: [] }) },
      toggleCart: () => { set((state) => ({ isOpen: !state.isOpen })) },
      get subtotal() { return get().items.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0) },
      get itemCount() { return get().items.reduce((sum, item) => sum + item.quantity, 0) },
    }),
    { name: 'cart-storage' }
  )
)
