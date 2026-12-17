import { z } from 'zod'
import { telefoneValido } from '@/shared/utils/telefone'

export const esquemaLavaJato = z.object({
  nome: z
    .string()
    .trim()
    .min(2, 'Informe o nome do lava-jato.')
    .max(120, 'Use até 120 caracteres.'),
  telefone: z
    .string()
    .trim()
    .refine((v) => !v || telefoneValido(v), 'Informe DDD e número.'),
  cidade: z.string().trim().max(80, 'Use até 80 caracteres.'),
})
export type DadosLavaJato = z.infer<typeof esquemaLavaJato>
