# ZeroFuro

Sistema de **gestão financeira e controle de estoque** para MEI (microempreendedor individual). Substitui o caderno e a planilha que muitos pequenos negócios usam.

É genérico de propósito: serve para qualquer tipo de MEI, seja loja, salão, oficina, confeitaria ou prestador de serviço. O dono do negócio cria uma conta, registra receitas e despesas, controla os produtos em estoque (entradas, saídas e alerta de reposição), acompanha relatórios mensais e vê quanto já faturou no ano em relação ao limite do MEI.

- **Plataformas:** web (foco da disciplina), iPhone e Android a partir do mesmo código.
- **Disciplina:** BCC 481 - Programação Web (UFOP, 2026.2).
- **Equipe:** projeto individual, desenvolvido por [@guzsouza](https://github.com/guzsouza).

## Funcionalidades

| Área | O que o MEI consegue fazer |
|---|---|
| **Financeiro** | Registrar, editar e excluir receitas e despesas. Ver o saldo do mês, filtrar por mês e categoria. |
| **Categorias** | Usar as categorias padrão pensadas para MEI (venda de produtos, compra de mercadorias, DAS, aluguel...) e criar as próprias. |
| **Estoque** | Cadastrar produtos com código, unidade, preço de custo e de venda, estoque mínimo e margem de lucro. Buscar por nome ou código. |
| **Entradas e saídas** | Registrar compras, vendas e perdas. Opcionalmente, a movimentação já lança a despesa ou a receita no financeiro. Histórico por produto. |
| **Alerta de estoque** | A tela inicial avisa os produtos sem estoque ou abaixo do mínimo, do mais urgente para o menos urgente. |
| **Relatórios** | Receitas x despesas dos últimos 6 meses, gastos e receitas por categoria, valor do estoque e **faturamento do ano x limite do MEI** (R$ 81.000 em 2026). |
| **Temas** | Tema padrão roxo (gradiente, cartões translúcidos, controles em pílula), tema claro e tema escuro, escolhidos em Ajustes. |
| **Planos (escopo do SaaS)** | Tela com os planos futuros: Grátis, Básico (R$ 19,90/mês) e Inteligente com IA (R$ 39,90/mês), com desconto no anual. Ainda não há cobrança: é a proposta de como o ZeroFuro vai funcionar como SaaS. |

### Telas

| Tela | Requisito atendido |
|---|---|
| Login e cadastro | Cada negócio acessa só os próprios dados |
| Início | Saldo do mês, alerta de estoque baixo, gastos por categoria e últimas transações |
| Transações | Consultar lançamentos por mês e categoria, com totais |
| Nova / editar transação | Registrar, corrigir e excluir lançamentos |
| Estoque | Lista de produtos com busca, filtro "precisam de reposição" e valor do estoque |
| Produto | Quantidade atual, preços, margem, botões de entrada/saída e histórico |
| Cadastro de produto | Criar, editar e excluir produtos |
| Entrada / saída de estoque | Movimentar o estoque e lançar no financeiro |
| Relatórios | Gráficos mensais, categorias, faturamento MEI e estoque |
| Ajustes | Plano atual, tema, categorias e conta |
| Planos | Comparar os planos do futuro SaaS, no mensal ou no anual |
| Categorias | Ver as padrão e criar, renomear e excluir as próprias |

### Fluxo de navegação

```
Sem sessão                    Com sessão
───────────                   ─────────────────────────────────────────────────────────
/sign-in ⇄ /sign-up ──login──▶ Abas: Início · Transações · Estoque · Relatórios · Ajustes
                                  │          │            │                    │
                                  ▼          ▼            ▼                    ▼
                           /transaction/new  /transaction/[id]  /product/new   /categories
                                                          /product/[id] ──▶ /product/[id]/movement
                                                                         ──▶ /product/[id]/edit
                                                                            Ajustes ──▶ /plans
```

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Interface | [Expo](https://expo.dev) SDK 57, React Native e React Native Web |
| Linguagem | TypeScript (modo `strict`) |
| Navegação | Expo Router (rotas baseadas em arquivos) |
| Visual | `expo-linear-gradient` (gradientes) e `expo-symbols` (SF Symbols no iOS, Material Symbols no Android e na web). Gráficos desenhados com `View`, sem biblioteca extra |
| Backend | [Supabase](https://supabase.com): PostgreSQL, autenticação e API REST |
| Segurança | Row Level Security (RLS), privilégios por coluna e gatilhos no PostgreSQL |
| Qualidade | ESLint (`eslint-config-expo`), checagem de tipos com `tsc` e testes unitários com Jest (`jest-expo`) |

## Arquitetura

O código segue uma separação em camadas inspirada no padrão **MVC**:

| Papel | Onde fica | Responsabilidade |
|---|---|---|
| **Model** | `src/services/`, `src/types/`, `supabase/migrations/` | Acesso ao banco, tipos das tabelas, regras no banco (RLS, gatilhos, funções) |
| **Regras puras** | `src/utils/` | Cálculos e validações sem acesso ao banco (resumos, relatórios, estoque, formulários). São as partes cobertas por testes |
| **Controller** | `src/context/`, `src/hooks/` | Sessão, tema escolhido, carregamento de dados ao abrir cada tela |
| **View** | `src/app/` (telas) e `src/components/` | Interface. As telas não acessam o Supabase diretamente |

```
src/
├── app/                      # Rotas (Expo Router): cada arquivo é uma tela
│   ├── _layout.tsx           # Tema, sessão e rotas protegidas
│   ├── sign-in.tsx / sign-up.tsx
│   └── (app)/                # Só existe com usuário logado
│       ├── (tabs)/           # Início, Transações, Estoque, Relatórios e Ajustes
│       ├── transaction/      # Formulário de transação (new e [id])
│       ├── product/          # Novo produto, detalhe, edição e movimentação
│       └── categories/       # Lista, nova e edição de categoria
├── components/               # Componentes reutilizáveis (cartão, botão, gráficos...)
├── constants/theme.ts        # Cores dos três temas, espaçamentos e cantos
├── context/                  # Contexto de autenticação
├── hooks/                    # Tema atual e carregamento de dados por tela
├── lib/                      # Onde a sessão e o tema ficam salvos no aparelho
├── services/                 # Consultas ao Supabase
├── types/                    # Tipos do banco de dados
└── utils/                    # Formatação, validação, estoque, relatórios (+ __tests__)
supabase/migrations/          # Esquema do banco, políticas RLS, gatilhos e dados iniciais
```

### Serviços (backend)

O app não tem um servidor próprio. Ele consome os serviços do Supabase, que formam o backend:

| Serviço | Uso no ZeroFuro |
|---|---|
| **Auth** | Cadastro, login e sessão (token JWT). O token vai em cada requisição e identifica o usuário no banco |
| **API REST** (PostgREST) | Gerada automaticamente a partir das tabelas. O app chama essa API pelo cliente `@supabase/supabase-js`, dentro de `src/services/` |
| **Funções (RPC)** | `register_stock_movement` e `delete_stock_movement`: salvam a movimentação, o estoque e a transação juntos, numa única transação do banco |
| **PostgreSQL** | Guarda os dados e aplica as regras de acesso (RLS) e os gatilhos |

### Banco de dados e segurança

- **Tabelas:** `profiles`, `categories` (padrão ou do usuário), `transactions`, `products` e `stock_movements`.
- **RLS:** todas as tabelas têm Row Level Security. Cada usuário só lê e altera os próprios dados. Uma transação só aceita categorias que o usuário pode ver e do mesmo tipo.
- **Estoque à prova de erro:** o app nunca escreve `products.quantity`. Gatilhos aplicam cada entrada e saída, bloqueiam estoque negativo e registram o "estoque inicial", então o histórico sempre bate com a quantidade. A coluna é somente leitura para o usuário (privilégio por coluna), e movimentações não podem ser alteradas, só excluídas (o estoque volta ao que era).
- **Operações atômicas:** registrar uma venda com lançamento no financeiro grava a movimentação e a receita juntas. Se faltar estoque, nada é salvo.
- **Categorias:** as padrão (`user_id` nulo) são somente leitura. As próprias têm nome único por tipo, e o tipo não muda depois de criado.
- **Perfil automático:** um gatilho cria o registro em `profiles` quando a conta é criada (com `search_path` fixo, por ser `security definer`).
- **Chaves:** o app usa só a chave pública (publishable/anon). Quem garante a segurança são as políticas do banco, não o código do cliente.

## Andamento

O planejamento está nas [issues](https://github.com/guzsouza/ZeroFuro/issues) e nos [milestones](https://github.com/guzsouza/ZeroFuro/milestones), um por sprint, com datas alinhadas ao cronograma da disciplina.

| Sprint | Período | Entregas |
|---|---|---|
| 1 - Fundação | até 07/10 | Projeto Expo, cliente Supabase, tabelas e RLS |
| 2 - MVP | 08/10 a 16/11 | Autenticação, transações, resumo do mês, filtros, categorias padrão, limpeza do template, lint |
| 3 - Estoque | 17/11 a 02/12 | Produtos, entradas e saídas de estoque, alerta de estoque baixo, revisão de segurança, testes |
| 4 - Entrega final | 03/12 a 14/12 | Categorias personalizadas, relatórios, temas, publicação da versão web, apresentação |

### Divisão de tarefas

O projeto é individual, então todas as issues estão atribuídas ao mesmo desenvolvedor. Cada issue representa uma tarefa pequena, entra em uma sprint (milestone) e é fechada pelo commit que a conclui (`Closes #N`).

## Como rodar

### Pré-requisitos

- Node.js 20 ou superior
- Um projeto no [Supabase](https://supabase.com)

### Passos

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie o arquivo `.env.local` na raiz com os dados do projeto Supabase (Project Settings → API):

   ```bash
   EXPO_PUBLIC_SUPABASE_URL=https://<seu-projeto>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<chave publishable ou anon>
   ```

3. Rode as migrations de `supabase/migrations/`, **em ordem** (pelo nome do arquivo), no SQL Editor do Supabase. As migrations novas podem ser rodadas mais de uma vez sem problema.

4. Inicie o app:

   ```bash
   npm run web       # navegador
   npm run ios       # simulador iOS
   npm run android   # emulador Android
   ```

### Verificações

```bash
npm test           # testes unitários (Jest)
npx expo lint      # lint
npx tsc --noEmit   # checagem de tipos
```

## Licença

[MIT](LICENSE)
