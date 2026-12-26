import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { renderRouter } from 'expo-router/testing-library'
import FavoritesScreen from '../app/favorites'
import RecipesScreen from '../app/index'
import RecipeDetailScreen from '../app/recipe/[id]'
import { useRecipeStore } from '../store/recipeStore'

jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

const routes = {
  index: RecipesScreen,
  favorites: FavoritesScreen,
  'recipe/[id]': RecipeDetailScreen,
}

const recipes = [
  { id: 1, name: 'Classic Margherita Pizza', ingredients: ['Pizza dough', 'Tomato sauce', 'Fresh basil leaves'], instructions: ['Preheat the oven.', 'Bake.'], prepTimeMinutes: 20, cookTimeMinutes: 15, servings: 4, difficulty: 'Easy', cuisine: 'Italian', caloriesPerServing: 300, tags: ['Pizza'], image: '', rating: 4.6, reviewCount: 98, mealType: ['Dinner'] },
  { id: 2, name: 'Chicken Biryani', ingredients: ['Basmati rice', 'Chicken'], instructions: ['Cook rice.'], prepTimeMinutes: 30, cookTimeMinutes: 45, servings: 6, difficulty: 'Medium', cuisine: 'Pakistani', caloriesPerServing: 550, tags: [], image: '', rating: 4.8, reviewCount: 20, mealType: ['Lunch'] },
  { id: 3, name: 'Caprese Salad', ingredients: ['Tomatoes', 'Fresh basil leaves', 'Mozzarella'], instructions: ['Slice.'], prepTimeMinutes: 10, cookTimeMinutes: 0, servings: 2, difficulty: 'Easy', cuisine: 'Italian', caloriesPerServing: 200, tags: [], image: '', rating: 4.2, reviewCount: 10, mealType: ['Lunch'] },
  { id: 4, name: 'Thai Green Curry', ingredients: ['Coconut milk', 'Chicken'], instructions: ['Simmer.'], prepTimeMinutes: 20, cookTimeMinutes: 30, servings: 4, difficulty: 'Medium', cuisine: 'Thai', caloriesPerServing: 480, tags: [], image: '', rating: 4.7, reviewCount: 30, mealType: ['Dinner'] },
]

type Handler = (url: string) => { body: unknown; ok?: boolean; status?: number } | undefined

const routeFetch = (handler?: Handler) => {
  const fn = jest.fn(async (url: string) => {
    const custom = handler?.(url)
    if (custom) return { ok: custom.ok ?? true, status: custom.status ?? 200, json: async () => custom.body }
    if (url.includes('/recipes?')) return { ok: true, status: 200, json: async () => ({ recipes, total: recipes.length }) }
    const match = url.match(/\/recipes\/(\d+)$/)
    if (match) {
      const found = recipes.find((r) => r.id === Number(match[1]))
      return found ? { ok: true, status: 200, json: async () => found } : { ok: false, status: 404, json: async () => ({}) }
    }
    return { ok: false, status: 404, json: async () => ({}) }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

beforeEach(() => {
  useRecipeStore.setState({ favorites: [], checklist: {} })
  routeFetch()
})

describe('tela de receitas', () => {
  it('lista as receitas em ordem alfabética com cozinha traduzida', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Caprese Salad')).toBeTruthy()
    expect(screen.getByText('4 receitas encontradas')).toBeTruthy()
    expect(screen.getAllByText(/Italiana · ★/)).toHaveLength(2)
  })

  it('busca por ingrediente', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Caprese Salad')
    await fireEvent.changeText(screen.getByLabelText('Buscar por ingrediente ou receita…'), 'basil')
    await waitFor(() => expect(screen.queryByText('Chicken Biryani')).toBeNull())
    expect(screen.getByText('Classic Margherita Pizza')).toBeTruthy()
    expect(screen.getByText('Caprese Salad')).toBeTruthy()
    expect(screen.getByText('2 receitas encontradas')).toBeTruthy()
  })

  it('filtra por dificuldade, tempo e cozinha', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Caprese Salad')
    await fireEvent.press(screen.getByLabelText('Média'))
    await waitFor(() => expect(screen.queryByText('Caprese Salad')).toBeNull())
    expect(screen.getByText('Thai Green Curry')).toBeTruthy()

    await fireEvent.press(screen.getByLabelText('Média'))
    await fireEvent.press(screen.getByLabelText('Até 20 min'))
    await waitFor(() => expect(screen.queryByText('Classic Margherita Pizza')).toBeNull())
    expect(screen.getByText('1 receita encontrada')).toBeTruthy()

    await fireEvent.press(screen.getByLabelText('Até 20 min'))
    await fireEvent.press(screen.getByLabelText('Tailandesa'))
    await waitFor(() => expect(screen.queryByText('Chicken Biryani')).toBeNull())
    expect(screen.getByText('Thai Green Curry')).toBeTruthy()
  })

  it('mostra estado vazio e limpa os filtros', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Caprese Salad')
    await fireEvent.changeText(screen.getByLabelText('Buscar por ingrediente ou receita…'), 'zzzz')
    expect(await screen.findByText('Nenhuma receita encontrada')).toBeTruthy()
    await fireEvent.press(screen.getByText('Limpar filtros'))
    expect(await screen.findByText('Chicken Biryani')).toBeTruthy()
  })

  it('mostra erro e permite tentar novamente', async () => {
    let fail = true
    routeFetch((url) => (url.includes('/recipes?') && fail ? { body: {}, ok: false, status: 500 } : undefined))
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Algo deu errado')).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByText('Tentar novamente'))
    expect(await screen.findByText('Caprese Salad')).toBeTruthy()
  })

  it('favorita uma receita pelo card', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Caprese Salad')
    await fireEvent.press(screen.getByLabelText('Adicionar Caprese Salad às favoritas'))
    expect(useRecipeStore.getState().favorites.map((f) => f.name)).toEqual(['Caprese Salad'])
    expect(screen.getByLabelText('Remover Caprese Salad das favoritas')).toBeTruthy()
  })

  it('abre o detalhe ao tocar no card', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Caprese Salad')
    await fireEvent.press(screen.getByLabelText('Ver receita Caprese Salad'))
    expect(await screen.findByText('Modo de preparo')).toBeTruthy()
  })
})

