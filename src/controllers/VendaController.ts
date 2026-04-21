import { FormaPagamento } from '../models/Venda';
import { ItemVenda } from '../models/ItemVenda';
import { VendaDAO, ResumoVendas, ProdutoMaisVendido, VendasPorFormaPagamento } from '../models/VendaDAO';
import { ProdutoDAO } from '../models/ProdutoDAO';

export interface ItemCarrinho {
  produtoId: number;
  produtoNome: string;
  quantidade: number;
  precoUnitario: number;
}

// Logica de negocio para registro e consulta de vendas
export class VendaController {
  private vendaDAO: VendaDAO;
  private produtoDAO: ProdutoDAO;

  constructor() {
    this.vendaDAO = new VendaDAO();
    this.produtoDAO = new ProdutoDAO();
  }

  calcularTotal(itens: ItemCarrinho[]): number {
    return itens.reduce((acc, item) => acc + item.quantidade * item.precoUnitario, 0);
  }

  private formatarDataISO(data: Date): string {
    return data.toISOString();
  }

  private hojeFormatado(): string {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  private primeiroDiaMesAtual(): string {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    return `${ano}-${mes}-01`;
  }

  async finalizarVenda(
    itens: ItemCarrinho[],
    formaPagamento: FormaPagamento
  ): Promise<{ sucesso: boolean; mensagem: string; vendaId?: number }> {
    if (itens.length === 0) {
      return { sucesso: false, mensagem: 'Adicione ao menos um item para finalizar a venda.' };
    }

    for (const item of itens) {
      if (item.quantidade <= 0) {
        return {
          sucesso: false,
          mensagem: `A quantidade de "${item.produtoNome}" deve ser maior que zero.`,
        };
      }
    }

    // Verifica estoque atual de cada produto antes de prosseguir
    const estoqueAtual: Record<number, number> = {};
    for (const item of itens) {
      const produto = await this.produtoDAO.obterPorId(item.produtoId);
      if (!produto) {
        return {
          sucesso: false,
          mensagem: `Produto "${item.produtoNome}" nao encontrado.`,
        };
      }
      if (produto.estoque < item.quantidade) {
        return {
          sucesso: false,
          mensagem: `Estoque insuficiente para "${item.produtoNome}". Disponivel: ${produto.estoque}.`,
        };
      }
      estoqueAtual[item.produtoId] = produto.estoque;
    }

    const total = this.calcularTotal(itens);
    const agora = this.formatarDataISO(new Date());

    const itensVenda: ItemVenda[] = itens.map(
      (item) =>
        new ItemVenda(
          0,
          0,
          item.produtoId,
          item.produtoNome,
          item.quantidade,
          item.precoUnitario,
          item.quantidade * item.precoUnitario
        )
    );

    const vendaId = await this.vendaDAO.registrarVenda(
      {
        dataVenda: agora,
        total,
        formaPagamento,
        itens: itensVenda,
      },
      estoqueAtual
    );

    return { sucesso: true, mensagem: 'Venda registrada com sucesso!', vendaId };
  }

  async obterResumoDoDia(): Promise<ResumoVendas> {
    const hoje = this.hojeFormatado();
    return this.vendaDAO.obterResumoPeriodo(hoje, hoje);
  }

  async obterResumoDoMes(): Promise<ResumoVendas> {
    const inicio = this.primeiroDiaMesAtual();
    const fim = this.hojeFormatado();
    return this.vendaDAO.obterResumoPeriodo(inicio, fim);
  }

  async obterProdutosMaisVendidosDoMes(): Promise<ProdutoMaisVendido[]> {
    const inicio = this.primeiroDiaMesAtual();
    const fim = this.hojeFormatado();
    return this.vendaDAO.obterProdutosMaisVendidos(inicio, fim);
  }

  async obterVendasPorFormaPagamentoDoMes(): Promise<VendasPorFormaPagamento[]> {
    const inicio = this.primeiroDiaMesAtual();
    const fim = this.hojeFormatado();
    return this.vendaDAO.obterVendasPorFormaPagamento(inicio, fim);
  }

  async obterVendasDoDia() {
    const hoje = this.hojeFormatado();
    return this.vendaDAO.obterVendasDoDia(hoje);
  }
}
