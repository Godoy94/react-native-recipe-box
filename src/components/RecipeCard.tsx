import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/colors'
import type { Recipe } from '../types'
import { cuisineLabel, difficultyLabel, difficultyTone, formatMinutes, formatRating, totalMinutes } from '../utils/recipes'
import { Badge } from './ui'

interface Props {
  recipe: Recipe
  favorite: boolean
  onPress: () => void
  onToggleFavorite: () => void
}

export function RecipeCard({ recipe, favorite, onPress, onToggleFavorite }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver receita ${recipe.name}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.imageBox}>
        {recipe.image ? (
          <Image source={{ uri: recipe.image }} style={styles.image} resizeMode="cover" accessibilityIgnoresInvertColors />
        ) : (
          <Text style={styles.placeholder}>🍽️</Text>
        )}
        <View style={styles.timePill}>
          <Text style={styles.timeText}>⏱ {formatMinutes(totalMinutes(recipe))}</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {recipe.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {cuisineLabel(recipe.cuisine)} · ★ {formatRating(recipe.rating)}
        </Text>
        <Badge label={difficultyLabel(recipe.difficulty)} tone={difficultyTone(recipe.difficulty)} />
      </View>
      <Pressable
        onPress={onToggleFavorite}
        accessibilityRole="button"
        accessibilityLabel={favorite ? `Remover ${recipe.name} das favoritas` : `Adicionar ${recipe.name} às favoritas`}
        accessibilityState={{ selected: favorite }}
        hitSlop={8}
        style={styles.heart}
      >
        <Text style={styles.heartText}>{favorite ? '❤️' : '🤍'}</Text>
      </Pressable>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  imageBox: { height: 120, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  placeholder: { fontSize: 40 },
  timePill: { position: 'absolute', left: 8, bottom: 8, backgroundColor: 'rgba(28,16,11,0.85)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  timeText: { color: colors.text, fontSize: 11, fontWeight: '700' },
  body: { padding: 12, gap: 6 },
  name: { color: colors.text, fontSize: 15, fontWeight: '800', minHeight: 38, paddingRight: 4 },
  meta: { color: colors.textMuted, fontSize: 12 },
  heart: { position: 'absolute', right: 8, top: 8, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(28,16,11,0.8)', alignItems: 'center', justifyContent: 'center' },
  heartText: { fontSize: 17 },
})
