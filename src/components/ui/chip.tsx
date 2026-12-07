import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Color used when selected. Defaults to the primary color. */
  color?: string;
  icon?: IconName;
};

/** Pill-shaped option, used for filters and choices inside forms. */
export function Chip({ label, selected, onPress, color, icon }: ChipProps) {
  const theme = useTheme();
  const activeColor = color ?? theme.primary;
  // Colored chips (income/expense) are light in the dark themes, so they get dark text.
  const selectedText = color && theme.dark ? '#14102E' : theme.onPrimary;
  const textColor = selected ? selectedText : theme.text;

  return (
    <Pressable
      // Chips are single choices inside a group (type, unit, filter), like radio buttons.
      accessibilityRole="radio"
      aria-checked={selected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? activeColor : theme.backgroundElement,
          borderColor: selected ? activeColor : theme.border,
        },
        pressed && styles.pressed,
      ]}>
      {icon ? <Icon name={icon} color={textColor} size={16} /> : null}
      <ThemedText type="small" style={{ color: textColor }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    minHeight: 40,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.75,
  },
});
