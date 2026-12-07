import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing, ThemeOptions, Themes } from '@/constants/theme';
import { setThemeName, useTheme, useThemeName } from '@/hooks/use-theme';

/** The three themes side by side, each with a small preview of its colors. */
export function ThemePicker() {
  const theme = useTheme();
  const selected = useThemeName();

  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {ThemeOptions.map((option) => {
        const preview = Themes[option.name];
        const isSelected = option.name === selected;

        return (
          <Pressable
            key={option.name}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={`Tema ${option.label}`}
            onPress={() => setThemeName(option.name)}
            style={({ pressed }) => [
              styles.option,
              {
                borderColor: isSelected ? theme.link : theme.border,
                backgroundColor: theme.backgroundElement,
              },
              pressed && styles.pressed,
            ]}>
            <LinearGradient colors={preview.gradient} style={styles.preview}>
              <View
                style={[
                  styles.previewCard,
                  { backgroundColor: preview.card, borderColor: preview.cardBorder },
                ]}>
                <View style={[styles.previewLine, { backgroundColor: preview.text }]} />
                <View
                  style={[styles.previewLine, styles.short, { backgroundColor: preview.primary }]}
                />
              </View>
            </LinearGradient>
            <View style={styles.caption}>
              <ThemedText type="smallBold" numberOfLines={1} style={styles.flex}>
                {option.label}
              </ThemedText>
              {isSelected ? <Icon name="check" color={theme.link} size={16} /> : null}
            </View>
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
              {option.description}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  option: {
    flex: 1,
    gap: Spacing.one,
    padding: Spacing.two,
    borderRadius: Radius.medium,
    borderWidth: 2,
  },
  preview: {
    height: 64,
    borderRadius: Radius.small,
    padding: Spacing.two,
    justifyContent: 'flex-end',
  },
  previewCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 6,
    gap: 4,
  },
  previewLine: {
    height: 4,
    borderRadius: 2,
    width: '80%',
  },
  short: {
    width: '45%',
  },
  caption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  flex: {
    flex: 1,
  },
  pressed: {
    opacity: 0.75,
  },
});
