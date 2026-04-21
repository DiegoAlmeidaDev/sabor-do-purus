import { getDatabase } from '../database/DatabaseInstance';
import { Venda, FormaPagamento } from './Venda';
import { ItemVenda } from './ItemVenda';

export interface ResumoVendas {
  totalVendas: number;
  quantidadeVendas: number;
  ticketMedio: number;
}

export interface ProdutoMaisVendido {
  produtoNome: string;
  totalQuantidade: number;
  totalReceita: number;
}

export interface VendasPorFormaPagamento {
  formaPagamento: FormaPagamento;
  total: number;
  quantidade: number;
}

// Acesso ao banco de dados para a entidade Venda
export class VendaDAO {
  // Registra a venda e decrementa o estoque dos produtos em uma unica transacao
  async registrarVenda(
    venda: Omit<Venda, 'id'>,
    estoqueAtual: Record<number, number>
  ): Promise<number> {
    const db = getDatabase();

    try {
      let vendaId = 0;
      await db.withTransactionAsync(async () => {
        const result = await db.runAsync(
          `INSERT INTO vendas (data_venda, total, forma_pagamento) VALUES (?, ?, ?);`,
          [venda.dataVenda, venda.total, venda.formaPagamento]
        );
        vendaId = result.lastInsertRowId;

        for (const item of venda.itens) {
          await db.runAsync(
            `INSERT INTO itens_venda (venda_id, produto_id, produto_nome, quantidade, preco_unitario, subtotal)
             VALUES (?, ?, ?, ?, ?, ?);`,
            [
              vendaId,
              item.produtoId,
              item.produtoNome,
              item.quantidade,
              item.precoUnitario,
              item.subtotal,
            ]
          );

          const estoqueNovo = (estoqueAtual[item.produtoId] ?? 0) - item.quantidade;
          await db.runAsync(
            'UPDATE produtos SET estoque = ? WHERE id = ?;',
            [estoqueNovo, item.produtoId]
          );
        }
      });
      return vendaId;
    } catch (error) {
      console.log('Erro ao registrar venda:', error);
      throw error;
    }
  }

  async obterVendasDoDia(data: string): Promise<Venda[]> {
    const db = getDatabase();
    try {
      const rows = await db.getAllAsync(
        `SELECT * FROM vendas WHERE date(data_venda) = ? ORDER BY data_venda DESC;`,
        [data]
      );
      
      return rows.map((row: any) => 
        new Venda(
          row.id,
          row.data_venda,
          row.total,
          row.forma_pagamento as FormaPagamento,
          []
        )
      );
    } catch (error) {
      console.log('Erro ao obter vendas do dia:', error);
      throw error;
    }
  }

  async obterResumoPeriodo(dataInicio: string, dataFim: string): Promise<ResumoVendas> {
    const db = getDatabase();
    try {
      const row: any = await db.getFirstAsync(
        `SELECT COUNT(*) as quantidade, SUM(total) as soma
         FROM vendas
         WHERE date(data_venda) BETWEEN ? AND ?;`,
        [dataInicio, dataFim]
      );

      const quantidade = row.quantidade ?? 0;
      const soma = row.soma ?? 0;
      return {
        totalVendas: soma,
        quantidadeVendas: quantidade,
        ticketMedio: quantidade > 0 ? soma / quantidade : 0,
      };
    } catch (error) {
      console.log('Erro ao obter resumo do periodo:', error);
      throw error;
    }
  }

  async obterProdutosMaisVendidos(dataInicio: string, dataFim: string): Promise<ProdutoMaisVendido[]> {
    const db = getDatabase();
    try {
      const rows = await db.getAllAsync(
        `SELECT iv.produto_nome, SUM(iv.quantidade) as total_quantidade, SUM(iv.subtotal) as total_receita
         FROM itens_venda iv
         INNER JOIN vendas v ON iv.venda_id = v.id
         WHERE date(v.data_venda) BETWEEN ? AND ?
         GROUP BY iv.produto_nome
         ORDER BY total_quantidade DESC
         LIMIT 5;`,
        [dataInicio, dataFim]
      );

      return rows.map((row: any) => ({
        produtoNome: row.produto_nome,
        totalQuantidade: row.total_quantidade,
        totalReceita: row.total_receita,
      }));
    } catch (error) {
      console.log('Erro ao obter produtos mais vendidos:', error);
      throw error;
    }
  }

  async obterVendasPorFormaPagamento(
    dataInicio: string,
    dataFim: string
  ): Promise<VendasPorFormaPagamento[]> {
    const db = getDatabase();
    try {
      const rows = await db.getAllAsync(
        `SELECT forma_pagamento, SUM(total) as total, COUNT(*) as quantidade
         FROM vendas
         WHERE date(data_venda) BETWEEN ? AND ?
         GROUP BY forma_pagamento
         ORDER BY total DESC;`,
        [dataInicio, dataFim]
      );

      return rows.map((row: any) => ({
        formaPagamento: row.forma_pagamento as FormaPagamento,
        total: row.total,
        quantidade: row.quantidade,
      }));
    } catch (error) {
      console.log('Erro ao obter vendas por forma de pagamento:', error);
      throw error;
    }
  }

  async obterItensDaVenda(vendaId: number): Promise<ItemVenda[]> {
    const db = getDatabase();
    try {
      const rows = await db.getAllAsync(
        'SELECT * FROM itens_venda WHERE venda_id = ?;',
        [vendaId]
      );

      return rows.map((row: any) => 
        new ItemVenda(
          row.id,
          row.venda_id,
          row.produto_id,
          row.produto_nome,
          row.quantidade,
          row.preco_unitario,
          row.subtotal
        )
      );
    } catch (error) {
      console.log('Erro ao obter itens da venda:', error);
      throw error;
    }
  }
}
