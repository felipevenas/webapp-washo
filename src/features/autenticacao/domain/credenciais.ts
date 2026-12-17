import { z } from 'zod'

export const esquemaEntrar = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Informe um e-mail completo.')),
  senha: z.string().min(1, 'Informe sua senha.'),
})
export type DadosEntrar = z.infer<typeof esquemaEntrar>

export const esquemaCadastro = z
  .object({
    nome: z.string().trim().min(2, 'Informe seu nome.').max(120, 'Use até 120 caracteres.'),
    email: z.string().trim().toLowerCase().pipe(z.email('Informe um e-mail completo.')),
    senha: z.string().min(8, 'Use ao menos 8 caracteres.').max(72, 'Use até 72 caracteres.'),
    confirmacao: z.string(),
  })
  .refine((d) => d.senha === d.confirmacao, {
    path: ['confirmacao'],
    message: 'As senhas não conferem.',
  })
export type DadosCadastro = z.infer<typeof esquemaCadastro>

/** Só aceita redirecionar para caminhos internos (evita open redirect via ?redirect=). */
export function destinoSeguro(redirect: string | null): string {
  if (
    !redirect ||
    !redirect.startsWith('/') ||
    redirect.startsWith('//') ||
    redirect.includes('\\') ||
    // O parser de URL descarta tab/quebra de linha: "/\t/evil.com" viraria "//evil.com".
    [...redirect].some((c) => c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f)
  )
    return '/'
  return redirect
}
