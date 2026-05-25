import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Typography, sizes } from '../constants/typography';
import { Layout } from '../constants/layout';

export type StatusRingStatus = 'clear' | 'obstacle' | 'fall' | 'cliff' | 'offline';

interface StatusRingProps {
  status: StatusRingStatus;
}

const STATUS_CONFIG: Record<StatusRingStatus, {
  borderColor: string;
  iconName: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
}> = {
  clear: {
    borderColor: Colors.accentGreen,
    iconName: 'check-circle',
    label: 'ALL CLEAR',
  },
  obstacle: {
    borderColor: Colors.accentOrange,
    iconName: 'alert-circle',
    label: 'OBSTACLE',
  },
  fall: {
    borderColor: Colors.accentRed,
    iconName: 'alert',
    label: 'FALL',
  },
  cliff: {
    borderColor: Colors.accentRed,
    iconName: 'trending-down',
    label: 'CLIFF',
  },
  offline: {
    borderColor: Colors.border,
    iconName: 'wifi-off',
    label: 'OFFLINE',
  },
};

export const StatusRing = ({ status }: StatusRingProps) => {
  const scale = useSharedValue(1);
  const config = STATUS_CONFIG[status];

  useEffect(() => {
    if (status === 'clear') {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 1000 }),
          withTiming(1, { duration: 1000 }),
        ),
        -1,
        false
      );
    } else {
      cancelAnimation(scale);
      scale.value = 1;
    }
  }, [status, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const iconColor = config.borderColor;

  return (
    <View style={styles.wrapper} accessibilityLabel={`Status: ${config.label}`}>
      <Animated.View
        style={[
          styles.ring,
          { borderColor: config.borderColor },
          animatedStyle,
        ]}
      >
        <MaterialCommunityIcons
          name={config.iconName}
          size={36}
          color={iconColor}
          accessibilityElementsHidden={true}
        />
      </Animated.View>
      <Text style={styles.label} allowFontScaling={true}>
        {config.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: Layout.sm,
  },
  ring: {
    width: Layout.statusRingSize,
    height: Layout.statusRingSize,
    borderRadius: Layout.radiusFull,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgCard,
  },
  label: {
    fontFamily: Typography.headingFont,
    fontSize: sizes.xs,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
  },
});
