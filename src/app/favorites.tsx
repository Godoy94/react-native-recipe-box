import { useRouter } from 'expo-router'
import { useState } from 'react'
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { Button, MessageState } from '../components/ui'
import { useRecipeStore } from '../store/recipeStore'
import { colors } from '../theme/colors'
import { cuisineLabel, difficultyLabel, formatMinutes, pluralize } from '../utils/recipes'

export default function FavoritesScreen() {
  const router = useRouter()
  const favorites = useRecipeStore((s) => s.favorites)
  const removeFavorite = useRecipeStore((s) => s.removeFavorite)
  const clearFavorites = useRecipeStore((s) => s.clearFavorites)
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <View style={styles.screen}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="favorites" />
            <Text style={styles.title}>Receitas favoritas</Text>
            <Text style={styles.hint}>
              {favorites.length > 0 ? `${pluralize(favorites.length, 'receita salva', 'receitas salvas')} neste aparelho.` : 'Salvas neste aparelho, mesmo sem internet.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: String(item.id) } })}
            accessibilityRole="button"
            accessibilityLabel={`Ver receita ${item.name}`}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
          >
            <View style={styles.thumb}>{item.image ? <Image source={{ uri: item.image }} style={styles.image} /> : <Text style={styles.emoji}>🍽️</Text>}</View>
            <View style={styles.body}>
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.subtitle}>
                {cuisineLabel(item.cuisine)} · {difficultyLabel(item.difficulty)} · ⏱ {formatMinutes(item.totalMinutes)}
              </Text>
            </View>
            <Pressable
              onPress={() => removeFavorite(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Remover ${item.name} das favoritas`}
              hitSlop={8}
              style={styles.remove}
            >
              <Text style={styles.removeText}>✕</Text>
            </Pressable>
          </Pressable>
        )}
        ListEmptyComponent={
          <MessageState emoji="❤️" title="Nenhuma favorita ainda" hint="Toque no coração de uma receita para guardá-la aqui." actionLabel="Ver receitas" onAction={() => router.replace('/')} />
        }
        ListFooterComponent={
          favorites.length > 0 ? (
            <View style={styles.footer}>
              {confirmClear ? (
                <>
                  <Text style={styles.hint}>Remover todas as favoritas?</Text>
                  <View style={styles.confirmRow}>
                    <Button label="Cancelar" variant="secondary" onPress={() => setConfirmClear(false)} style={{ flex: 1 }} />
                    <Button
                      label="Sim, limpar"
                      onPress={() => {
                        clearFavorites()
                        setConfirmClear(false)
                      }}
                      style={{ flex: 1 }}
                    />
                  </View>
                </>
              ) : (
                <Button label="Limpar favoritas" variant="ghost" onPress={() => setConfirmClear(true)} />
              )}
            </View>
          ) : undefined
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 8, marginBottom: 4 },
  title: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 4 },
  hint: { color: colors.textMuted, fontSize: 14 },
  card: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 12 },
  thumb: { width: 64, height: 64, borderRadius: 16, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  emoji: { fontSize: 28 },
  body: { flex: 1, gap: 4, paddingRight: 24 },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: 13 },
  remove: { position: 'absolute', right: 12, top: 12 },
  removeText: { color: colors.textMuted, fontSize: 16 },
  footer: { gap: 10, marginTop: 8 },
  confirmRow: { flexDirection: 'row', gap: 10 },
})
