import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { RecipeCard } from '../components/RecipeCard'
import { SearchBar } from '../components/SearchBar'
import { Chip, ErrorState, LoadingState, MessageState } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { fetchRecipes } from '../services/recipeApi'
import { isFavorite, useRecipeStore } from '../store/recipeStore'
import { colors } from '../theme/colors'
import {
  TIME_BUCKETS,
  cuisineLabel,
  difficultyLabel,
  filterRecipes,
  hasActiveFilters,
  listCuisines,
  listDifficulties,
  pluralize,
  sortByName,
  toFavorite,
  type TimeBucket,
} from '../utils/recipes'

export default function RecipesScreen() {
  const router = useRouter()
  const favorites = useRecipeStore((s) => s.favorites)
  const toggleFavorite = useRecipeStore((s) => s.toggleFavorite)
  const { data, loading, error, reload } = useAsync(() => fetchRecipes(30), [])

  const [query, setQuery] = useState('')
  const [difficulty, setDifficulty] = useState<string | null>(null)
  const [cuisine, setCuisine] = useState<string | null>(null)
  const [time, setTime] = useState<TimeBucket | null>(null)

  const all = useMemo(() => sortByName(data ?? []), [data])
  const cuisines = useMemo(() => listCuisines(all), [all])
  const difficulties = useMemo(() => listDifficulties(all), [all])
  const filters = { query, difficulty, cuisine, time }
  const visible = useMemo(() => filterRecipes(all, filters), [all, query, difficulty, cuisine, time]) // eslint-disable-line react-hooks/exhaustive-deps
  const filtered = hasActiveFilters(filters)

  const clearFilters = () => {
    setQuery('')
    setDifficulty(null)
    setCuisine(null)
    setTime(null)
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading || error ? [] : visible}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="recipes" />
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>Seu livro de receitas</Text>
              <Text style={styles.heroText}>
                {all.length > 0 && !loading ? `${all.length} receitas da DummyJSON. ` : ''}Busque por ingrediente, filtre e monte o checklist do mercado.
              </Text>
            </View>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por ingrediente ou receita…" />
            <Text style={styles.filterLabel}>Dificuldade</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Todas" selected={difficulty === null} onPress={() => setDifficulty(null)} />
              {difficulties.map((d) => (
                <Chip key={d} label={difficultyLabel(d)} selected={difficulty === d} onPress={() => setDifficulty(difficulty === d ? null : d)} />
              ))}
            </ScrollView>
            <Text style={styles.filterLabel}>Tempo total</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Qualquer" selected={time === null} onPress={() => setTime(null)} />
              {TIME_BUCKETS.map((t) => (
                <Chip key={t.key} label={t.label} selected={time === t.key} onPress={() => setTime(time === t.key ? null : t.key)} />
              ))}
            </ScrollView>
            <Text style={styles.filterLabel}>Cozinha</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Todas" selected={cuisine === null} onPress={() => setCuisine(null)} />
              {cuisines.map((c) => (
                <Chip key={c} label={cuisineLabel(c)} selected={cuisine === c} onPress={() => setCuisine(cuisine === c ? null : c)} />
              ))}
            </ScrollView>
            {!loading && !error ? (
              <Text style={styles.count} accessibilityLiveRegion="polite">
                {pluralize(visible.length, 'receita encontrada', 'receitas encontradas')}
              </Text>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <RecipeCard
              recipe={item}
              favorite={isFavorite(favorites, item.id)}
              onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: String(item.id) } })}
              onToggleFavorite={() => toggleFavorite(toFavorite(item))}
            />
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <LoadingState label="Carregando receitas…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <MessageState
              emoji="🥄"
              title="Nenhuma receita encontrada"
              hint={filtered ? 'Tente outro ingrediente ou remova os filtros.' : 'A API não retornou receitas.'}
              actionLabel={filtered ? 'Limpar filtros' : 'Recarregar'}
              onAction={filtered ? clearFilters : reload}
            />
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 4 },
  hero: { gap: 4, paddingTop: 4 },
  heroTitle: { color: colors.text, fontSize: 24, fontWeight: '900' },
  heroText: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  filterLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  chips: { gap: 8, paddingRight: 8 },
  count: { color: colors.textMuted, fontSize: 13 },
  row: { gap: 12 },
  cell: { flex: 1, maxWidth: '48.5%' },
})
