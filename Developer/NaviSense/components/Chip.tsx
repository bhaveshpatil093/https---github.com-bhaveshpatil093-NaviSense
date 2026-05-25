import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Typography, sizes } from '../constants/typography';
import { Layout } from '../constants/layout';

interface ChipProps {
  label: string;
  onPress?: () => void;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
}

export const Chip = ({ label, onPress, icon }: ChipProps) => {
  const Container = onPress ? Pressable : View;
  return (
    <Container
      style={styles.chip}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={label}
    >
      {icon && (
        <MaterialCommunityIcons
          name={icon}
          size={12}
          color={Colors.textPrimary}
          style={styles.icon}
          accessibilityElementsHidden={true}
        />
      )}
      <Text style={styles.label} allowFontScaling={true}>
        {label}
      </Text>
    </Container>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgElevated,
    borderRadius: Layout.radiusSm,
    paddingHorizontal: Layout.xs,
    paddingVertical: Layout.sm / 2,
    gap: Layout.xs / 2,
  },
  icon: {
    marginRight: Layout.xs / 2,
  },
  label: {
    fontFamily: Typography.bodyFont,
    fontSize: sizes.xs,
    color: Colors.textPrimary,
  },
});
