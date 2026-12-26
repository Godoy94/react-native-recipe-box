export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface Recipe {
  id: number
  name: string
  ingredients: string[]
  instructions: string[]
  prepTimeMinutes: number
  cookTimeMinutes: number
  servings: number
  difficulty: string
  cuisine: string
  caloriesPerServing: number
  tags: string[]
  image: string
  rating: number
  reviewCount: number
  mealType: string[]
}

export interface FavoriteRecipe {
  id: number
  name: string
  cuisine: string
  difficulty: string
  image: string
  totalMinutes: number
}

export interface RecipesResponse {
  recipes: Partial<Recipe>[]
  total: number
}
