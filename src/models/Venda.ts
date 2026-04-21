import { ItemVenda } from './ItemVenda';

export type FormaPagamento = 'dinheiro' | 'pix' | 'debito' | 'credito';

// Modelo de dominio para Venda
export class Venda {
  id: number;
  dataVenda: string;
  total: number;
  formaPagamento: FormaPagamento;
  itens: ItemVenda[];

  constructor(
    id: number,
    dataVenda: string,
    total: number,
    formaPagamento: FormaPagamento,
    itens: ItemVenda[] = []
  ) {
    this.id = id;
    this.dataVenda = dataVenda;
    this.total = total;
    this.formaPagamento = formaPagamento;
    this.itens = itens;
  }
}
