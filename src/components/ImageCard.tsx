import React, { useEffect } from 'react';
import { Pressable, Text, View, StyleSheet, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  FadeIn,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '@/store/themeStore';
import { radius, spacing, typography } from '@/theme/colors';
import { PicsumImage } from '@/types';

interface Props {
  image: PicsumImage;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
  index?: number;
}

export function ImageCard({ image, isFavorite, onPress, onToggleFavorite, index = 0 }: Props) {
  const { colors } = useThemeStore();
  const heartScale = useSharedValue(1);

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handleHeartPress = () => {
    heartScale.value = withSpring(1.35, { damping: 6, stiffness: 300 }, () => {
      heartScale.value = withSpring(1, { damping: 8, stiffness: 260 });
    });
    onToggleFavorite();
  };

  const aspectRatio = image.width / image.height;

  return (
    <Animated.View entering={FadeIn.delay(Math.min(index, 10) * 40).duration(320)}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.cardBorder,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
      >
        <Image
          source={{ uri: `${image.download_url}` }}
          style={[styles.image, { aspectRatio: aspectRatio > 0 ? aspectRatio : 1 }]}
          resizeMode="cover"
        />
        <View style={styles.footer}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.author, { color: colors.text }]} numberOfLines={1}>
              {image.author}
            </Text>
            <Text style={[styles.id, { color: colors.textMuted }]}>#{image.id}</Text>
          </View>
          <Animated.View style={heartStyle}>
            <Pressable hitSlop={10} onPress={handleHeartPress} style={styles.heartButton}>
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={22}
                color={isFavorite ? colors.danger : colors.textMuted}
              />
            </Pressable>
          </Animated.View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  image: { width: '100%', backgroundColor: '#00000010' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  author: { ...typography.h3, fontSize: 15 },
  id: { fontSize: 11, marginTop: 2 },
  heartButton: { padding: spacing.xs },
});
