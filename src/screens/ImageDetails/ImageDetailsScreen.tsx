import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable, Dimensions, Alert, Modal } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { spacing, typography, radius } from '@/theme/colors';
import { HomeStackParamList } from '@/navigation/types';

const { width } = Dimensions.get('window');

export function ImageDetailsScreen() {
  const { colors } = useThemeStore();
  const user = useAuthStore((s) => s.user);
  const { ids: favoriteIds, toggle } = useFavoritesStore();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<HomeStackParamList, 'ImageDetails'>>();
  const { image } = route.params;

  const [downloading, setDownloading] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);

  const isFavorite = favoriteIds.includes(image.id);

  const handleToggleFavorite = () => {
    if (user) toggle(user.email, image.id);
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please allow gallery access to save images.');
        return;
      }
      const fileUri = `${FileSystem.cacheDirectory}lumina-${image.id}.jpg`;
      const { uri } = await FileSystem.downloadAsync(image.download_url, fileUri);
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('Lumina Gallery', asset, false);
      Alert.alert('Saved', 'Image saved to your device gallery.');
    } catch (e) {
      Alert.alert('Download failed', 'Something went wrong while saving the image.');
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    const available = await Sharing.isAvailableAsync();
    if (!available) {
      Alert.alert('Sharing unavailable', 'Sharing is not supported on this device.');
      return;
    }
    try {
      const fileUri = `${FileSystem.cacheDirectory}lumina-share-${image.id}.jpg`;
      const { uri } = await FileSystem.downloadAsync(image.download_url, fileUri);
      await Sharing.shareAsync(uri);
    } catch {
      Alert.alert('Share failed', 'Could not prepare the image for sharing.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View entering={FadeIn.duration(250)} style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={[styles.iconButton, { backgroundColor: colors.card }]}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Pressable onPress={handleToggleFavorite} style={[styles.iconButton, { backgroundColor: colors.card }]}>
          <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={22} color={isFavorite ? colors.danger : colors.text} />
        </Pressable>
      </Animated.View>

      <Pressable onPress={() => setFullScreen(true)}>
        <Animated.Image
          entering={ZoomIn.duration(350)}
          source={{ uri: image.download_url }}
          style={styles.heroImage}
          resizeMode="cover"
        />
      </Pressable>

      <Animated.View entering={FadeIn.delay(150).duration(350)} style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[styles.author, { color: colors.text }]}>{image.author}</Text>
        <Text style={[styles.meta, { color: colors.textMuted }]}>Image ID #{image.id} · {image.width}×{image.height}</Text>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={handleDownload}
            disabled={downloading}
            style={[styles.actionButton, { backgroundColor: colors.primary, opacity: downloading ? 0.6 : 1 }]}
          >
            <Ionicons name="download-outline" size={18} color={colors.onPrimary} />
            <Text style={[styles.actionText, { color: colors.onPrimary }]}>{downloading ? 'Saving…' : 'Download'}</Text>
          </Pressable>
          <Pressable
            onPress={handleShare}
            style={[styles.actionButton, styles.secondaryAction, { borderColor: colors.primary }]}
          >
            <Ionicons name="share-social-outline" size={18} color={colors.primary} />
            <Text style={[styles.actionText, { color: colors.primary }]}>Share</Text>
          </Pressable>
        </View>
      </Animated.View>

      <Modal visible={fullScreen} transparent animationType="fade" onRequestClose={() => setFullScreen(false)}>
        <Pressable style={styles.fullScreenBackdrop} onPress={() => setFullScreen(false)}>
          <Image source={{ uri: image.download_url }} style={styles.fullScreenImage} resizeMode="contain" />
          <Pressable onPress={handleDownload} style={[styles.fullScreenDownload, { backgroundColor: colors.primary }]}>
            <Ionicons name="download-outline" size={22} color={colors.onPrimary} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroImage: { width, height: width * 1.1 },
  infoCard: {
    marginTop: -radius.xl,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    flex: 1,
  },
  author: { ...typography.h2 },
  meta: { ...typography.body, marginTop: spacing.xs, marginBottom: spacing.lg },
  actionsRow: { flexDirection: 'row', gap: spacing.md },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: radius.md,
  },
  secondaryAction: { backgroundColor: 'transparent', borderWidth: 1.5 },
  actionText: { ...typography.button },
  fullScreenBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', alignItems: 'center', justifyContent: 'center' },
  fullScreenImage: { width: '100%', height: '80%' },
  fullScreenDownload: {
    position: 'absolute',
    bottom: 50,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
