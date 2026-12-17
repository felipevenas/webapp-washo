# WaterTank
Indicador de ocupação do box em formato de **tanque enchendo**: a água sobe conforme o serviço avança, com ondas na superfície e bolhas subindo.

- É o bloco principal do card *Boxes ocupados* e da visão de pátio da Operação.
- O nível vem da variável `--level` (0–100%). Ao fundo há duas camadas de onda (`aqua` na frente, `wave-deep` atrás) em sentidos opostos.
- Box livre: sem água, com o texto "Livre" e o selo de disponibilidade.
- A placa fica centralizada sobre o tanque e é sempre legível, porque o chip tem fundo branco próprio.
- Acessibilidade: o tanque é `role="img"` com rótulo completo (box, status, %). Com movimento reduzido, ondas e bolhas param e o nível continua visível.
- Use no máximo um tanque por box na tela. Para listas longas, prefira `WaterLevel`.
