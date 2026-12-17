# ThemeToggle
Botão de ícone que alterna o tema: **sol** no tema claro, **lua** no escuro. Um clique troca, e o ícone gira ao entrar.

- Marcação: `<button class="ws-theme-toggle">` com um único `.ws-icon` (sol ou lua, traço 1.8 px), 44 × 44 px.
- O `aria-label` e o `title` dizem a ação, não o estado: "Usar tema escuro" no claro e "Usar tema claro" no escuro.
- Troque o ícone recriando o elemento (ou o `<svg>`) para a animação de giro tocar. Com movimento reduzido, o ícone só troca.
- Ao mudar, chame `Washo.setTheme('dark' | 'light')`. Isso troca `data-theme` no `<html>`, e todos os tokens se adaptam.
- Lembre a preferência do usuário e respeite `prefers-color-scheme` no primeiro acesso.
- Fica na navbar, à direita, ao lado dos avisos. Para outras configurações liga/desliga use o switch `ws-toggle` (trilho com a gota), não este botão.
