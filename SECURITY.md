# Política de Segurança

A segurança e a privacidade do **Washô** são críticas. A plataforma guarda dados de clientes
(nome, telefone, e-mail), veículos, agenda e faturamento de vários lava-jatos no mesmo banco.

Este repositório é **público para leitura**, mas o software é **proprietário** (ver [`LICENSE`](LICENSE)).
Não divulgue vulnerabilidades, dados pessoais nem detalhes internos em público: reporte em privado
conforme abaixo.

## Versões suportadas

| Versão | Suportada          |
| ------ | ------------------ |
| 0.1.x  | :white_check_mark: |
| < 0.1  | :x:                |

Só a versão mais recente na `main` recebe correções de segurança.

## Como reportar uma vulnerabilidade

**Não abra issue pública para vulnerabilidade.**

1. Use o **Private Vulnerability Reporting** do GitHub em
   [`security/advisories/new`](https://github.com/felipevenas/webapp-washo/security/advisories/new).
2. Se o reporte privado não estiver disponível, fale direto com o mantenedor pelo perfil
   [@felipevenas](https://github.com/felipevenas), sem abrir issue.
3. Inclua:
   - descrição do problema;
   - rota, componente, migração ou configuração afetada;
   - passos para reproduzir;
   - impacto possível;
   - prova de conceito, logs ou capturas (com dados pessoais ocultos);
   - seu contato.

Você recebe confirmação em até **48 horas úteis**. Confirmamos o impacto, combinamos um prazo de
correção e mantemos você informado até a publicação.

## Regra de ouro dos segredos

- O **token pessoal do Supabase** (`SUPABASE_ACCESS_TOKEN`, usado pela CLI) e a chave
  **`service_role`** **nunca** entram no repositório, em issues, em PRs, em capturas, em logs **nem
  nas variáveis da Vercel**. O Washô não usa a `service_role` em lugar nenhum.
- O front recebe só `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. A chave anon é pública por
  natureza (vai no bundle); quem protege os dados é a RLS. Mesmo assim, ela não é escrita na
  documentação.
- Tudo que começa com `VITE_` é embutido no JavaScript do navegador: nunca coloque segredo ali.
- Arquivos `.env*` (exceto `.env.example`) estão no `.gitignore`. Se um segredo vazar, **rotacione
  primeiro** no painel do Supabase e só depois limpe o histórico.

## Modelo de ameaças resumido

| Ativo / fronteira               | Controle                                                                                                                                                                                                                                                                                                                                                                                                   | Onde está                                                |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| **Isolamento entre lava-jatos** | RLS em todas as tabelas de negócio por `lava_jato_id = meu_lava_jato_id()`; chaves estrangeiras compostas com `lava_jato_id` impedem misturar linhas de tenants diferentes; o front ainda filtra por `lava_jato_id` (defesa em profundidade).                                                                                                                                                              | `supabase/migrations/20261216000001_esquema_inicial.sql` |
| **Papéis dono × funcionário**   | `meu_papel()` decide as políticas: funcionário lê o lava-jato e cria/edita clientes, veículos e agendamentos; não exclui nada nem escreve em serviços, produtos, equipe ou lava-jato. Grants por coluna em `funcionarios` (o vínculo `usuario_id` só muda via RPC). Desativar o funcionário corta o acesso na próxima requisição. A UI esconde telas (`RotaDoDono`), mas a autorização real está no banco. | `20261218000001_contas_da_equipe.sql`                    |
| **RPCs `security definer`**     | `meu_lava_jato_id`, `meu_papel`, `criar_lava_jato`, `acompanhar_lavagem`, `gerar_convite_funcionario`, `ver_convite`, `aceitar_convite`, `remover_acesso_funcionario`, `confirmar_checkin`, `registrar_movimento_estoque`, `agendar_rapido`, `portal_lava_jato`, `portal_horarios_disponiveis`, `portal_agendar`, `aceitar_solicitacao_externa`, `recusar_solicitacao_externa`. Todas com `set search_path = ''`, checagem de `auth.uid()`/papel/tenant quando aplicável e `grant execute` só para o papel necessário (`revoke` de `public`/`anon` por padrão). | migrações |
| **Papel `anon`**                | `revoke all` em tabelas, sequências e funções; privilégios padrão também revogados. `anon` só executa `acompanhar_lavagem`, `ver_convite`, `portal_lava_jato`, `portal_horarios_disponiveis` e `portal_agendar`. | `20261216000001`, `20261217000002`, `20261219000007` |
| **Token de acompanhamento**     | 256 bits aleatórios por agendamento; a RPC devolve só status, horários, placa, modelo, serviço, nome e slug do lava-jato, **nunca** dado pessoal do cliente; expira 30 min após Pronto (na hora, se cancelado). | `acompanhar_lavagem`, `features/acompanhamento` |
| **Portal público e externos**   | `/agendar/:slug` usa apenas RPCs mínimas: serviços ativos, horários livres e criação de **solicitação pendente** (sem criar cliente/agendamento nem devolver dados de clientes existentes). Capacidade por boxes ativos considera agendamentos confirmados + solicitações pendentes, com lock por dia do lava-jato (`pg_advisory_xact_lock`). `solicitacoes_agendamento` tem RLS de leitura só para a equipe do tenant e nenhuma escrita direta; `aceitar_solicitacao_externa`/`recusar_solicitacao_externa` exigem dono/funcionário do tenant, revalidam capacidade sob lock e o aceite cria o agendamento real com token de acompanhamento. Confirmação ao cliente é um link `wa.me` manual com a mensagem pronta (sem API de WhatsApp). | `20261219000007`, `20261220000002`, `features/portal`, `features/agendamentos` |
| **Fotos de check-in**           | Bucket `checkin-fotos` privado (sem URL pública); policies em `storage.objects` por `lava_jato_id` (primeira pasta do caminho); checklist/fotos/status gravados atomicamente pela RPC `confirmar_checkin`; escrita direta nas tabelas de check-in não é concedida a `authenticated`. | `20261219000003`, `features/checkin` |
| **Financeiro e estoque**        | Tabelas financeiras e de movimentos com RLS apenas para `dono`; funcionário não lê nem escreve. `produtos.estoque_atual` só muda pela RPC `registrar_movimento_estoque` (dono + tenant); receita automática idempotente por `agendamento_id`. | `20261219000004`, `20261219000005` |
| **Token de convite**            | 32 bytes aleatórios (base64url); só o **hash SHA-256** fica no banco; uso único; 72 h; gerar um novo invalida o anterior; `ver_convite` responde igual para inválido, expirado ou usado (sem oráculo).                                                                                                                                                                                                     | `convites_funcionario`, `features/convites`              |
| **Autenticação**                | Supabase Auth com fluxo PKCE; `?redirect=` pós-login validado por `destinoSeguro` (só caminhos internos). Recuperação de senha por e-mail (`resetPasswordForEmail`) com resposta genérica (não revela se o e-mail existe) e redefinição em `/redefinir-senha` exigindo sessão de recuperação válida. No ambiente de teste a confirmação de e-mail está **desligada**; no definitivo deve ser ligada com SMTP próprio e a URL `/redefinir-senha` na allowlist de redirect. | `features/autenticacao`                                  |
| **Agendamento rápido**          | RPC `agendar_rapido` só para `authenticated` com papel `dono` ou `funcionario` do próprio lava-jato; valida serviço/funcionário ativos do tenant, placa e telefone; copia preço/duração do serviço (não confia em valores do cliente) e nunca é executável por `anon`. | `20261220000001`, `features/visao-geral`                 |
| **Navegador**                   | Headers da Vercel: CSP restrita (`script-src 'self'`, `connect-src` só Supabase, `frame-ancestors 'none'`, `object-src 'none'`), HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`. Em `/acompanhar/*`: `Referrer-Policy: no-referrer` e `X-Robots-Tag: noindex` para o token não vazar.                                                                    | `vercel.json`                                            |
| **Dependências**                | Dependabot semanal; CI roda `npm audit --omit=dev --audit-level=high`.                                                                                                                                                                                                                                                                                                                                     | `.github/`                                               |

### Riscos conhecidos

- A revisão de segurança das contas da equipe e das novas superfícies públicas (portal de
  agendamento, Storage de fotos e financeiro/estoque) está em andamento; os achados serão registrados
  em [`docs/HANDOFF.md`](docs/HANDOFF.md#revisão-de-segurança).
- Não há rate limit próprio nas RPCs públicas além dos limites do Supabase; a entropia dos tokens é
  a defesa contra enumeração. O portal público de agendamento precisa de rate limit/captcha antes de
  produção com volume.
- `style-src 'unsafe-inline'` segue necessário para estilos dinâmicos do Design System (variáveis
  CSS de nível/posição); o front não usa mais MUI/Emotion.

## Escopo

Vulnerabilidades de alta prioridade:

- **Falha de isolamento:** qualquer caminho que deixe o lava-jato A ler ou alterar dados do B.
- **Escalada de papel:** funcionário excluindo, editando catálogo/equipe ou se vinculando a outro
  lava-jato; funcionário desativado com acesso.
- **Exposição de segredo:** token pessoal, `service_role` ou senha no repositório, bundle, logs ou
  Vercel.
- **Abuso dos links públicos:** enumeração de token, link funcionando depois de expirar/cancelar,
  convite reutilizado, link de acompanhamento devolvendo dado pessoal.
- **Falha de RLS ou grant:** `anon` lendo tabela; `authenticated` lendo `token_hash` de convite.
- **Injeção:** SQL, filtro do PostgREST, cabeçalho ou HTML.
- **Transporte e headers:** CSP fraca, clickjacking, cache indevido de resposta sensível.
- **Dependência vulnerável** com impacto alcançável.

## Fora do escopo

- Vulnerabilidades de serviços de terceiros não exploráveis pelo Washô.
- Engenharia social da equipe do lava-jato.
- Ataques com acesso físico.
- Negação de serviço por volume irreal.
- Achados que exigem conta de dono já comprometida, salvo se permitirem escalar ou persistir.
- Relatos sem impacto reproduzível.

## Porto seguro

Apoiamos pesquisa de boa-fé que respeita a privacidade, não degrada o serviço, não usa varredura
automatizada que gere carga, reporta em privado e dá tempo razoável para a correção. Não tomaremos
medida legal contra pesquisa feita nessas condições.

## Processo de correção

1. Confirmar o recebimento em até 48 horas úteis.
2. Reproduzir e classificar o impacto.
3. Conter o problema se a produção estiver afetada (rotacionar chave, desligar RPC).
4. Preparar a correção com teste de regressão (Vitest no `domain` ou teste SQL em
   `supabase/tests/`).
5. Publicar a correção e registrar em [`CHANGELOG.md`](CHANGELOG.md) na seção `Segurança`.
6. Avisar os lava-jatos afetados se houver risco a dados pessoais (ver [`PRIVACY.md`](PRIVACY.md)).
7. Dar crédito a quem reportou, se desejar e for seguro.

## Contato

Mantenedor: [@felipevenas](https://github.com/felipevenas).
