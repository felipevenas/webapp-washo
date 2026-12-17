# Governança

Este documento define como o **Washô** é propriedade, alterado, revisado, publicado e auditado.

## 1. Status do repositório

| Item              | Valor                                                                                        |
| ----------------- | -------------------------------------------------------------------------------------------- |
| Repositório       | `felipevenas/webapp-washo`                                                                   |
| Visibilidade      | **Público para leitura** (software proprietário, ver [`LICENSE`](LICENSE))                   |
| Licença           | Proprietária e confidencial ([`LICENSE`](LICENSE))                                           |
| Dono              | Felipe Venas                                                                                 |
| Mantenedor        | [@felipevenas](https://github.com/felipevenas)                                               |
| Branch padrão     | `main`                                                                                       |
| Produto           | SaaS de gestão para lava-jatos (MVP `0.1.0`)                                                 |
| Ambiente de teste | Vercel `webapp-washo.vercel.app` + Supabase `washo-test` (temporário; ver `docs/HANDOFF.md`) |

O código é visível publicamente para leitura e gestão do projeto, mas **não é open source**. Uso,
cópia, modificação e distribuição seguem a licença proprietária. Contribuições de código são aceitas
somente de pessoas autorizadas com acesso de escrita; pull requests externos não são aceitos. Issues
públicas são permitidas para bugs e dúvidas, desde que não contenham dados pessoais, segredos ou
detalhes de vulnerabilidade.

### 1.1 Configuração do repositório no GitHub

| Configuração                         | Valor                                                                                                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visibilidade                         | Public                                                                                                                                                        |
| Issues                               | Habilitadas (templates oficiais; issues em branco desabilitadas)                                                                                              |
| Projects                             | Desabilitado                                                                                                                                                  |
| Wiki                                 | Desabilitado                                                                                                                                                  |
| Branch padrão                        | `main`                                                                                                                                                        |
| Estratégias de merge                 | Merge, squash e rebase habilitados; deletar branch após merge                                                                                                 |
| Auto-merge                           | Habilitado (necessário para o workflow do Dependabot)                                                                                                         |
| Dependabot alerts e security updates | Habilitados                                                                                                                                                   |
| Secret scanning e push protection    | Habilitados quando disponíveis                                                                                                                                |
| Private vulnerability reporting      | Habilitado                                                                                                                                                    |
| Branch protection em `main`          | PR obrigatório, checks `Qualidade (Node 22.x)`, `Qualidade (Node 24.x)` e `Banco (migrações + testes SQL)`, resolução de conversas, administradores incluídos |
| Revisões obrigatórias                | 0 aprovações enquanto houver um único mantenedor; subir para 1 aprovação + CODEOWNERS quando entrar o segundo mantenedor                                      |
| Force push / exclusão em `main`      | Proibidos                                                                                                                                                     |

> O estado real das configurações deve ser conferido em **Settings** e **Rules** do repositório. A
> semana a semana, o workflow `labels.yml` sincroniza as labels e o Dependabot propõe atualizações.

## 2. Direitos de decisão

| Decisão                                         | Responsável                                | Consultado                      | Informado           |
| ----------------------------------------------- | ------------------------------------------ | ------------------------------- | ------------------- |
| Escopo e prioridades do produto                 | Product owner                              | Mantenedor, lava-jatos piloto   | Usuários            |
| Arquitetura e padrões técnicos                  | Mantenedor                                 | Product owner, dev autorizado   | Usuários            |
| Controles de segurança                          | Mantenedor                                 | Product owner                   | Usuários            |
| LGPD, retenção e privacidade                    | Product owner / responsável de privacidade | Assessoria jurídica, mantenedor | Usuários            |
| Acesso de equipe do lava-jato                   | Dono do lava-jato                          | Mantenedor                      | Equipe do lava-jato |
| Aprovação de release                            | Mantenedor                                 | Product owner                   | Usuários            |
| Acesso ao repositório e ao ambiente de produção | Product owner                              | Mantenedor                      | —                   |

Decisões que afetam segurança, privacidade ou obrigações legais exigem aprovação escrita do product
owner antes da implementação. As decisões de produto já tomadas estão registradas em
[`docs/HANDOFF.md`](docs/HANDOFF.md).

## 3. Gestão de mudanças

### 3.1 Fluxo

1. **Issue:** problema, comportamento esperado, área afetada e riscos.
2. **Triagem:** tipo, prioridade e escopo.
3. **Branch:** criada a partir de `main`, seguindo a nomenclatura.
4. **Implementação:** focada e consistente com a arquitetura.
5. **Testes:** adicionar/atualizar testes unitários, SQL ou de componente conforme o caso.
6. **Documentação:** atualizar docs afetados, `CHANGELOG.md` e decisões no `docs/HANDOFF.md`.
7. **Pull request:** preencher o template oficial com evidências e rollback.
8. **Revisão:** um mantenedor; dois para segurança, privacidade, permissões ou banco.
9. **Merge:** manter `main` sempre publicável.
10. **Release:** seguir o procedimento de versão e registrar o deploy.

### 3.2 Nomenclatura de branches

| Tipo           | Padrão                 | Exemplo                     |
| -------------- | ---------------------- | --------------------------- |
| Funcionalidade | `feat/<descricao>`     | `feat/convite-equipe`       |
| Correção       | `fix/<descricao>`      | `fix/link-expirado`         |
| Documentação   | `docs/<descricao>`     | `docs/governanca-e-handoff` |
| Refatoração    | `refactor/<descricao>` | `refactor/indicadores`      |
| Testes         | `test/<descricao>`     | `test/rls-agenda`           |
| Tarefa técnica | `chore/<descricao>`    | `chore/dependencias`        |
| Segurança      | `security/<descricao>` | `security/rpc-convite`      |
| Banco          | `db/<descricao>`       | `db/indices-agenda`         |
| CI/CD          | `ci/<descricao>`       | `ci/matriz-node`            |

### 3.3 Mensagens de commit

Conventional Commits em português:

```text
feat(agenda): adiciona filtro por status
fix(convites): evita convite reutilizado
docs: registra decisões de produto no handoff
refactor(visao-geral): isola cálculo dos indicadores
test: cobre expiração do link de acompanhamento
chore: atualiza dependências
security: revoga execução pública de RPC interna
ci: adiciona matriz de Node no workflow
```

### 3.4 Requisitos de revisão

Todo pull request exige:

- CI verde (`lint`, `typecheck`, `test`, `build` e testes SQL quando aplicável);
- template de PR completo, com evidências;
- evidências visuais para mudança de UI (claro/escuro, celular/desktop, dados redigidos);
- plano de rollback para migração, infraestrutura ou mudança arriscada;
- avaliação explícita de segurança/privacidade quando um gatilho for tocado.

Segunda revisão é obrigatória para: autenticação, convite, permissão/papel, RLS/grants, funções
`security definer`, dados pessoais, segredos/CI, headers de segurança ou migração destrutiva.

**Exceção do mantenedor solo:** enquanto houver um único mantenedor, a proteção da `main` exige PR e
CI verde, mas não aprovação. O mantenedor faz autorrevisão com o template e registra a avaliação de
segurança/privacidade. Quando o segundo desenvolvedor entrar, a meta é exigir 1 aprovação e revisão
via CODEOWNERS; registre a mudança em `docs/HANDOFF.md`.

## 4. Decisões de arquitetura e produto

- Decisões de produto (escopo, papéis, fluxo de status, link público, convite, ambiente etc.) ficam em
  [`docs/HANDOFF.md`](docs/HANDOFF.md).
- Decisões de arquitetura são registradas em issue/PR e refletidas em
  [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md). Quando o projeto criar ADRs, elas ficarão em
  `docs/adr/` com contexto, decisão, consequências e alternativas; uma ADR aceita não é reescrita,
  mas substituída por outra.
- Mudanças no modelo de autenticação, isolamento por `lava_jato_id`, armazenamento, integrações ou
  política de release exigem decisão registrada antes da implementação.

## 5. Versionamento e releases

- Segue **Versionamento Semântico**. Versões abaixo de `1.0.0` são pré-produção.
- Toda mudança relevante entra em [`CHANGELOG.md`](CHANGELOG.md) na seção `[Não lançado]`.
- No lançamento, a seção vira uma versão com data e uma tag `vX.Y.Z` no GitHub.
- Migrações são forward-only e aplicadas em ordem; migração já aplicada nunca é editada.
- Um release só termina depois do deploy, da migração no banco e do smoke test em produção.
- O ambiente de teste atual é temporário; a passagem para produção exige as pendências P0 do
  `docs/HANDOFF.md`.

## 6. Requisitos de documentação

| Mudança                           | Documentação obrigatória                                          |
| --------------------------------- | ----------------------------------------------------------------- |
| Comportamento visível ao usuário  | `README.md`, `CHANGELOG.md`                                       |
| Estrutura, camada ou rota         | `docs/ARQUITETURA.md`                                             |
| Banco, RLS, grant, RPC ou trigger | migração + `docs/ARQUITETURA.md`; `SECURITY.md` se mudar controle |
| Controle de segurança             | `SECURITY.md`                                                     |
| Dado pessoal, retenção ou LGPD    | `PRIVACY.md`                                                      |
| Design System ou componente       | `docs/design-system/`                                             |
| Decisão de produto ou pendência   | `docs/HANDOFF.md`                                                 |
| Processo, template ou governança  | `GOVERNANCE.md`, `CONTRIBUTING.md`, `AGENTS.md`                   |
| Release                           | `CHANGELOG.md` + tag/release no GitHub                            |

Documentação nova e atualizada é escrita em **português**. Código, comandos, identificadores e
pastas técnicas permanecem como estão; a interface continua em pt-BR.

## 7. Issues e taxonomia de labels

### 7.1 Tipos de issue

- **Bug:** comportamento difere do esperado.
- **Feature / Enhancement:** capacidade nova ou melhoria.
- **Documentation:** documentação, guia ou handoff.
- **Refactor:** mudança interna sem mudança de comportamento.
- **Security:** vulnerabilidade, endurecimento ou achado de auditoria.
- **Privacy:** LGPD, retenção, consentimento ou direito de titular.
- **Database:** schema, migração, RLS, grant ou RPC.
- **CI/CD:** workflow, build, release ou deploy.
- **Governance:** política, template ou operação do repositório.
- **Dependencies:** dependência ou ferramenta.
- **Design / Accessibility:** visual, responsividade, interação ou barreira de acessibilidade.
- **Multi-tenant:** isolamento entre lava-jatos ou papéis.
- **Breaking change:** mudança incompatível que exige migração.
- **Release:** acompanhamento de versão.

As labels oficiais são sincronizadas pelo workflow `.github/workflows/labels.yml` e incluem ainda
`priority: critical/high/medium/low`, `needs-info`, `good first issue`, `help wanted`, `question`,
`duplicate`, `invalid` e `wontfix`.

### 7.2 Triagem e prioridade

- Toda issue recebe tipo e prioridade.
- Segurança e privacidade são triadas primeiro.
- Issue sem informação suficiente recebe `needs-info`.
- Duplicata é fechada com referência à issue original.

| Label                | Significado                                                |
| -------------------- | ---------------------------------------------------------- |
| `priority: critical` | Segurança, perda de dado ou indisponibilidade total        |
| `priority: high`     | Fluxo principal bloqueado (agenda, status, login, convite) |
| `priority: medium`   | Importante, mas com contorno                               |
| `priority: low`      | Cosmético ou backlog                                       |

## 8. Governança de segurança e privacidade

A revisão de segurança/privacidade é obrigatória quando a mudança toca:

- autenticação, sessão, cadastro ou convite;
- autorização, RLS, grants, views, triggers, RPCs ou funções `security definer`;
- dados pessoais, mascaramento, retenção ou logs;
- segredos, CI, deploy, dependências ou headers/CSP;
- integrações de terceiros e links públicos.

A revisão segue [`SECURITY.md`](SECURITY.md), [`PRIVACY.md`](PRIVACY.md) e o estado registrado em
[`docs/HANDOFF.md`](docs/HANDOFF.md#revisão-de-segurança). Vulnerabilidades seguem o processo privado
de `SECURITY.md`; nunca abra issue pública com dados pessoais ou detalhes exploráveis.

## 9. Gestão de acesso

- Leitura do repositório é pública; escrita é concedida por convite do dono/mantenedor.
- Acesso à produção (Vercel, Supabase, GitHub) é concedido pelo product owner.
- Use contas nominais e MFA onde disponível.
- Remova o acesso imediatamente em mudança de papel ou saída.
- Revise a lista de acessos trimestralmente.
- Segredos de plataforma vivem nas variáveis do Supabase/Vercel/secret store, nunca no Git, issues,
  capturas ou logs. O Washô não usa `service_role` na aplicação.
- `.env`, `.env.local` e similares são ignorados pelo Git; somente `.env.example` é versionado.

## 10. Gestão de dependências

- Dependabot propõe atualizações semanais de npm e GitHub Actions (segunda-feira, 09:00,
  America/Bahia).
- Atualizações minor/patch de npm são agrupadas; `typescript >=7` é ignorado enquanto o
  typescript-eslint não suportar (peer `typescript <7`).
- O workflow `dependabot-auto-merge.yml` habilita auto-merge (squash) para minor/patch quando os
  checks obrigatórios passam; mudanças major ficam para revisão manual.
- Atualizações de segurança são priorizadas por severidade e alcance.
- Dependências novas são avaliadas por manutenção, licença, tamanho de bundle e risco transitivo.
- O lockfile é versionado e o CI usa `npm ci`; o CI roda `npm audit --omit=dev --audit-level=high`.

## 11. Depreciação

- Funcionalidades depreciadas são anunciadas no `CHANGELOG.md` e nos documentos afetados.
- A depreciação informa substituto, caminho de migração e data de remoção.
- Remoção destrutiva exige backup, avaliação de impacto e aprovação do product owner.
- Migrações antigas permanecem no histórico; nunca são editadas ou apagadas depois de aplicadas.

## 12. Exceções

Qualquer exceção a esta governança deve ser documentada no PR ou em issue, aprovada pelo product
owner, ter prazo e ser revisada na próxima revisão de governança.

## 13. Revisão da governança

| Atividade                                  | Frequência     | Responsável                |
| ------------------------------------------ | -------------- | -------------------------- |
| Revisar este documento                     | A cada 6 meses | Mantenedor                 |
| Revisar lista de acessos                   | Trimestral     | Product owner              |
| Revisar labels e templates                 | Anual          | Mantenedor                 |
| Revisar política de release                | Anual          | Mantenedor                 |
| Revisar PRIVACY/SECURITY e pendências LGPD | A cada 6 meses | Product owner / mantenedor |
| Auditar dependências e CI                  | Trimestral     | Mantenedor                 |

## 14. Contato

Assuntos técnicos: [@felipevenas](https://github.com/felipevenas).<br>
Assuntos legais, de privacidade e de acesso: product owner pelo canal oficial.
