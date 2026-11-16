# ZeroFuro

Sistema de **gestão financeira e controle de estoque** para MEI (microempreendedor individual). Substitui o caderno e a planilha que muitos pequenos negócios usam.

É genérico de propósito: serve para qualquer tipo de MEI, seja loja, salão, oficina, confeitaria ou prestador de serviço. O dono do negócio cria uma conta, registra receitas e despesas com valor, data e categoria, acompanha o saldo do mês e, na próxima etapa, controla os produtos em estoque.

- **Plataformas:** web (foco da disciplina), iPhone e Android a partir do mesmo código.
- **Disciplina:** BCC 481 - Programação Web (UFOP, 2026.2).
- **Equipe:** projeto individual, desenvolvido por [@guzsouza](https://github.com/guzsouza).

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Interface | [Expo](https://expo.dev) SDK 57, React Native e React Native Web |
| Linguagem | TypeScript (modo `strict`) |
| Navegação | Expo Router (rotas baseadas em arquivos) |
| Backend | [Supabase](https://supabase.com): PostgreSQL, autenticação e API REST |
| Segurança | Row Level Security (RLS) no PostgreSQL |
| Qualidade | ESLint (`eslint-config-expo`) e checagem de tipos com `tsc` |

## Escopo do MVP

As telas foram priorizadas pelo que o MEI precisa para largar a planilha. Sem login, os dados de um negócio não ficam separados dos outros. Sem lançar transações, não há o que resumir. O estoque vem depois porque nem todo MEI vende produtos, mas todo MEI tem receitas e despesas.

| Prioridade | Tela | Requisito atendido | Status |
|---|---|---|---|
| 1 | Login e cadastro | Cada negócio acessa só os próprios dados | ✅ Feito |
| 2 | Início (resumo do mês) | Ver saldo, receitas, despesas e gastos por categoria | ✅ Feito |
| 3 | Nova / editar transação | Registrar, corrigir e excluir lançamentos | ✅ Feito |
| 4 | Lista de transações | Consultar lançamentos por mês e categoria | ✅ Feito |
| 5 | Perfil | Ver dados da conta e sair | ✅ Feito |
| 6 | Lista de produtos (estoque) | Ver quantidade de cada produto e o que está acabando | ⏳ Sprint 3 |
| 7 | Cadastro de produto | Criar, editar e excluir produtos | ⏳ Sprint 3 |
| 8 | Entrada e saída de estoque | Registrar compras e vendas, gerando a transação | ⏳ Sprint 3 |
| 9 | Gerenciar categorias | Criar categorias próprias do negócio | ⏳ Sprint 4 |
| 10 | Relatórios com gráficos | Comparar meses e categorias | ⏳ Sprint 4 |
| 11 | Editar perfil e recuperar senha | Manter a conta | ⏳ Sprint 4 |

As categorias padrão já vêm pensadas para MEI. Em receitas: venda de produtos e prestação de serviços. Em despesas: compra de mercadorias, insumos, aluguel, impostos (DAS), taxas da maquininha, entre outras.

### Fluxo de navegação

```
Sem sessão                         Com sessão
───────────                        ──────────────────────────────────────
/sign-in  ⇄  /sign-up   ──login──▶  Abas: Início · Transações · Perfil
                                         │             │
                                         ▼             ▼
                                   /transaction/new   /transaction/[id]
                                   (nova transação)   (editar / excluir)
```

## Arquitetura

O código segue uma separação em camadas inspirada no padrão **MVC**:

| Papel | Onde fica | Responsabilidade |
|---|---|---|
| **Model** | `src/services/`, `src/types/`, `supabase/migrations/` | Acesso ao banco, tipos das tabelas e regras como o cálculo do resumo do mês |
| **Controller** | `src/context/auth.tsx`, `src/hooks/` | Estado da sessão, carregamento de dados e ligação entre telas e serviços |
| **View** | `src/app/` (telas) e `src/components/` | Interface. As telas não acessam o Supabase diretamente |

```
src/
├── app/                      # Rotas (Expo Router): cada arquivo é uma tela
│   ├── _layout.tsx           # Provedor de sessão e rotas protegidas
│   ├── sign-in.tsx           # Login
│   ├── sign-up.tsx           # Cadastro
│   └── (app)/                # Só existe com usuário logado
│       ├── (tabs)/           # Início, Transações e Perfil
│       └── transaction/      # Formulário (new e [id])
├── components/               # Componentes reutilizáveis (botão, campo, chip...)
├── context/                  # Contexto de autenticação
├── hooks/                    # Hooks de dados e tema
├── services/                 # Consultas ao Supabase
├── types/                    # Tipos do banco de dados
└── utils/                    # Formatação de moeda e datas, confirmações
supabase/migrations/          # Esquema do banco, políticas RLS e dados iniciais
```

### Serviços (backend)

O app não tem um servidor próprio. Ele consome os serviços do Supabase, que formam o backend:

| Serviço | Uso no ZeroFuro |
|---|---|
| **Auth** | Cadastro, login e sessão (token JWT). O token vai em cada requisição e identifica o usuário no banco |
| **API REST** (PostgREST) | Gerada automaticamente a partir das tabelas. O app chama essa API pelo cliente `@supabase/supabase-js`, dentro de `src/services/` |
| **PostgreSQL** | Guarda os dados e aplica as regras de acesso (RLS) e os gatilhos |

Regras que precisam ficar no servidor, como atualizar a quantidade em estoque a cada movimentação e impedir estoque negativo, vão ser implementadas no banco (gatilhos e funções). Assim, nenhum cliente consegue burlar essas regras. Se surgir algo que o banco não resolve, como enviar e-mail ou integrar com outro sistema, a opção é usar Edge Functions do Supabase.

### Banco de dados e segurança

- **Tabelas:** `profiles` (dados do usuário), `categories` (padrão ou do usuário) e `transactions` (lançamentos). Na Sprint 3 entram `products` e `stock_movements`.
- **RLS:** todas as tabelas têm Row Level Security. Cada usuário só lê e altera as próprias transações. As categorias padrão (`user_id` nulo) podem ser lidas por todos, mas não alteradas.
- **Perfil automático:** um gatilho cria o registro em `profiles` quando a conta é criada.
- **Chaves:** o app usa só a chave pública (publishable/anon). Quem garante a segurança são as políticas do banco, não o código do cliente.

## Andamento

O planejamento está nas [issues](https://github.com/guzsouza/ZeroFuro/issues) e nos [milestones](https://github.com/guzsouza/ZeroFuro/milestones), um por sprint, com datas alinhadas ao cronograma da disciplina.

| Sprint | Período | Entregas |
|---|---|---|
| 1 - Fundação | até 07/10 | Projeto Expo, cliente Supabase, tabelas e RLS |
| 2 - MVP | 08/10 a 16/11 | Autenticação, transações, resumo do mês, filtros, categorias padrão, limpeza do template, lint |
| 3 - Estoque | 17/11 a 02/12 | Produtos, entradas e saídas de estoque, alerta de estoque baixo, tipos gerados, revisão de segurança, testes |
| 4 - Entrega final | 03/12 a 14/12 | Categorias personalizadas, relatórios, edição de perfil, recuperação de senha, publicação da versão web, apresentação |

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

3. Rode as migrations de `supabase/migrations/`, em ordem, no SQL Editor do Supabase.

4. Inicie o app:

   ```bash
   npm run web       # navegador
   npm run ios       # simulador iOS
   npm run android   # emulador Android
   ```

### Verificações

```bash
npx expo lint      # lint
npx tsc --noEmit   # checagem de tipos
```

## Licença

[MIT](LICENSE)
