import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ButtonProps = Omit<PressableProps, 'children'> & {
  title: string;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: IconName;
  /** Smaller button for headers and rows. */
  compact?: boolean;
  loading?: boolean;
};

export function Button({
  title,
  variant = 'primary',
  icon,
  compact,
  loading,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const theme = useTheme();

  const background =
    variant === 'primary' ? theme.primary : variant === 'danger' ? theme.expense : theme.backgroundElement;
  // The expense color is a light pink in the dark themes, so danger buttons get dark text there.
  const textColor =
    variant === 'secondary' ? theme.text : variant === 'danger' && theme.dark ? '#1A1033' : theme.onPrimary;
  const isDisabled = !!disabled || !!loading;

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={isDisabled}
      aria-busy={!!loading}
      disabled={isDisabled}
      style={(state) => [
        styles.button,
        compact && styles.compact,
        {
          backgroundColor: background,
          borderColor: variant === 'secondary' ? theme.border : background,
        },
        (state.pressed || isDisabled) && styles.dimmed,
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon ? <Icon name={icon} color={textColor} size={compact ? 16 : 18} /> : null}
          <ThemedText type="smallBold" style={{ color: textColor }}>
            {title}
          </ThemedText>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.four,
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: {
    minHeight: 40,
    paddingHorizontal: Spacing.three,
  },
  dimmed: {
    opacity: 0.6,
  },
});