describe('tela de detalhe', () => {
  it('mostra ficha, ingredientes e modo de preparo', async () => {
    await renderRouter(routes, { initialUrl: '/recipe/1' })
    expect(await screen.findByText('Classic Margherita Pizza')).toBeTruthy()
    expect(screen.getByText('35 min')).toBeTruthy()
    expect(screen.getByText('Tomato sauce')).toBeTruthy()
    expect(screen.getByText('Preheat the oven.')).toBeTruthy()
    expect(screen.getByText('Jantar')).toBeTruthy()
  })

  it('marca ingredientes no checklist e limpa', async () => {
    await renderRouter(routes, { initialUrl: '/recipe/1' })
    await screen.findByText('Tomato sauce')
    expect(screen.getByText('0 de 3 ingredientes separados')).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Tomato sauce'))
    await waitFor(() => expect(screen.getByText('1 de 3 ingredientes separados')).toBeTruthy())
    expect(useRecipeStore.getState().checklist['1']).toEqual(['Tomato sauce'])
    await fireEvent.press(screen.getByLabelText('Desmarcar todos os ingredientes'))
    await waitFor(() => expect(screen.getByText('0 de 3 ingredientes separados')).toBeTruthy())
  })

  it('salva a receita nas favoritas', async () => {
    await renderRouter(routes, { initialUrl: '/recipe/2' })
    await screen.findByText('Chicken Biryani')
    await fireEvent.press(screen.getByLabelText('Adicionar Chicken Biryani às favoritas'))
    expect(await screen.findByText('❤️ Remover das favoritas')).toBeTruthy()
    expect(useRecipeStore.getState().favorites[0].totalMinutes).toBe(75)
  })

  it('mostra erro para receita inexistente', async () => {
    await renderRouter(routes, { initialUrl: '/recipe/999' })
    expect(await screen.findByText('Receita não encontrada.')).toBeTruthy()
    expect(screen.getByText('Voltar às receitas')).toBeTruthy()
  })
})

describe('tela de favoritas', () => {
  it('mostra estado vazio', async () => {
    await renderRouter(routes, { initialUrl: '/favorites' })
    expect(await screen.findByText('Nenhuma favorita ainda')).toBeTruthy()
  })

  it('lista, remove e limpa favoritas com confirmação', async () => {
    useRecipeStore.setState({
      favorites: [
        { id: 3, name: 'Caprese Salad', cuisine: 'Italian', difficulty: 'Easy', image: '', totalMinutes: 10 },
        { id: 2, name: 'Chicken Biryani', cuisine: 'Pakistani', difficulty: 'Medium', image: '', totalMinutes: 75 },
      ],
    })
    await renderRouter(routes, { initialUrl: '/favorites' })
    expect(await screen.findByText('2 receitas salvas neste aparelho.')).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Remover Caprese Salad das favoritas'))
    await waitFor(() => expect(screen.queryByText('Caprese Salad')).toBeNull())
    expect(screen.getByText('1 receita salva neste aparelho.')).toBeTruthy()

    await fireEvent.press(screen.getByText('Limpar favoritas'))
    await fireEvent.press(screen.getByText('Cancelar'))
    expect(screen.getByText('Chicken Biryani')).toBeTruthy()
    await fireEvent.press(screen.getByText('Limpar favoritas'))
    await fireEvent.press(screen.getByText('Sim, limpar'))
    expect(await screen.findByText('Nenhuma favorita ainda')).toBeTruthy()
  })

  it('navega entre as abas', async () => {
    await renderRouter(routes, { initialUrl: '/favorites' })
    await screen.findByText('Nenhuma favorita ainda')
    await fireEvent.press(screen.getByLabelText('Receitas'))
    expect(await screen.findByText('Seu livro de receitas')).toBeTruthy()
  })
})
