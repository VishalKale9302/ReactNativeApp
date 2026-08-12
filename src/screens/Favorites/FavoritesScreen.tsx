import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { useFavoriteImages } from '@/hooks/useFavoriteImages';
import { ImageCard } from '@/components/ImageCard';
import { SearchBar } from '@/components/SearchAndFilter';
import { LoadingView, ErrorView, EmptyView } from '@/components/StateViews';
import { spacing, typography } from '@/theme/colors';
import { FavoritesStackParamList } from '@/navigation/types';
import { PicsumImage } from '@/types';

export function FavoritesScreen() {
  const { colors } = useThemeStore();
  const user = useAuthStore((s) => s.user);
  const { ids, toggle } = useFavoritesStore();
  const { images, loading, error, refresh } = useFavoriteImages(ids);
  const navigation = useNavigation<NativeStackNavigationProp<FavoritesStackParamList>>();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return images;
    const q = search.trim().toLowerCase();
    return images.filter((img) => img.author.toLowerCase().includes(q));
  }, [images, search]);

  const handleRemove = (imageId: string) => {
    if (user) toggle(user.email, imageId);
  };

  const renderItem = ({ item, index }: { item: PicsumImage; index: number }) => (
    <ImageCard
      image={item}
      index={index}
      isFavorite
      onPress={() => navigation.navigate('ImageDetails', { image: item })}
      onToggleFavorite={() => handleRemove(item.id)}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View entering={FadeInDown.duration(350)} style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Favorites</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>{ids.length} saved image{ids.length !== 1 ? 's' : ''}</Text>
      </Animated.View>

      {ids.length > 0 && (
        <View style={{ paddingHorizontal: spacing.lg }}>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Search favorites…" />
        </View>
      )}

      {loading ? (
        <LoadingView label="Loading your favorites…" />
      ) : error ? (
        <ErrorView message={error} onRetry={refresh} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyView
              icon="heart-outline"
              title={ids.length === 0 ? 'No favorites yet' : 'No matches'}
              subtitle={ids.length === 0 ? 'Tap the heart on any image to save it here.' : 'Try a different search term.'}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  title: { ...typography.h1 },
  subtitle: { ...typography.body, marginTop: 2 },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, flexGrow: 1 },
});
