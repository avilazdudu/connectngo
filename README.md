# ConnectNGO

Protótipo do Projeto Integrador (PI 1): uma plataforma de **créditos de impacto em circuito fechado**.

1. **Doador** adquire créditos (simulado) e doa a ONGs.
2. **ONG** usa os créditos recebidos para resgatar insumos no marketplace de empresas parceiras.
3. **Empresa parceira** acumula os créditos dos resgates e os converte em reais (liquidação simulada).

Todas as movimentações aparecem no extrato (`transacoes`): `compra`, `doacao`, `resgate`, `conversao`.

## Stack

- React 19 + Vite, React Router 7, Tailwind CSS v4
- Supabase (Postgres) acessado direto do navegador, sem backend próprio

## Como rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build && npm run preview
```

## Estrutura

```
src/
  pages/        telas (uma por rota)
  components/   componentes de UI reutilizáveis
  routes/       AppRoutes + ProtectedRoute (guarda por perfil)
  context/      AuthContext (sessão do protótipo)
  services/     acesso ao Supabase; creditosService concentra toda movimentação de créditos
  constants/    listas de domínio únicas (categorias, regiões)
  utils/        validação de CNPJ
  config/       fiscal.js (valor do crédito, flag de simulação)
  data/         badges.js (regras de gamificação, estático por design)
*.sql           migrações para rodar no SQL Editor do Supabase
```

## Rotas e perfis

| Rota | Acesso |
|---|---|
| `/`, `/sobre`, `/sobre-nos`, `/login`, `/cadastro`, `/feed`, `/perfil/:id` | público |
| `/doador/*` | só doador |
| `/ong/*` | só ONG |
| `/empresa/*` | só empresa |

Visitante é levado ao login; perfil errado volta para o próprio painel.

## Migrações

| Arquivo | Status | O que faz |
|---|---|---|
| `MIGRACAO_POSTS.sql` | aplicada | mural (posts, curtidas, comentários) |
| `MIGRACAO_CONTA.sql` | aplicada | exclusão de conta transacional |
| `MIGRACAO_CREDITOS.sql` | **pendente** | doação, compra, resgate e conversão em funções transacionais; `ongs.verificada`; `produtos.insumo_essencial` |

Sem `MIGRACAO_CREDITOS.sql`, o app usa um fallback no cliente que funciona mas **não é atômico**.

## O que é simulado neste protótipo

- **Pagamento**: a compra de créditos não cobra nada (`AMBIENTE_SIMULACAO = true` em `src/config/fiscal.js`).
- **Conversão da empresa**: gera lançamento e zera o saldo, mas não transfere dinheiro.
- **Comprovante de doação**: sem validade fiscal.
- **Verificação de ONG**: o CNPJ é validado (dígitos verificadores), mas a curadoria é manual (`ongs.verificada`).

## Limitações de segurança conhecidas

- **Login sem senha**: a sessão é o registro do usuário salvo em `localStorage`. As guardas de rota protegem a navegação, não os dados.
- **Sem RLS**: com a chave pública, qualquer cliente lê e escreve nas tabelas.
- Correção planejada: Supabase Auth + RLS, com as funções de crédito usando `auth.uid()` em vez de ids recebidos.
