// Gera src/shared/design-system/tokens.css a partir de tokens.json (fonte única do Design System).
// Uso: npm run tokens
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dir = new URL('../src/shared/design-system/', import.meta.url)
const tokens = JSON.parse(readFileSync(new URL('tokens.json', dir), 'utf8'))
const temas = tokens.color.themes.map((t) => t.id)
const [primeiro] = temas
const porTema = Object.fromEntries(temas.map((t) => [t, []]))

const valorNoTema = (valor, tema) =>
  typeof valor === 'object' ? (valor[tema] ?? valor[primeiro]) : valor
const resolver = (v) => (typeof v === 'string' ? v.replace(/^\{(.+)\}$/, 'var(--$1)') : v)

for (const [familia, conteudo] of Object.entries(tokens)) {
  if (familia === 'type' || !conteudo?.tokens) continue
  for (const token of conteudo.tokens) {
    for (const tema of temas) {
      const v = valorNoTema(token.value, tema)
      // Só repete no tema escuro o que muda; o resto herda de :root.
      if (tema !== primeiro && v === valorNoTema(token.value, primeiro)) continue
      porTema[tema].push(`  --${token.name}: ${resolver(v)};`)
    }
  }
}

const familias = tokens.type?.families ?? {}
for (const [nome, pilha] of Object.entries(familias)) porTema[primeiro].push(`  --font-${nome}: ${pilha};`)

const estilos = (tokens.type?.groups ?? []).flatMap((g) =>
  g.styles.map((s) => {
    const familia = `var(--font-${s.family ?? g.family})`
    const linhas = [
      `  font: ${s.fontWeight} ${s.fontSize}/${s.lineHeight} ${familia};`,
      s.letterSpacing ? `  letter-spacing: ${s.letterSpacing};` : null,
      s.textTransform ? `  text-transform: ${s.textTransform};` : null,
    ].filter(Boolean)
    return `.t-${s.name} {\n${linhas.join('\n')}\n}`
  }),
)

const css = [
  `/* ${tokens.name} — generated from tokens.json */`,
  `:root {\n${porTema[primeiro].join('\n')}\n}`,
  ...temas
    .filter((t) => t !== primeiro)
    .map((t) => `[data-theme='${t}'] {\n${porTema[t].join('\n')}\n}`),
  `/* Estilos de texto */`,
  ...estilos,
  '',
].join('\n\n')

writeFileSync(new URL('tokens.css', dir), css)
console.log('tokens.css gerado.')
