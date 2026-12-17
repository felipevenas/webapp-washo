# Aviso de Privacidade

**Washô** é um SaaS de gestão para lava-jatos: cadastro e onboarding do lava-jato, equipe, clientes
e veículos, catálogo de serviços e produtos, agenda, operação do pátio, check-in com fotos,
financeiro, estoque, configurações, status da lavagem, link público de acompanhamento e portal
público de agendamento por slug.

Este documento é um **resumo operacional** do tratamento de dados pessoais no MVP. A política
completa de retenção, bases legais e atendimento a titulares ainda depende de validação jurídica e
está registrada como pendência em [`docs/HANDOFF.md`](docs/HANDOFF.md). A descrição de controles
técnicos está em [`SECURITY.md`](SECURITY.md).

## 1. Papéis

- Para os dados inseridos por um lava-jato sobre seus clientes, veículos e agendamentos, o
  **lava-jato é o controlador** e decide finalidades, base legal, acesso e retenção. O Washô atua como
  **operador** (processador), tratando esses dados somente para prestar o serviço conforme as
  instruções do lava-jato e para cumprir obrigações legais.
- Para dados de conta, autenticação, segurança da plataforma e metadados técnicos, o **Washô atua
  como controlador**.

Cada lava-jato é responsável por obter a base legal adequada para os dados de seus clientes e
funcionários e por suas próprias obrigações de privacidade.

## 2. Quais dados tratamos

- **Dono e funcionários do lava-jato:** nome, e-mail de autenticação, senha (gerenciada pelo Supabase
  Auth), telefone, cargo, papel (`dono` ou `funcionario`), status ativo, vínculo com o usuário e
  eventos de autenticação.
- **Convites de equipe:** hash SHA-256 do token, datas de criação, expiração e uso, vínculo com o
  funcionário e o lava-jato. O token em texto puro só é exibido uma vez a quem gerou o convite e não
  fica armazenado no banco.
- **Clientes do lava-jato:** nome, telefone, e-mail e observações.
- **Veículos:** placa, modelo e cor.
- **Agendamentos:** cliente, veículo, serviço, funcionário responsável, início, status, preço e
  duração copiados do serviço, observações, datas de cada etapa, token de acompanhamento e expiração
  do link.
- **Dados do lava-jato:** nome, telefone, cidade, slug público, intervalo da agenda, expediente
  semanal e boxes do pátio.
- **Operação e check-in:** status e horários de cada etapa, box ocupado, checklist de entrada
  (OK/Avaria/N/A), observações de avaria e fotos de entrada guardadas em bucket privado
  (`checkin-fotos`), vinculadas ao agendamento e ao lava-jato.
- **Financeiro:** lançamentos de receita/despesa, categoria, data, status pago/pendente, valor,
  vínculo opcional com agendamento e metas mensais.
- **Estoque:** saldo e mínimo por produto, movimentos (entrada/saída/ajuste), motivo, autor e vínculo
  opcional com agendamento.
- **Portal público:** nome, telefone, placa e modelo informados pelo próprio cliente ao agendar; o
  lava-jato e os serviços ativos aparecem pelo slug. O portal não mostra dados de clientes
  existentes.
- **Registros técnicos:** logs de requisição das plataformas de hospedagem e banco (Supabase e
  Vercel), necessários para operação e segurança.

Não coletamos dados de cartão ou pagamento no MVP, não há módulo de cobrança/planos implementado e
não usamos ferramentas de analytics, publicidade ou rastreamento.

## 3. Para que usamos

- Criar a conta, autenticar e manter a sessão do dono e dos funcionários.
- Criar e gerenciar o lava-jato, a equipe, os convites, clientes, veículos, catálogo e agenda.
- Registrar o andamento da lavagem e calcular os indicadores da visão geral.
- Gerar o link público de acompanhamento da lavagem.
- Proteger a segurança, prevenir abuso e diagnosticar falhas.
- Cumprir obrigações legais, regulatórias e contratuais.

O lava-jato controlador define a base legal para os dados de seus clientes. Para os dados de conta e
segurança da plataforma, o Washô se apoia na execução do contrato de uso, no cumprimento de
obrigações legais e no legítimo interesse de segurança da plataforma, conforme a LGPD.

## 4. Quem pode acessar

O acesso é limitado por papel e por lava-jato, aplicado principalmente pela RLS no banco:

- **`dono`:** acessa tudo no próprio lava-jato, incluindo visão geral, catálogo, equipe, convites,
  financeiro, estoque e configurações.
- **`funcionario`:** acessa a operação do pátio (lê o lava-jato e catálogo; opera agenda, operação,
  check-in, clientes e veículos; não exclui nada e não acessa financeiro, estoque, equipe,
  configurações nem altera catálogo/lava-jato). Funcionário desativado perde o acesso na próxima
  requisição; remover o acesso desvincula a conta.
- **Cliente no link público:** acessa somente os dados da lavagem associada ao token: status,
  horários, placa, modelo, serviço, nome e slug do lava-jato. **Não** recebe nome, telefone, e-mail,
  observações nem endereço do cliente.
- **Cliente no portal público:** informa nome, telefone, placa e modelo para agendar; recebe o link
  de acompanhamento. Não vê clientes, histórico, placas nem contatos já cadastrados.
- **Convite público:** com o token válido, mostra nome do lava-jato e nome do funcionário convidado,
  sem outros dados; token inválido, expirado ou usado recebe a mesma resposta genérica.
- **Mantenedor do Washô:** pode ter acesso administrativo ao repositório e aos painéis das plataformas
  para suporte e segurança. O acesso a dados de negócio deve seguir autorização do lava-jato e o
  princípio da necessidade.

