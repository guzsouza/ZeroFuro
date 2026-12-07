import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PlanCard } from '@/components/plan-card';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { CURRENT_PLAN, PLANS, type BillingCycle, type PlanId } from '@/constants/plans';
import { Spacing } from '@/constants/theme';

const FAQ = [
  {
    question: 'Posso cancelar quando quiser?',
    answer: 'Sim. Sem multa e sem fidelidade. Você volta para o plano Grátis e seus dados continuam lá.',
  },
  {
    question: 'Como vou pagar?',
    answer: 'Por Pix, boleto ou cartão de crédito, no mês a mês ou de uma vez no plano anual.',
  },
  {
    question: 'A IA vê os dados do meu negócio?',
    answer:
      'Só para responder você e gerar as previsões. Os dados não são vendidos nem usados para anúncios.',
  },
];

/** Scope of the future SaaS: plans and prices. Nothing is charged yet. */
export default function PlansScreen() {
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [chosen, setChosen] = useState<PlanId | null>(null);

  return (
    <Screen withHeader>
      <View style={styles.hero}>
        <ThemedText type="subtitle" accessibilityRole="header" style={styles.center}>
          Escolha seu plano
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          Comece grátis. Mude de plano quando o seu negócio crescer.
        </ThemedText>
      </View>

      <View accessibilityRole="radiogroup" style={styles.cycles}>
        <Chip label="Mensal" selected={cycle === 'monthly'} onPress={() => setCycle('monthly')} />
        <Chip
          label="Anual · 2 meses grátis"
          selected={cycle === 'yearly'}
          onPress={() => setCycle('yearly')}
        />
      </View>

      {PLANS.map((plan) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          cycle={cycle}
          isCurrent={plan.id === CURRENT_PLAN}
          isChosen={chosen === plan.id}
          onChoose={() => setChosen(plan.id)}
        />
      ))}

      <Card label="Perguntas frequentes" icon="info">
        {FAQ.map((item) => (
          <View key={item.question} style={styles.faq}>
            <ThemedText type="smallBold">{item.question}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {item.answer}
            </ThemedText>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: Spacing.two,
    paddingTop: Spacing.two,
  },
  center: {
    textAlign: 'center',
  },
  cycles: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  faq: {
    gap: Spacing.half,
  },
});
