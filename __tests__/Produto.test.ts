import { Produto } from '../src/models/Produto';

describe('Produto.estaEmFalta()', () => {
  it('retorna false quando estoque esta acima do minimo', () => {
    const produto = new Produto(1, 'X-Burguer', 'Lanches', 15.9, 10, 5, '2024-01-01T00:00:00.000Z');
    expect(produto.estaEmFalta()).toBe(false);
  });

  it('retorna true quando estoque esta abaixo do minimo', () => {
    const produto = new Produto(2, 'Suco', 'Bebidas', 8.0, 2, 5, '2024-01-01T00:00:00.000Z');
    expect(produto.estaEmFalta()).toBe(true);
  });

  it('retorna true quando estoque esta igual ao minimo', () => {
    const produto = new Produto(3, 'Coxinha', 'Porcoes', 5.0, 5, 5, '2024-01-01T00:00:00.000Z');
    expect(produto.estaEmFalta()).toBe(true);
  });

  it('retorna true quando estoque e zero', () => {
    const produto = new Produto(4, 'Fritas', 'Porcoes', 12.0, 0, 5, '2024-01-01T00:00:00.000Z');
    expect(produto.estaEmFalta()).toBe(true);
  });

  it('retorna false quando estoque esta bem acima do minimo', () => {
    const produto = new Produto(5, 'Refri', 'Bebidas', 6.0, 100, 5, '2024-01-01T00:00:00.000Z');
    expect(produto.estaEmFalta()).toBe(false);
  });
});