O front usa somente a chave pública `VITE_SUPABASE_ANON_KEY`; a autorização real é feita no banco por
RLS, grants e RPCs `security definer`. O Washô não usa a chave `service_role`.

## 5. Links públicos e WhatsApp

- O link `/acompanhar/<token>` usa token aleatório de 256 bits por agendamento e expira 30 minutos
  depois de a lavagem ficar **Pronto** ou imediatamente se for **Cancelado**. Se o status sair de
  Pronto/Cancelado, um novo token é gerado e o link anterior deixa de valer.
- O convite `/convite/<token>` usa token aleatório de 32 bytes, guardado apenas como hash SHA-256,
  é de uso único, vale por 72 horas e é invalidado ao gerar um novo convite, ao desativar o
  funcionário ou ao remover o acesso.
- O botão de WhatsApp monta um link `wa.me` no navegador com o telefone do cliente e a mensagem
  pronta. Não há API do WhatsApp nem envio pelo servidor do Washô; o envio acontece no aplicativo da
  pessoa que clica.
- O portal `/agendar/<slug>` é público, usa `noindex`/`no-referrer` e só revela nome do lava-jato,
  serviços ativos, preço, duração e horários livres; o agendamento criado devolve um token de
  acompanhamento. Dados informados pelo cliente nesse formulário seguem as mesmas regras de
  minimização e ficam no tenant do lava-jato.

Headers em `/acompanhar/*`, `/convite/*` e `/agendar/*` usam `Referrer-Policy: no-referrer` e
`X-Robots-Tag: noindex, nofollow` para reduzir vazamento do token/slug.

## 6. Subprocessadores e terceiros

| Fornecedor | Finalidade                                                    | Dados envolvidos                                                    |
| ---------- | ------------------------------------------------------------- | ------------------------------------------------------------------- |
| Supabase   | Banco Postgres, Auth e API                                    | Dados de conta, negócio e autenticação                              |
| Vercel     | Hospedagem do frontend, região `gru1`, e headers de segurança | Metadados de requisição (IP, user agent, caminho, horário)          |
| GitHub     | Hospedagem pública do código, issues e PRs                    | Não deve conter dados pessoais, segredos nem capturas não redigidas |

Hoje **não há** integração com WhatsApp API, Google Drive, provedor de pagamento, analytics ou
rastreamento. O ambiente de teste usa o Supabase `washo-test` e a confirmação de e-mail desligada;
em produção será necessário definir e registrar um provedor de SMTP/e-mail transacional. Cada
integração futura deve ser registrada nesta tabela e em `docs/HANDOFF.md`.

## 7. Retenção e descarte

A política definitiva de retenção ainda **não foi fechada**. No MVP:

- os dados de negócio permanecem enquanto a conta/lava-jato existir; não há rotina automática de
  expurgo ou exclusão de clientes, veículos, agendamentos, funcionários ou logs;
- convites pendentes são apagados quando um novo convite é gerado, quando o funcionário é desativado
  ou quando o acesso é removido; convites expirados/usados permanecem registrados para trilha;
- tokens de acompanhamento expiram conforme a regra da seção 5, mas o registro do agendamento e o
  token continuam no banco;
- fotos de check-in ficam no bucket privado pelo mesmo prazo dos dados do lava-jato; ainda não há
  expurgo automático da política de retenção;
- lançamentos financeiros, movimentos de estoque, check-ins e agendamentos permanecem enquanto o
  lava-jato existir;
- logs de plataforma seguem as retenções dos fornecedores.

Definir prazos, bases legais por categoria, responsável de privacidade e rotina de descarte é uma
pendência P0 registrada no `docs/HANDOFF.md`.

## 8. Direitos do titular

Nos termos da LGPD, o titular pode solicitar confirmação, acesso, correção, anonimização, bloqueio,
eliminação, portabilidade, informação sobre compartilhamento e revogação de consentimento, observadas
obrigações legais de retenção.

Os pedidos relativos a clientes de um lava-jato devem ser dirigidos primeiramente ao lava-jato
controlador. O Washô apoia o lava-jato com operações técnicas quando necessário. **Ainda não há fluxo
automatizado de exportação ou exclusão de titular no produto**; até que seja implementado, o pedido
deve ser tratado manualmente pelo mantenedor com o lava-jato, após verificação de identidade. Essa
lacuna está registrada no `docs/HANDOFF.md`.

## 9. Segurança

O Washô usa Supabase Auth com PKCE, RLS por `lava_jato_id`, chaves estrangeiras compostas, grants
explícitos, funções `security definer` com `search_path` vazio, tokens aleatórios com expiração,
headers de segurança na Vercel e ausência de `service_role` no front. O tema visual escolhido fica no
`localStorage` do navegador; não há cookies de rastreamento. Detalhes e riscos conhecidos estão em
[`SECURITY.md`](SECURITY.md).

## 10. Incidentes

Suspeitas de vazamento, acesso indevido ou incidente de privacidade devem ser reportadas em privado,
não em issue pública, seguindo [`SECURITY.md`](SECURITY.md). O tratamento deve incluir contenção,
avaliação de risco aos titulares, registro interno e comunicação aos afetados e à ANPD quando
aplicável, nos prazos legais. O procedimento formal de resposta a incidentes ainda será documentado
com apoio jurídico (ver `docs/HANDOFF.md`).

## 11. Alterações

Este aviso é revisado sempre que houver mudança material de escopo, fornecedor, finalidade ou
retenção, e pelo menos a cada seis meses. Versão atual: `0.1.0`, de 2026-12-16, pendente de revisão
jurídica. Contato de privacidade formal ainda será designado; até lá, use o mantenedor
[@felipevenas](https://github.com/felipevenas) em canal privado.
