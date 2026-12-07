import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import type { BillingCycle, Plan } from '@/constants/plans';
import { useTheme } from '@/hooks/use-theme';
import { formatCurrency } from '@/utils/format';
import { amountWithoutSymbol, planPrice } from '@/utils/plans';

type PlanCardProps = {
  plan: Plan;
  cycle: BillingCycle;
  isCurrent: boolean;
  /** The user tapped "Quero este plano": show the "em breve" note. */
  isChosen: boolean;
  onChoose: () => void;
};

/** One plan: big price (like the temperature in the prototype), features and action. */
export function PlanCard({ plan, cycle, isCurrent, isChosen, onChoose }: PlanCardProps) {
  const theme = useTheme();
  const price = planPrice(plan, cycle);
  const isFree = plan.monthlyPrice === 0;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: plan.recommended ? theme.link : theme.cardBorder,
          borderWidth: plan.recommended ? 2 : 1,
        },
      ]}>
      <View style={styles.header}>
        <View style={[styles.iconCircle, { backgroundColor: theme.backgroundElement }]}>
          <Icon name={plan.icon} color={plan.recommended ? theme.link : theme.text} size={20} />
        </View>
        <ThemedText type="heading" style={styles.flex}>
          {plan.name}
        </ThemedText>
        {plan.recommended ? (
          <View style={[styles.badge, { backgroundColor: theme.primary }]}>
            <ThemedText style={[styles.badgeText, { color: theme.onPrimary }]}>Recomendado</ThemedText>
          </View>
        ) : null}
        {isCurrent ? (
          <View style={[styles.badge, { backgroundColor: theme.backgroundSelected }]}>
            <ThemedText style={[styles.badgeText, { color: theme.text }]}>Seu plano</ThemedText>
          </View>
        ) : null}
      </View>

      <ThemedText type="small" themeColor="textSecondary">
        {plan.tagline}
      </ThemedText>

      <View>
        <View style={styles.priceRow}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            R$
          </ThemedText>
          <ThemedText style={styles.price}>{amountWithoutSymbol(formatCurrency(price.perMonth))}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            /mês
          </ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          {isFree
            ? 'Para sempre, sem cartão de crédito.'
            : cycle === 'yearly'
              ? `${formatCurrency(price.charged)} por ano · economize ${formatCurrency(price.savings)}`
              : `ou ${formatCurrency(plan.yearlyPrice)} no plano anual`}
        </ThemedText>
      </View>

      <View style={styles.features}>
        {plan.features.map((feature) => (
          <View key={feature.text} style={styles.feature}>
            <Icon
              name={feature.icon}
              color={feature.soon ? theme.link : theme.income}
              size={16}
              style={styles.featureIcon}
            />
            <ThemedText type="small" style={styles.flex}>
              {feature.text}
              {feature.soon ? (
                <ThemedText type="small" style={{ color: theme.link }}>
                  {'  '}· em breve
                </ThemedText>
              ) : null}
            </ThemedText>
          </View>
        ))}
      </View>

      {isCurrent ? (
        <Button title="Plano atual" variant="secondary" disabled />
      ) : (
        <Button
          title={`Quero o ${plan.name}`}
          icon={plan.id === 'ai' ? 'ai' : 'plans'}
          variant={plan.recommended ? 'primary' : 'secondary'}
          onPress={onChoose}
        />
      )}

      {isChosen ? (
        <View
          accessibilityLiveRegion="polite"
          style={[styles.note, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <Icon name="info" color={theme.link} size={18} />
          <ThemedText type="small" style={styles.flex}>
            Em breve! A assinatura por Pix, boleto ou cartão chega na próxima versão do ZeroFuro.
            Enquanto isso, todos os recursos já prontos estão liberados para você.
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.large,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  badge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Radius.pill,
  },
  badgeText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: 700,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.one,
  },
  price: {
    fontSize: 44,
    lineHeight: 52,
    fontWeight: 200,
    letterSpacing: -1,
  },
  features: {
    gap: Spacing.two,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  featureIcon: {
    marginTop: 2,
  },
  note: {
    flexDirection: 'row',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.medium,
    borderWidth: 1,
  },
});
