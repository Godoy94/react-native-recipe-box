import { fetchRecipe, fetchRecipes, mapRecipe } from './recipeApi'

const mockFetch = (body: unknown, init: { ok?: boolean; status?: number } = {}) => {
  const fn = jest.fn().mockResolvedValue({ ok: init.ok ?? true, status: init.status ?? 200, json: async () => body })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

describe('mapRecipe', () => {
  it('preenche campos ausentes e descarta itens inválidos', () => {
    const r = mapRecipe({ id: 3, name: ' Soup ', ingredients: ['Water', 5 as unknown as string, ' '] })
    expect(r.name).toBe('Soup')
    expect(r.ingredients).toEqual(['Water'])
    expect(r.prepTimeMinutes).toBe(0)
    expect(r.cuisine).toBe('')
    expect(mapRecipe(null).name).toBe('Receita sem nome')
  })
})

describe('fetchRecipes', () => {
  it('busca as 30 primeiras receitas', async () => {
    const fn = mockFetch({ recipes: [{ id: 1, name: 'Pizza' }], total: 50 })
    const recipes = await fetchRecipes(30)
    expect(fn).toHaveBeenCalledWith('https://dummyjson.com/recipes?limit=30')
    expect(recipes).toHaveLength(1)
  })

  it('falha com resposta sem lista', async () => {
    mockFetch({ oops: true })
    await expect(fetchRecipes()).rejects.toThrow('Resposta inválida')
  })

  it('traduz erro de rede, 429 e 500', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch
    await expect(fetchRecipes()).rejects.toThrow('Sem conexão com a DummyJSON Recipes API')
    mockFetch({}, { ok: false, status: 429 })
    await expect(fetchRecipes()).rejects.toThrow('Muitas requisições')
    mockFetch({}, { ok: false, status: 500 })
    await expect(fetchRecipes()).rejects.toThrow('respondeu com erro (500)')
  })
})

describe('fetchRecipe', () => {
  it('busca a receita pelo id', async () => {
    const fn = mockFetch({ id: 7, name: 'Ramen', ingredients: ['Noodles'] })
    const recipe = await fetchRecipe('7')
    expect(fn).toHaveBeenCalledWith('https://dummyjson.com/recipes/7')
    expect(recipe.ingredients).toEqual(['Noodles'])
  })

  it('trata id inválido e 404', async () => {
    await expect(fetchRecipe('abc')).rejects.toThrow('Receita não encontrada.')
    mockFetch({}, { ok: false, status: 404 })
    await expect(fetchRecipe(999)).rejects.toThrow('Receita não encontrada.')
  })
})
