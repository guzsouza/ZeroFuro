import { Pressable, StyleSheet, View } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ToggleProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
};

/**
 * On/off switch drawn with plain views, so it looks the same on iOS, Android
 * and web (React Native's Switch ignores some colors on web).
 */
export function Toggle({ value, onValueChange, accessibilityLabel }: ToggleProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      aria-checked={value}
      hitSlop={8}
      onPress={() => onValueChange(!value)}
      style={[
        styles.track,
        {
          backgroundColor: value ? theme.primary : theme.backgroundSelected,
          borderColor: value ? theme.primary : theme.border,
        },
      ]}>
      <View style={[styles.thumb, value ? styles.on : styles.off]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 52,
    height: 32,
    borderRadius: Radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: '#FFFFFF',
  },
  on: {
    alignSelf: 'flex-end',
  },
  off: {
    alignSelf: 'flex-start',
  },
});
