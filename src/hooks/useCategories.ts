'use client'
import { useKwentaData } from '@/providers/FirestoreProvider'
import type { Category } from '@/types'

export function useCategories() {
  const { state, mutate } = useKwentaData()

  async function addCategory(cat: Category) {
    await mutate<Category>('categories', (prev) => [...prev, cat])
  }

  async function updateCategory(updated: Category) {
    await mutate<Category>('categories', (prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    )
  }

  async function removeCategory(id: string) {
    await mutate<Category>('categories', (prev) => prev.filter((c) => c.id !== id))
  }

  return {
    categories: state.categories,
    loading: state.loading.categories,
    addCategory,
    updateCategory,
    removeCategory,
  }
}
