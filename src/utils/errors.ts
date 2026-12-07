type ErrorLike = { code?: unknown; message?: unknown };

const MISSING_IN_DATABASE =
  'O banco de dados ainda não tem esta funcionalidade. Aplique as migrations em supabase/migrations.';

/**
 * Turns a Supabase/Postgres error into a message in Portuguese.
 * `overrides` replaces the message of specific error codes, e.g.
 * { '23505': 'Já existe um produto com este código.' }.
 */
export function toMessage(
  err: unknown,
  overrides: Record<string, string> = {},
  fallback = 'Algo deu errado. Tente novamente.',
): string {
  if (!err || typeof err !== 'object') return fallback;

  const { code, message } = err as ErrorLike;
  const text = typeof message === 'string' ? message : '';

  if (typeof code === 'string') {
    if (overrides[code]) return overrides[code];

    switch (code) {
      // Raised by our own database functions, already in Portuguese.
      case 'P0001':
      case 'P0002':
      case '22023':
        return text || fallback;
      case '23505':
        return 'Já existe um registro com esses dados.';
      case '23514':
      case '22003':
        return 'Algum valor está fora do permitido.';
      case '23503':
        return 'Este registro está ligado a outro que não existe mais.';
      case '42501':
        return 'Você não tem permissão para esta ação.';
      case 'PGRST116':
        return 'Registro não encontrado.';
      // Table or function missing: the migrations were not applied yet.
      case '42P01':
      case '42883':
      case 'PGRST202':
      case 'PGRST205':
        return MISSING_IN_DATABASE;
    }
  }

  if (/failed to fetch|network request failed|networkerror|load failed/i.test(text)) {
    return 'Sem conexão com o servidor. Verifique sua internet.';
  }

  return text || fallback;
}
