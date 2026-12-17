---
name: Relatório de bug
about: Reporte um defeito para que ele possa ser reproduzido e corrigido
title: '[BUG] '
labels: bug
assignees: ''
---

## Descrição do problema

Descrição clara e objetiva do defeito.

## Passos para reproduzir

1. Acesse `...` (rota, largura de tela ou dispositivo)
2. Entre como `...` (papel: dono / funcionário / cliente no link público)
3. Faça `...`
4. Veja o erro

## Comportamento esperado

O que deveria ter acontecido.

## Comportamento atual

O que aconteceu de fato. Inclua mensagens de erro, stack traces, saída do console e de testes.

## Severidade

- [ ] S1 - Crítica (perda de dado, exposição de segurança ou indisponibilidade)
- [ ] S2 - Alta (fluxo principal bloqueado: agenda, status da lavagem, login)
- [ ] S3 - Média (existe contorno)
- [ ] S4 - Baixa (cosmético)

## Impacto de privacidade/segurança

- [ ] Um token, cookie, chave ou segredo foi exposto.
- [ ] Dado pessoal (nome, telefone, e-mail do cliente) apareceu em log, erro, link público ou tela
      sem autorização.
- [ ] Um lava-jato conseguiu ver ou alterar dados de outro lava-jato.
- [ ] Um funcionário conseguiu fazer algo reservado ao dono (excluir, editar serviços, equipe).
- [ ] Um link de acompanhamento ou de convite funcionou depois de expirado, usado ou cancelado.
- [ ] **Se marcou qualquer item acima, não abra esta issue: siga o [`SECURITY.md`](../../SECURITY.md)
      e reporte em privado.**

## Ambiente

- Navegador:
- Dispositivo:
- Largura da tela:
- Tema: claro / escuro
- Node/npm:
- Rota:
- Papel: dono / funcionário / cliente (link público) / sem login
- Ambiente: local / preview / teste (`webapp-washo.vercel.app`) / produção

## Evidências

Anexe saída de terminal, capturas de tela ou gravações. Oculte dados pessoais e placas reais.

## Contexto adicional

Qualquer outra informação relevante.
