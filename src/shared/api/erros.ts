export class ErroApi extends Error {
  readonly codigo: string
  readonly status: number

  constructor(mensagem: string, codigo = 'erro_desconhecido', status = 500) {
    super(mensagem)
    this.name = 'ErroApi'
    this.codigo = codigo
    this.status = status
  }
}

const MENSAGENS: Record<string, string> = {
  '23505': 'Já existe um registro com estes dados.',
  '23503': 'Este registro está vinculado a outro e não pode ser removido.',
  '23514': 'Os dados informados não atendem às regras deste cadastro. Revise e tente de novo.',
  '42501': 'Você não tem permissão para esta ação.',
  PGRST116: 'Registro não encontrado.',
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail antes de entrar.',
  user_already_exists: 'Já existe uma conta com este e-mail.',
  weak_password: 'Escolha uma senha mais forte (mínimo de 8 caracteres).',
  over_email_send_rate_limit: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
}

export function traduzirErroSupabase(erro: {
  message?: string
  code?: string
  status?: number
}): ErroApi {
  const codigo = erro.code ?? 'erro_supabase'
  const mensagem =
    MENSAGENS[codigo] ??
    (erro.message?.includes('Invalid login credentials') ? MENSAGENS.invalid_credentials : null) ??
    'Não foi possível concluir a ação. Tente de novo.'
  return new ErroApi(mensagem, codigo, erro.status ?? 400)
}

export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ErroApi) return erro.message
  if (erro instanceof Error && erro.message) return erro.message
  return 'Não foi possível concluir a ação. Tente de novo.'
}
