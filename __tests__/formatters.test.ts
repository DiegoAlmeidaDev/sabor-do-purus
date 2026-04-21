import { formatarMoeda, formatarData, formatarFormaPagamento } from '../src/utils/formatters';

describe('formatarMoeda', () => {
  it('formata zero corretamente', () => {
    expect(formatarMoeda(0)).toContain('0');
  });

  it('formata valor inteiro', () => {
    const resultado = formatarMoeda(10);
    expect(resultado).toContain('10');
  });

  it('formata valor decimal', () => {
    const resultado = formatarMoeda(9.9);
    expect(resultado).toContain('9');
  });

  it('inclui simbolo de moeda brasileira', () => {
    const resultado = formatarMoeda(50);
    expect(resultado).toMatch(/R\$|BRL/);
  });
});

describe('formatarData', () => {
  it('formata data ISO para dd/MM/yyyy', () => {
    const resultado = formatarData('2024-07-15T10:00:00.000Z');
    expect(resultado).toMatch(/\d{2}\/\d{2}\/\d{4}/);
  });

  it('retorna string nao vazia para data valida', () => {
    const resultado = formatarData('2024-01-01T00:00:00.000Z');
    expect(resultado.length).toBeGreaterThan(0);
  });
});

describe('formatarFormaPagamento', () => {
  it('formata dinheiro', () => {
    expect(formatarFormaPagamento('dinheiro')).toBe('Dinheiro');
  });

  it('formata pix em maiusculo', () => {
    expect(formatarFormaPagamento('pix')).toBe('PIX');
  });

  it('formata debito', () => {
    expect(formatarFormaPagamento('debito')).toBe('Debito');
  });

  it('formata credito', () => {
    expect(formatarFormaPagamento('credito')).toBe('Credito');
  });
});
