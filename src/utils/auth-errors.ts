import { isAuthError } from '@supabase/supabase-js';

/** Turns Supabase Auth errors into messages in Portuguese. */
export function translateAuthError(err: unknown) {
  if (isAuthError(err)) {
    switch (err.code) {
      case 'invalid_credentials':
        return 'E-mail ou senha incorretos.';
      case 'user_already_exists':
      case 'email_exists':
        return 'Já existe uma conta com este e-mail.';
      case 'weak_password':
        return 'Senha fraca. Use pelo menos 6 caracteres.';
      case 'email_address_invalid':
      case 'validation_failed':
        return 'E-mail inválido.';
      case 'over_request_rate_limit':
      case 'over_email_send_rate_limit':
        return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
      case 'email_not_confirmed':
        return 'Confirme seu e-mail antes de entrar.';
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'Algo deu errado. Tente novamente.';
}
