# Arquitetura do Washô

## Camadas (Feature-Based + Clean Architecture)

```
src/
  app/                 shell: rotas, guards, layouts, sidebar, app.css (só layout)
  shared/
    api/               supabaseClient, erros, queryClient, database.types
    design-system/     tokens.json (fonte) → tokens.css (gerado), bundle.css, bundle.js, washo.ts
    ui/                wrappers React finos sobre as classes ws-* do Design System
    contexts/          Sessao (usuário + lava-jato), Tema, Toast
    hooks/ utils/      puros e reutilizáveis
  features/<feature>/
    domain/            tipos, schemas zod, regras puras (sem React/Supabase) + testes
    services/          repositório: interface + implementação Supabase (único que toca o banco)
    hooks/             casos de uso com TanStack Query, consumindo o repositório
    components/        UI da feature
    pages/             página da rota (export default, carregada com lazy)
```

Regras (o ESLint impõe parte delas):
- `domain` não importa React, Supabase, hooks nem UI.
- `services` não importam UI. `shared` não importa `features` nem `app`.
- Uma responsabilidade por arquivo (SRP): repositório só acessa dados, hook só orquestra cache, componente só exibe.
- Toda consulta filtra por `lava_jato_id` (além da RLS). Use `useLavaJatoId()` nos hooks.
- Campos vazios do formulário viram `null` no banco (função `xParaBanco` no domain).

## Design System

Fonte: artefato "Washô — Design System" (cópia em `docs/design-system/`).
- Estilo vem só das classes `ws-*` e dos tokens (`var(--…)`). Nada de cor, raio ou espaço literal.
- `npm run tokens` regenera `tokens.css` a partir de `tokens.json`.
- Componentes React em `src/shared/ui`: Botao, CampoTexto/CampoSelecao/CampoAreaTexto, CampoPlaca, Placa, StatusBadge,
  Gaveta (Drawer), DialogoConfirmacao (ConfirmDialog), Tabela (DataTable), EstadoVazio, FoamLoader, EsqueletoDeLista,
  Segmentado (SegmentedControl/abas), Logo, AlternadorTema, CabecalhoPagina, Icone.
- Voz: pt-BR direto; uma ação primária por tela; status sempre com os 5 nomes; placas em mono maiúsculo;
  dinheiro `R$ 1.280,00` com `tabular-nums`; datas `15 dez`, horas `09:40`.

## Banco

`supabase/migrations/`: RLS por tenant em todas as tabelas (`lava_jato_id = meu_lava_jato_id()`),
chaves estrangeiras compostas com `lava_jato_id` (impede misturar dados de lava-jatos diferentes)
e a RPC pública `acompanhar_lavagem(token)` para o link do cliente.
