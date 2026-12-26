import AsyncStorage from '@react-native-async-storage/async-storage'
import type { FavoriteRecipe } from '../types'
import { STORAGE_KEY, isFavorite, useRecipeStore } from './recipeStore'

const pizza: FavoriteRecipe = { id: 1, name: 'Pizza', cuisine: 'Italian', difficulty: 'Easy', image: '', totalMinutes: 35 }
const soup: FavoriteRecipe = { id: 2, name: 'Soup', cuisine: 'Asian', difficulty: 'Medium', image: '', totalMinutes: 50 }

beforeEach(async () => {
  useRecipeStore.setState({ favorites: [], checklist: {} })
  await AsyncStorage.clear()
})

describe('favoritas', () => {
  it('adiciona e remove favoritas', () => {
    expect(useRecipeStore.getState().toggleFavorite(pizza)).toBe(true)
    expect(isFavorite(useRecipeStore.getState().favorites, 1)).toBe(true)
    expect(useRecipeStore.getState().toggleFavorite(pizza)).toBe(false)
    expect(useRecipeStore.getState().favorites).toEqual([])
  })

  it('coloca a mais recente primeiro e remove por id', () => {
    useRecipeStore.getState().toggleFavorite(pizza)
    useRecipeStore.getState().toggleFavorite(soup)
    expect(useRecipeStore.getState().favorites[0]).toEqual(soup)
    useRecipeStore.getState().removeFavorite(2)
    expect(useRecipeStore.getState().favorites).toEqual([pizza])
    useRecipeStore.getState().clearFavorites()
    expect(useRecipeStore.getState().favorites).toEqual([])
  })

  it('persiste no AsyncStorage', async () => {
    useRecipeStore.getState().toggleFavorite(pizza)
    await new Promise((r) => setTimeout(r, 0))
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toContain('Pizza')
  })
})

describe('checklist', () => {
  it('marca e desmarca ingredientes por receita', () => {
    const { toggleIngredient } = useRecipeStore.getState()
    toggleIngredient(1, 'Tomato sauce')
    toggleIngredient(1, 'Basil')
    toggleIngredient(2, 'Rice')
    expect(useRecipeStore.getState().checklist).toEqual({ '1': ['Tomato sauce', 'Basil'], '2': ['Rice'] })
    toggleIngredient(1, 'Tomato sauce')
    expect(useRecipeStore.getState().checklist['1']).toEqual(['Basil'])
  })

  it('remove a receita do checklist quando nada está marcado e permite limpar', () => {
    useRecipeStore.getState().toggleIngredient(1, 'Basil')
    useRecipeStore.getState().toggleIngredient(1, 'Basil')
    expect(useRecipeStore.getState().checklist).toEqual({})
    useRecipeStore.getState().toggleIngredient(3, 'Salt')
    useRecipeStore.getState().resetChecklist(3)
    expect(useRecipeStore.getState().checklist).toEqual({})
  })
})
