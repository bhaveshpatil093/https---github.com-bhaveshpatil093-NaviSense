import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useDeviceStore } from '../store/deviceStore';
import { Colors } from '../constants/colors';
import { Typography, sizes } from '../constants/typography';
import { Layout } from '../constants/layout';

interface Tile {
  key: string;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  route: string;
  accessibilityLabel: string;
  badgeKey?: 'alerts';
}

const TILES: Tile[] = [
  {
    key: 'feed',
    label: 'Live Feed',
    icon: 'video',
    route: '/(tabs)/feed',
    accessibilityLabel: 'Navigate to live camera feed',
  },
  {
    key: 'detect',
    label: 'AI Detect',
    icon: 'brain',
    route: '/(tabs)/feed',
    accessibilityLabel: 'Navigate to AI detection feed',
  },
  {
    key: 'alerts',
    label: 'Alerts',
    icon: 'bell',
    route: '/(tabs)/alerts',
    accessibilityLabel: 'Navigate to alert log',
    badgeKey: 'alerts',
  },
  {
    key: 'settings',
    label: 'Settings',
    icon: 'cog',
    route: '/(tabs)/settings',
    accessibilityLabel: 'Navigate to settings',
  },
];

interface TileItemProps {
  tile: Tile;
  alertCount: number;
}

const TileItem = ({ tile, alertCount }: TileItemProps) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.97, { duration: 100 });
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 100 });
  };

  const handlePress = () => {
    router.push(tile.route as Parameters<typeof router.push>[0]);
  };

  const badgeCount = tile.badgeKey === 'alerts' ? alertCount : 0;

  return (
    <Animated.View style={[styles.tileWrapper, animatedStyle]}>
      <Pressable
        style={styles.tile}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityLabel={tile.accessibilityLabel}
        accessibilityRole="button"
      >
        <View style={styles.iconWrapper}>
          <MaterialCommunityIcons
            name={tile.icon}
            size={24}
            color={Colors.accentBlue}
            accessibilityElementsHidden={true}
          />
          {badgeCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {badgeCount > 99 ? '99+' : String(badgeCount)}
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.tileLabel} allowFontScaling={true}>
          {tile.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

export const TileGrid = () => {
  const alertCount = useDeviceStore(s => s.alerts.length);

  return (
    <View style={styles.grid}>
      {TILES.map(tile => (
        <TileItem key={tile.key} tile={tile} alertCount={alertCount} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Layout.sm,
  },
  tileWrapper: {
    width: '48.5%',
  },
  tile: {
    backgroundColor: Colors.bgCard,
    borderRadius: Layout.radiusMd,
    height: Layout.tileHeight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Layout.xs,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: Layout.touchMinSize,
  },
  iconWrapper: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -8,
    backgroundColor: Colors.accentRed,
    borderRadius: Layout.radiusFull,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontFamily: Typography.bodyMedFont,
    fontSize: sizes.xs,
    color: Colors.textPrimary,
  },
  tileLabel: {
    fontFamily: Typography.bodyFont,
    fontSize: sizes.sm,
    color: Colors.textSecondary,
  },
});
