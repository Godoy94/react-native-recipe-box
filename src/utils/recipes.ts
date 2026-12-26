import type { FavoriteRecipe, Recipe } from '../types'

/** Remove acentos e normaliza para comparação de busca. */
export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const CUISINES: Record<string, string> = {
  Italian: 'Italiana',
  Asian: 'Asiática',
  American: 'Americana',
  Mexican: 'Mexicana',
  Mediterranean: 'Mediterrânea',
  Pakistani: 'Paquistanesa',
  Japanese: 'Japonesa',
  Moroccan: 'Marroquina',
  Korean: 'Coreana',
  Greek: 'Grega',
  Thai: 'Tailandesa',
  Indian: 'Indiana',
  Turkish: 'Turca',
  Smoothie: 'Smoothie',
  Russian: 'Russa',
  Lebanese: 'Libanesa',
  Brazilian: 'Brasileira',
  French: 'Francesa',
  Spanish: 'Espanhola',
  Chinese: 'Chinesa',
}

const DIFFICULTIES: Record<string, string> = { Easy: 'Fácil', Medium: 'Média', Hard: 'Difícil' }

const MEAL_TYPES: Record<string, string> = {
  Breakfast: 'Café da manhã',
  Lunch: 'Almoço',
  Dinner: 'Jantar',
  Snack: 'Lanche',
  Dessert: 'Sobremesa',
  Beverage: 'Bebida',
  Appetizer: 'Entrada',
  Side: 'Acompanhamento',
  'Side Dish': 'Acompanhamento',
}

export const cuisineLabel = (cuisine: string) => CUISINES[cuisine] ?? (cuisine || 'Não informada')
export const difficultyLabel = (difficulty: string) => DIFFICULTIES[difficulty] ?? (difficulty || 'Não informada')
export const mealTypeLabel = (meal: string) => MEAL_TYPES[meal] ?? meal

export const DIFFICULTY_ORDER = ['Easy', 'Medium', 'Hard']

export function difficultyTone(difficulty: string): 'success' | 'accent' | 'danger' | 'muted' {
  if (difficulty === 'Easy') return 'success'
  if (difficulty === 'Medium') return 'accent'
  if (difficulty === 'Hard') return 'danger'
  return 'muted'
}

export type TimeBucket = 'fast' | 'medium' | 'slow'

export const TIME_BUCKETS: { key: TimeBucket; label: string }[] = [
  { key: 'fast', label: 'Até 20 min' },
  { key: 'medium', label: '21 a 40 min' },
  { key: 'slow', label: 'Mais de 40 min' },
]

export const totalMinutes = (recipe: Pick<Recipe, 'prepTimeMinutes' | 'cookTimeMinutes'>) =>
  Math.max(0, recipe.prepTimeMinutes) + Math.max(0, recipe.cookTimeMinutes)

export function timeBucket(minutes: number): TimeBucket {
  if (minutes <= 20) return 'fast'
  if (minutes <= 40) return 'medium'
  return 'slow'
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h} h` : `${h} h ${m} min`
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export interface RecipeFilters {
  query: string
  difficulty: string | null
  cuisine: string | null
  time: TimeBucket | null
}

export const EMPTY_FILTERS: RecipeFilters = { query: '', difficulty: null, cuisine: null, time: null }

export function hasActiveFilters(filters: RecipeFilters): boolean {
  return !!filters.query.trim() || !!filters.difficulty || !!filters.cuisine || !!filters.time
}

/** Busca pelo nome da receita ou por qualquer ingrediente (sem diferenciar acentos). */
export function matchesQuery(recipe: Recipe, query: string): boolean {
  const q = normalize(query)
  if (!q) return true
  if (normalize(recipe.name).includes(q)) return true
  return recipe.ingredients.some((i) => normalize(i).includes(q))
}

export function filterRecipes(recipes: Recipe[], filters: RecipeFilters): Recipe[] {
  return recipes.filter(
    (r) =>
      matchesQuery(r, filters.query) &&
      (!filters.difficulty || r.difficulty === filters.difficulty) &&
      (!filters.cuisine || r.cuisine === filters.cuisine) &&
      (!filters.time || timeBucket(totalMinutes(r)) === filters.time),
  )
}

/** Cozinhas presentes na lista, ordenadas pelo rótulo em português. */
export function listCuisines(recipes: Recipe[]): string[] {
  return [...new Set(recipes.map((r) => r.cuisine).filter(Boolean))].sort((a, b) =>
    cuisineLabel(a).localeCompare(cuisineLabel(b), 'pt-BR'),
  )
}

export function listDifficulties(recipes: Recipe[]): string[] {
  const present = new Set(recipes.map((r) => r.difficulty))
  const known = DIFFICULTY_ORDER.filter((d) => present.has(d))
  const extra = [...present].filter((d) => d && !DIFFICULTY_ORDER.includes(d)).sort()
  return [...known, ...extra]
}

export const sortByName = (recipes: Recipe[]) => [...recipes].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

export const toFavorite = (recipe: Recipe): FavoriteRecipe => ({
  id: recipe.id,
  name: recipe.name,
  cuisine: recipe.cuisine,
  difficulty: recipe.difficulty,
  image: recipe.image,
  totalMinutes: totalMinutes(recipe),
})

/** Progresso do checklist de ingredientes (0 a 1). */
export function checklistProgress(ingredients: string[], checked: string[]): number {
  if (ingredients.length === 0) return 0
  const done = ingredients.filter((i) => checked.includes(i)).length
  return done / ingredients.length
}

export function formatRating(rating: number): string {
  return rating.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}
