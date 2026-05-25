import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useDeviceStore } from '../store/deviceStore';
import { Colors } from '../constants/colors';
import { Typography, sizes } from '../constants/typography';
import { Layout } from '../constants/layout';

export const DeviceStrip = () => {
  const status = useDeviceStore(s => s.status);
  const deviceName = useDeviceStore(s => s.deviceName);
  const isConnecting = useDeviceStore(s => s.isConnecting);

  const isConnected = status !== null && status.connected;
  const battery = status?.battery ?? null;
  const mode = status?.mode ?? null;

  const batteryIcon: keyof typeof MaterialCommunityIcons.glyphMap =
    battery === null ? 'battery-unknown'
    : battery > 80 ? 'battery-high'
    : battery > 40 ? 'battery-medium'
    : battery > 15 ? 'battery-low'
    : 'battery-alert';

  const batteryColor =
    battery === null ? Colors.textMuted
    : battery > 40 ? Colors.accentGreen
    : battery > 15 ? Colors.accentOrange
    : Colors.accentRed;

  return (
    <View style={styles.strip} accessibilityLabel={`Device: ${deviceName}`}>
      <View style={styles.left}>
        <View style={[styles.dot, { backgroundColor: isConnecting ? Colors.accentOrange : isConnected ? Colors.accentGreen : Colors.textMuted }]} />
        <Text style={styles.deviceName} allowFontScaling={true} numberOfLines={1}>
          {deviceName}
        </Text>
      </View>

      <View style={styles.right}>
        <View style={styles.modeChip}>
          <MaterialCommunityIcons
            name={mode === 'night' ? 'moon-waning-crescent' : 'white-balance-sunny'}
            size={12}
            color={Colors.textSecondary}
            accessibilityElementsHidden={true}
          />
          <Text style={styles.modeText} allowFontScaling={true}>
            {mode ? mode.toUpperCase() : '--'}
          </Text>
        </View>

        <View style={styles.batteryRow}>
          <MaterialCommunityIcons
            name={batteryIcon}
            size={16}
            color={batteryColor}
            accessibilityElementsHidden={true}
          />
          <Text style={[styles.batteryText, { color: batteryColor }]} allowFontScaling={true}>
            {battery !== null ? `${battery}%` : '--%'}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bgCard,
    borderRadius: Layout.radiusMd,
    paddingHorizontal: Layout.lg,
    paddingVertical: Layout.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Layout.sm,
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: Layout.radiusFull,
  },
  deviceName: {
    fontFamily: Typography.bodyMedFont,
    fontSize: sizes.sm,
    color: Colors.textPrimary,
    flexShrink: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Layout.md,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  modeText: {
    fontFamily: Typography.bodyFont,
    fontSize: sizes.xs,
    color: Colors.textSecondary,
  },
  batteryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  batteryText: {
    fontFamily: Typography.bodyMedFont,
    fontSize: sizes.sm,
  },
});
