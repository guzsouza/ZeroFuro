/**
 * ZeroFuro's subscription plans. For now this is only the scope of the future
 * SaaS: nothing is charged and no limit is enforced yet.
 *
 * Prices were chosen for a MEI's budget: the Básico plan costs less than 0,3%
 * of the maximum monthly revenue of a MEI (R$ 6.750), and the yearly billing
 * gives two months for free.
 */
import type { IconName } from '@/components/ui/icon';

export type PlanId = 'free' | 'basic' | 'ai';
export type BillingCycle = 'monthly' | 'yearly';

export type PlanFeature = {
  icon: IconName;
  text: string;
  /** Not built yet: shown with an "em breve" tag. */
  soon?: boolean;
};

export type Plan = {
  id: PlanId;
  name: string;
  tagline: string;
  icon: IconName;
  monthlyPrice: number;
  yearlyPrice: number;
  /** Plan suggested to most users. */
  recommended?: boolean;
  features: PlanFeature[];
};

/** Every user is on the free plan while payments are not available. */
export const CURRENT_PLAN: PlanId = 'free';

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Grátis',
    tagline: 'Para começar a largar o caderno.',
    icon: 'wallet',
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      { icon: 'check', text: 'Receitas e despesas sem limite' },
      { icon: 'check', text: 'Até 30 produtos no estoque' },
      { icon: 'check', text: 'Resumo do mês e alerta de estoque baixo' },
      { icon: 'check', text: 'Categorias padrão para MEI' },
    ],
  },
  {
    id: 'basic',
    name: 'Básico',
    tagline: 'Para o MEI que vende produtos todo dia.',
    icon: 'inventory',
    monthlyPrice: 19.9,
    yearlyPrice: 199,
    features: [
      { icon: 'check', text: 'Tudo do plano Grátis' },
      { icon: 'check', text: 'Produtos sem limite, com entradas e saídas' },
      { icon: 'check', text: 'Relatórios e controle do limite de faturamento do MEI' },
      { icon: 'check', text: 'Categorias personalizadas' },
      { icon: 'download', text: 'Exportar relatórios em PDF e planilha', soon: true },
    ],
  },
  {
    id: 'ai',
    name: 'Inteligente',
    tagline: 'Um assistente com IA cuidando das contas com você.',
    icon: 'ai',
    monthlyPrice: 39.9,
    yearlyPrice: 399,
    recommended: true,
    features: [
      { icon: 'check', text: 'Tudo do plano Básico' },
      { icon: 'chat', text: 'Lançamentos por mensagem: “vendi 3 bolos a R$ 15”', soon: true },
      { icon: 'camera', text: 'Leitura de notas e cupons fiscais pela câmera', soon: true },
      { icon: 'insights', text: 'Previsão de caixa e de quando repor cada produto', soon: true },
      { icon: 'calendar', text: 'Lembrete do DAS e alerta antes de estourar o limite', soon: true },
    ],
  },
];
