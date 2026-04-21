// Modelo de dominio para Produto
export class Produto {
  id: number;
  nome: string;
  categoria: string;
  preco: number;
  estoque: number;
  estoqueMinimo: number;
  criadoEm: string;

  constructor(
    id: number,
    nome: string,
    categoria: string,
    preco: number,
    estoque: number,
    estoqueMinimo: number,
    criadoEm: string
  ) {
    this.id = id;
    this.nome = nome;
    this.categoria = categoria;
    this.preco = preco;
    this.estoque = estoque;
    this.estoqueMinimo = estoqueMinimo;
    this.criadoEm = criadoEm;
  }

  // Retorna true quando o estoque esta abaixo ou igual ao minimo configurado
  estaEmFalta(): boolean {
    return this.estoque <= this.estoqueMinimo;
  }
}
