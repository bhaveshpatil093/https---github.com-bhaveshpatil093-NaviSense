import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  cancelAnimation,
} from 'react-native-reanimated';
import { Colors } from '../constants/colors';
import { Typography, sizes } from '../constants/typography';
import { Layout } from '../constants/layout';

type DetectionLabelProps = {
  label: 'vehicle' | 'animal' | 'person' | 'pothole' | 'overhead' | 'clear';
  confidence: number; // 0-1
  onRemove?: () => void;
  durationMs?: number; // auto-dismiss after
};

const LABEL_COLORS: Record<DetectionLabelProps['label'], string> = {
  vehicle: Colors.accentBlue,
  animal: Colors.accentGreen,
  person: Colors.accentOrange,
  pothole: Colors.accentRed,
  overhead: Colors.accentRed,
  clear: Colors.textMuted,
};

export const DetectionLabel = ({ label, confidence, onRemove, durationMs = 4000 }: DetectionLabelProps) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(10);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 200 });
    translateY.value = withTiming(0, { duration: 200 });
    if (durationMs && onRemove) {
      const timeout = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 200 }, () => {
          onRemove();
        });
      }, durationMs);
      return () => {
        clearTimeout(timeout);
        cancelAnimation(opacity);
        cancelAnimation(translateY);
      };
    }
    return () => {
      cancelAnimation(opacity);
      cancelAnimation(translateY);
    };
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const bgColor = LABEL_COLORS[label];
  const confPercent = Math.round(confidence * 100);

  return (
    <Animated.View style={[styles.container, animatedStyle, { backgroundColor: bgColor }]}>
      <Text style={styles.text} allowFontScaling={true}>
        {label.toUpperCase()} ({confPercent}%)
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Layout.sm,
    paddingVertical: Layout.xs / 2,
    borderRadius: Layout.radiusSm,
    alignSelf: 'flex-start',
    marginBottom: Layout.xs,
  },
  text: {
    fontFamily: Typography.bodyFont,
    fontSize: sizes.xs,
    color: Colors.textPrimary,
  },
});
