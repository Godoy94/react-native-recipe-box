import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { FavoriteRecipe } from '../types'

export const STORAGE_KEY = 'recipe-box:v1'

interface State {
  favorites: FavoriteRecipe[]
  /** Ingredientes marcados no checklist, por id da receita. */
  checklist: Record<string, string[]>
}

interface Actions {
  /** Adiciona ou remove dos favoritos. Retorna true se passou a ser favorita. */
  toggleFavorite: (recipe: FavoriteRecipe) => boolean
  removeFavorite: (id: number) => void
  clearFavorites: () => void
  toggleIngredient: (recipeId: number, ingredient: string) => void
  resetChecklist: (recipeId: number) => void
}

export type RecipeStore = State & Actions

export const useRecipeStore = create<RecipeStore>()(
  persist(
    (set, get) => ({
      favorites: [],
      checklist: {},

      toggleFavorite: (recipe) => {
        const { favorites } = get()
        if (favorites.some((f) => f.id === recipe.id)) {
          set({ favorites: favorites.filter((f) => f.id !== recipe.id) })
          return false
        }
        set({ favorites: [recipe, ...favorites] })
        return true
      },

      removeFavorite: (id) => set((s) => ({ favorites: s.favorites.filter((f) => f.id !== id) })),

      clearFavorites: () => set({ favorites: [] }),

      toggleIngredient: (recipeId, ingredient) =>
        set((s) => {
          const key = String(recipeId)
          const current = s.checklist[key] ?? []
          const next = current.includes(ingredient) ? current.filter((i) => i !== ingredient) : [...current, ingredient]
          const checklist = { ...s.checklist }
          if (next.length === 0) delete checklist[key]
          else checklist[key] = next
          return { checklist }
        }),

      resetChecklist: (recipeId) =>
        set((s) => {
          const checklist = { ...s.checklist }
          delete checklist[String(recipeId)]
          return { checklist }
        }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)

export const isFavorite = (favorites: FavoriteRecipe[], id: number) => favorites.some((f) => f.id === id)
