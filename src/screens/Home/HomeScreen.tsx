import React, { useMemo, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, Pressable } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { useImages } from '@/hooks/useImages';
import { useDebounce } from '@/hooks/useDebounce';
import { ImageCard } from '@/components/ImageCard';
import { SearchBar, FilterChips, FilterOption, applyFilter } from '@/components/SearchAndFilter';
import { LoadingView, ErrorView, EmptyView } from '@/components/StateViews';
import { spacing, typography } from '@/theme/colors';
import { HomeStackParamList } from '@/navigation/types';
import { PicsumImage } from '@/types';

export function HomeScreen() {
  const { colors, mode, toggleTheme } = useThemeStore();
  const user = useAuthStore((s) => s.user);
  const { ids: favoriteIds, toggle: toggleFavorite } = useFavoritesStore();
  const { images, loading, loadingMore, refreshing, error, loadMore, refresh } = useImages();
  const navigation = useNavigation<NativeStackNavigationProp<HomeStackParamList>>();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterOption>('ALL');
  const debouncedSearch = useDebounce(search, 300);

  const filtered = useMemo(() => {
    let result = applyFilter(images, filter);
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.trim().toLowerCase();
      result = result.filter((img) => img.author.toLowerCase().includes(q));
    }
    return result;
  }, [images, filter, debouncedSearch]);

  const handleToggleFavorite = useCallback(
    (imageId: string) => {
      if (user) toggleFavorite(user.email, imageId);
    },
    [user, toggleFavorite]
  );

  const renderItem = ({ item, index }: { item: PicsumImage; index: number }) => (
    <ImageCard
      image={item}
      index={index}
      isFavorite={favoriteIds.includes(item.id)}
      onPress={() => navigation.navigate('ImageDetails', { image: item })}
      onToggleFavorite={() => handleToggleFavorite(item.id)}
    />
  );

  if (loading) return <LoadingView label="Fetching fresh images…" />;
  if (error && images.length === 0) return <ErrorView message={error} onRetry={refresh} />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View entering={FadeInDown.duration(350)} style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>Welcome back,</Text>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {user?.fullName?.split(' ')[0] ?? 'Explorer'}
          </Text>
        </View>
        <Pressable
          onPress={toggleTheme}
          style={[styles.themeToggle, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
        >
          <Ionicons name={mode === 'dark' ? 'sunny' : 'moon'} size={18} color={colors.primary} />
        </Pressable>
      </Animated.View>

      <View style={styles.controls}>
        <SearchBar value={search} onChangeText={setSearch} />
        <FilterChips value={filter} onChange={setFilter} />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={search.trim() ? undefined : loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
        }
        ListEmptyComponent={
          <EmptyView title="No images found" subtitle="Try a different search term or filter." />
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={{ paddingVertical: spacing.lg }}>
              <LoadingView label="Loading more…" />
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  greeting: { ...typography.caption, textTransform: 'uppercase' },
  title: { ...typography.h1, maxWidth: 220 },
  themeToggle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  controls: { paddingHorizontal: spacing.lg },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, flexGrow: 1 },
});
