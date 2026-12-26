import { useLocalSearchParams, useRouter } from 'expo-router'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Badge, Button, Card, ErrorState, LoadingState, ProgressBar } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import { fetchRecipe } from '../../services/recipeApi'
import { isFavorite, useRecipeStore } from '../../store/recipeStore'
import { colors } from '../../theme/colors'
import {
  checklistProgress,
  cuisineLabel,
  difficultyLabel,
  difficultyTone,
  formatMinutes,
  formatRating,
  mealTypeLabel,
  pluralize,
  toFavorite,
  totalMinutes,
} from '../../utils/recipes'

const EMPTY: string[] = []

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { data: recipe, loading, error, reload } = useAsync(() => fetchRecipe(id ?? ''), [id])
  const favorites = useRecipeStore((s) => s.favorites)
  const toggleFavorite = useRecipeStore((s) => s.toggleFavorite)
  const checklist = useRecipeStore((s) => s.checklist)
  const toggleIngredient = useRecipeStore((s) => s.toggleIngredient)
  const resetChecklist = useRecipeStore((s) => s.resetChecklist)

  if (loading) return <LoadingState label="Carregando receita…" />
  if (error || !recipe) {
    return (
      <View style={styles.center}>
        <ErrorState message={error ?? 'Receita não encontrada.'} onRetry={reload} />
        <Button label="Voltar às receitas" variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
    )
  }

  const favorite = isFavorite(favorites, recipe.id)
  const checked = checklist[String(recipe.id)] ?? EMPTY
  const progress = checklistProgress(recipe.ingredients, checked)
  const done = recipe.ingredients.filter((i) => checked.includes(i)).length

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.imageBox}>
        {recipe.image ? <Image source={{ uri: recipe.image }} style={styles.image} resizeMode="cover" accessibilityLabel={`Foto de ${recipe.name}`} /> : <Text style={styles.placeholder}>🍽️</Text>}
      </View>
      <Text style={styles.name}>{recipe.name}</Text>
      <View style={styles.badges}>
        <Badge label={cuisineLabel(recipe.cuisine)} />
        <Badge label={difficultyLabel(recipe.difficulty)} tone={difficultyTone(recipe.difficulty)} />
        <Badge label={`★ ${formatRating(recipe.rating)} (${recipe.reviewCount})`} tone="accent" />
        {recipe.mealType.map((m) => (
          <Badge key={m} label={mealTypeLabel(m)} tone="muted" />
        ))}
      </View>

      <Button
        label={favorite ? '❤️ Remover das favoritas' : '🤍 Salvar nas favoritas'}
        variant={favorite ? 'secondary' : 'primary'}
        accessibilityLabel={favorite ? `Remover ${recipe.name} das favoritas` : `Adicionar ${recipe.name} às favoritas`}
        onPress={() => toggleFavorite(toFavorite(recipe))}
      />

      <View style={styles.stats}>
        {[
          ['Preparo', formatMinutes(recipe.prepTimeMinutes)],
          ['Cozimento', formatMinutes(recipe.cookTimeMinutes)],
          ['Total', formatMinutes(totalMinutes(recipe))],
          ['Porções', String(recipe.servings || '—')],
          ['Calorias', recipe.caloriesPerServing ? `${recipe.caloriesPerServing} kcal` : '—'],
        ].map(([label, value]) => (
          <View key={label} style={styles.stat}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <Card style={styles.section}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Checklist de ingredientes</Text>
          {done > 0 ? (
            <Pressable onPress={() => resetChecklist(recipe.id)} accessibilityRole="button" accessibilityLabel="Desmarcar todos os ingredientes" hitSlop={8}>
              <Text style={styles.link}>Limpar</Text>
            </Pressable>
          ) : null}
        </View>
        <Text style={styles.muted} accessibilityLiveRegion="polite">
          {done} de {pluralize(recipe.ingredients.length, 'ingrediente', 'ingredientes')} separados
        </Text>
        <ProgressBar value={progress} label="Progresso do checklist" />
        {recipe.ingredients.map((ingredient) => {
          const on = checked.includes(ingredient)
          return (
            <Pressable
              key={ingredient}
              onPress={() => toggleIngredient(recipe.id, ingredient)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={ingredient}
              style={styles.checkRow}
            >
              <View style={[styles.checkbox, on && styles.checkboxOn]}>
                <Text style={styles.checkMark}>{on ? '✓' : ''}</Text>
              </View>
              <Text style={[styles.ingredient, on && styles.ingredientOn]}>{ingredient}</Text>
            </Pressable>
          )
        })}
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Modo de preparo</Text>
        {recipe.instructions.map((step, index) => (
          <View key={`${index}-${step}`} style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </Card>

      {recipe.tags.length > 0 ? (
        <View style={styles.badges}>
          {recipe.tags.map((t) => (
            <Badge key={t} label={`#${t}`} tone="muted" />
          ))}
        </View>
      ) : null}
      <Text style={styles.source}>Dados: DummyJSON Recipes API. Nomes, ingredientes e modo de preparo vêm em inglês da origem.</Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', padding: 16, gap: 8, backgroundColor: colors.background },
  imageBox: { height: 220, borderRadius: 22, overflow: 'hidden', backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  placeholder: { fontSize: 64 },
  name: { color: colors.text, fontSize: 26, fontWeight: '900' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stat: { flexGrow: 1, flexBasis: '30%', backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 10, alignItems: 'center', gap: 2 },
  statValue: { color: colors.primary, fontSize: 15, fontWeight: '800' },
  statLabel: { color: colors.textMuted, fontSize: 12 },
  section: { gap: 10 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  link: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  muted: { color: colors.textMuted, fontSize: 13 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border },
  checkbox: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: colors.primary },
  checkMark: { color: colors.onPrimary, fontWeight: '900', fontSize: 14 },
  ingredient: { color: colors.text, fontSize: 15, flex: 1 },
  ingredientOn: { color: colors.textMuted, textDecorationLine: 'line-through' },
  step: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  stepNumber: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  stepNumberText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  stepText: { color: colors.text, fontSize: 15, lineHeight: 21, flex: 1 },
  source: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
})
