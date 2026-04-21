import * as SQLite from 'expo-sqlite';
import { getDatabase } from '../database/DatabaseInstance';
import { Produto } from './Produto';

// Acesso ao banco de dados para a entidade Produto
export class ProdutoDAO {
  private mapRow(row: any): Produto {
    return new Produto(
      row.id,
      row.nome,
      row.categoria,
      row.preco,
      row.estoque,
      row.estoque_minimo,
      row.criado_em
    );
  }

  async incluir(produto: Omit<Produto, 'id'>): Promise<number> {
    const db = getDatabase();
    try {
      const result = await db.runAsync(
        `INSERT INTO produtos (nome, categoria, preco, estoque, estoque_minimo, criado_em)
         VALUES (?, ?, ?, ?, ?, ?);`,
        [
          produto.nome,
          produto.categoria,
          produto.preco,
          produto.estoque,
          produto.estoqueMinimo,
          produto.criadoEm,
        ]
      );
      return result.lastInsertRowId;
    } catch (error) {
      console.log('Erro ao incluir produto:', error);
      throw error;
    }
  }

  async alterar(produto: Produto): Promise<void> {
    const db = getDatabase();
    try {
      await db.runAsync(
        `UPDATE produtos SET nome = ?, categoria = ?, preco = ?, estoque = ?, estoque_minimo = ?
         WHERE id = ?;`,
        [
          produto.nome,
          produto.categoria,
          produto.preco,
          produto.estoque,
          produto.estoqueMinimo,
          produto.id,
        ]
      );
    } catch (error) {
      console.log('Erro ao alterar produto:', error);
      throw error;
    }
  }

  async excluir(id: number): Promise<void> {
    const db = getDatabase();
    try {
      await db.runAsync('DELETE FROM produtos WHERE id = ?;', [id]);
    } catch (error) {
      console.log('Erro ao excluir produto:', error);
      throw error;
    }
  }

  async obterTodos(): Promise<Produto[]> {
    const db = getDatabase();
    try {
      const rows = await db.getAllAsync('SELECT * FROM produtos ORDER BY nome ASC;');
      return rows.map((row: any) => this.mapRow(row));
    } catch (error) {
      console.log('Erro ao obter produtos:', error);
      throw error;
    }
  }

  async obterPorId(id: number): Promise<Produto | null> {
    const db = getDatabase();
    try {
      const row = await db.getFirstAsync('SELECT * FROM produtos WHERE id = ?;', [id]);
      return row ? this.mapRow(row) : null;
    } catch (error) {
      console.log('Erro ao obter produto por id:', error);
      throw error;
    }
  }

  async obterEmFalta(): Promise<Produto[]> {
    const db = getDatabase();
    try {
      const rows = await db.getAllAsync(
        'SELECT * FROM produtos WHERE estoque <= estoque_minimo ORDER BY estoque ASC;'
      );
      return rows.map((row: any) => this.mapRow(row));
    } catch (error) {
      console.log('Erro ao obter produtos em falta:', error);
      throw error;
    }
  }

  // Not used in transaction context anymore, but kept for compatibility if needed elsewhere
  async atualizarEstoque(id: number, novoEstoque: number): Promise<void> {
    const db = getDatabase();
    await db.runAsync('UPDATE produtos SET estoque = ? WHERE id = ?;', [novoEstoque, id]);
  }
}
