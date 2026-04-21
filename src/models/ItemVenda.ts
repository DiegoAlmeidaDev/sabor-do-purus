// Modelo de dominio para um item dentro de uma venda
export class ItemVenda {
  id: number;
  vendaId: number;
  produtoId: number;
  produtoNome: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;

  constructor(
    id: number,
    vendaId: number,
    produtoId: number,
    produtoNome: string,
    quantidade: number,
    precoUnitario: number,
    subtotal: number
  ) {
    this.id = id;
    this.vendaId = vendaId;
    this.produtoId = produtoId;
    this.produtoNome = produtoNome;
    this.quantidade = quantidade;
    this.precoUnitario = precoUnitario;
    this.subtotal = subtotal;
  }
}
