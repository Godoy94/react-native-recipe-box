import type { Recipe } from '../types'
import {
  checklistProgress,
  cuisineLabel,
  difficultyLabel,
  difficultyTone,
  filterRecipes,
  formatMinutes,
  formatRating,
  hasActiveFilters,
  listCuisines,
  listDifficulties,
  matchesQuery,
  mealTypeLabel,
  normalize,
  pluralize,
  sortByName,
  timeBucket,
  toFavorite,
  totalMinutes,
} from './recipes'

const make = (over: Partial<Recipe>): Recipe => ({
  id: 1,
  name: 'Pizza',
  ingredients: ['Pizza dough', 'Tomato sauce'],
  instructions: [],
  prepTimeMinutes: 10,
  cookTimeMinutes: 10,
  servings: 2,
  difficulty: 'Easy',
  cuisine: 'Italian',
  caloriesPerServing: 100,
  tags: [],
  image: '',
  rating: 4.5,
  reviewCount: 1,
  mealType: [],
  ...over,
})

const recipes = [
  make({ id: 1, name: 'Classic Margherita Pizza', ingredients: ['Pizza dough', 'Fresh basil leaves'], prepTimeMinutes: 20, cookTimeMinutes: 15, difficulty: 'Easy', cuisine: 'Italian' }),
  make({ id: 2, name: 'Chicken Biryani', ingredients: ['Basmati rice', 'Chicken'], prepTimeMinutes: 30, cookTimeMinutes: 45, difficulty: 'Medium', cuisine: 'Pakistani' }),
  make({ id: 3, name: 'Caprese Salad', ingredients: ['Tomatoes', 'Fresh basil leaves', 'Mozzarella'], prepTimeMinutes: 10, cookTimeMinutes: 0, difficulty: 'Easy', cuisine: 'Italian' }),
  make({ id: 4, name: 'Açaí Bowl', ingredients: ['Açaí', 'Banana'], prepTimeMinutes: 25, cookTimeMinutes: 0, difficulty: 'Hard', cuisine: 'Brazilian' }),
]

describe('traduções e formatação', () => {
  it('traduz cozinhas, dificuldades e refeições', () => {
    expect(cuisineLabel('Italian')).toBe('Italiana')
    expect(cuisineLabel('Brazilian')).toBe('Brasileira')
    expect(cuisineLabel('Martian')).toBe('Martian')
    expect(cuisineLabel('')).toBe('Não informada')
    expect(difficultyLabel('Medium')).toBe('Média')
    expect(mealTypeLabel('Dinner')).toBe('Jantar')
    expect(mealTypeLabel('Brunch')).toBe('Brunch')
  })

  it('escolhe a cor da dificuldade', () => {
    expect(difficultyTone('Easy')).toBe('success')
    expect(difficultyTone('Medium')).toBe('accent')
    expect(difficultyTone('Hard')).toBe('danger')
    expect(difficultyTone('')).toBe('muted')
  })

  it('formata minutos, notas e plural', () => {
    expect(formatMinutes(25)).toBe('25 min')
    expect(formatMinutes(60)).toBe('1 h')
    expect(formatMinutes(75)).toBe('1 h 15 min')
    expect(formatRating(4.6)).toBe('4,6')
    expect(pluralize(1, 'receita', 'receitas')).toBe('1 receita')
    expect(pluralize(3, 'receita', 'receitas')).toBe('3 receitas')
  })

  it('normaliza acentos e caixa', () => {
    expect(normalize('  Açaí ')).toBe('acai')
  })
})

describe('tempo', () => {
  it('soma preparo e cozimento ignorando negativos', () => {
    expect(totalMinutes({ prepTimeMinutes: 20, cookTimeMinutes: 15 })).toBe(35)
    expect(totalMinutes({ prepTimeMinutes: -5, cookTimeMinutes: 10 })).toBe(10)
  })

  it('classifica em faixas de tempo', () => {
    expect(timeBucket(20)).toBe('fast')
    expect(timeBucket(21)).toBe('medium')
    expect(timeBucket(40)).toBe('medium')
    expect(timeBucket(41)).toBe('slow')
  })
})

describe('busca e filtros', () => {
  it('busca por ingrediente ou nome sem acento', () => {
    expect(matchesQuery(recipes[0], 'basil')).toBe(true)
    expect(matchesQuery(recipes[0], 'margherita')).toBe(true)
    expect(matchesQuery(recipes[3], 'acai')).toBe(true)
    expect(matchesQuery(recipes[1], 'basil')).toBe(false)
    expect(matchesQuery(recipes[1], '   ')).toBe(true)
  })

  it('combina busca, dificuldade, cozinha e tempo', () => {
    const base = { query: '', difficulty: null, cuisine: null, time: null }
    expect(filterRecipes(recipes, base)).toHaveLength(4)
    expect(filterRecipes(recipes, { ...base, query: 'basil' }).map((r) => r.id)).toEqual([1, 3])
    expect(filterRecipes(recipes, { ...base, difficulty: 'Easy' })).toHaveLength(2)
    expect(filterRecipes(recipes, { ...base, cuisine: 'Italian', time: 'fast' }).map((r) => r.id)).toEqual([3])
    expect(filterRecipes(recipes, { ...base, time: 'slow' }).map((r) => r.id)).toEqual([2])
    expect(filterRecipes(recipes, { ...base, time: 'medium' }).map((r) => r.id)).toEqual([1, 4])
  })

  it('detecta filtros ativos', () => {
    expect(hasActiveFilters({ query: ' ', difficulty: null, cuisine: null, time: null })).toBe(false)
    expect(hasActiveFilters({ query: '', difficulty: null, cuisine: null, time: 'fast' })).toBe(true)
  })

  it('lista cozinhas e dificuldades disponíveis', () => {
    expect(listCuisines(recipes)).toEqual(['Brazilian', 'Italian', 'Pakistani'])
    expect(listDifficulties(recipes)).toEqual(['Easy', 'Medium', 'Hard'])
  })

  it('ordena por nome sem alterar a lista original', () => {
    const sorted = sortByName(recipes)
    expect(sorted.map((r) => r.name)).toEqual(['Açaí Bowl', 'Caprese Salad', 'Chicken Biryani', 'Classic Margherita Pizza'])
    expect(recipes[0].name).toBe('Classic Margherita Pizza')
  })
})

describe('favoritos e checklist', () => {
  it('cria o resumo de favorita com tempo total', () => {
    expect(toFavorite(recipes[0])).toEqual({ id: 1, name: 'Classic Margherita Pizza', cuisine: 'Italian', difficulty: 'Easy', image: '', totalMinutes: 35 })
  })

  it('calcula o progresso do checklist', () => {
    expect(checklistProgress(['a', 'b', 'c', 'd'], ['a', 'c'])).toBe(0.5)
    expect(checklistProgress(['a'], ['x'])).toBe(0)
    expect(checklistProgress([], [])).toBe(0)
  })
})
