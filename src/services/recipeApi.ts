import type { Recipe, RecipesResponse } from '../types'
import { ApiError, getJson } from './http'

export const RECIPES_API = 'https://dummyjson.com/recipes'
const SERVICE = 'DummyJSON Recipes API'

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter(Boolean) : [])

export function mapRecipe(raw: Partial<Recipe> | null | undefined): Recipe {
  return {
    id: num(raw?.id),
    name: text(raw?.name) || 'Receita sem nome',
    ingredients: list(raw?.ingredients),
    instructions: list(raw?.instructions),
    prepTimeMinutes: num(raw?.prepTimeMinutes),
    cookTimeMinutes: num(raw?.cookTimeMinutes),
    servings: num(raw?.servings),
    difficulty: text(raw?.difficulty),
    cuisine: text(raw?.cuisine),
    caloriesPerServing: num(raw?.caloriesPerServing),
    tags: list(raw?.tags),
    image: text(raw?.image),
    rating: num(raw?.rating),
    reviewCount: num(raw?.reviewCount),
    mealType: list(raw?.mealType),
  }
}

export async function fetchRecipes(limit = 30): Promise<Recipe[]> {
  const data = await getJson<Partial<RecipesResponse>>(`${RECIPES_API}?limit=${limit}`, SERVICE)
  if (!data || !Array.isArray(data.recipes)) throw new ApiError('Resposta inválida da DummyJSON Recipes API.')
  return data.recipes.map(mapRecipe)
}

export async function fetchRecipe(id: number | string): Promise<Recipe> {
  const numeric = Number(id)
  if (!Number.isInteger(numeric) || numeric <= 0) throw new ApiError('Receita não encontrada.')
  const data = await getJson<Partial<Recipe>>(`${RECIPES_API}/${numeric}`, SERVICE, 'Receita não encontrada.')
  if (!data || typeof data.id !== 'number') throw new ApiError('Resposta inválida da DummyJSON Recipes API.')
  return mapRecipe(data)
}
