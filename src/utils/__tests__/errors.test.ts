import { toMessage } from '@/utils/errors';

describe('toMessage', () => {
  it('keeps the messages raised by our database functions', () => {
    expect(toMessage({ code: 'P0001', message: 'Estoque insuficiente. Disponível: 2.' })).toBe(
      'Estoque insuficiente. Disponível: 2.',
    );
  });

  it('translates common Postgres errors', () => {
    expect(toMessage({ code: '23505', message: 'duplicate key value' })).toBe(
      'Já existe um registro com esses dados.',
    );
    expect(toMessage({ code: '42501', message: 'permission denied' })).toMatch(/permissão/);
  });

  it('lets the caller choose the message of a code', () => {
    expect(toMessage({ code: '23505' }, { '23505': 'Já existe um produto com este código.' })).toBe(
      'Já existe um produto com este código.',
    );
  });

  it('explains when the migrations were not applied', () => {
    expect(toMessage({ code: 'PGRST205', message: "Could not find the table 'public.products'" })).toMatch(
      /migrations/,
    );
  });

  it('detects network failures', () => {
    expect(toMessage(new TypeError('Failed to fetch'))).toMatch(/Sem conexão/);
  });

  it('falls back to a generic message', () => {
    expect(toMessage(null)).toBe('Algo deu errado. Tente novamente.');
    expect(toMessage({})).toBe('Algo deu errado. Tente novamente.');
  });
});
