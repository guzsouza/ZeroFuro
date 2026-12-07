import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type ProgressBarProps = {
  /** From 0 to 1. Values outside the range are clamped. */
  value: number;
  /** Solid color. Without it, the theme's accent gradient is used. */
  color?: string;
  height?: number;
};

/** Horizontal bar, like the air quality bar in the prototype. */
export function ProgressBar({ value, color, height = 8 }: ProgressBarProps) {
  const theme = useTheme();
  const ratio = Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : 0;
  const fill = { width: `${ratio * 100}%` as const, borderRadius: height / 2 };

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
      style={[styles.track, { height, borderRadius: height / 2, backgroundColor: theme.backgroundElement }]}>
      {color ? (
        <View style={[styles.fill, fill, { backgroundColor: color }]} />
      ) : (
        <LinearGradient
          colors={theme.accentGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, fill]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
