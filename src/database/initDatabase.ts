import { getDatabase } from './DatabaseInstance';

// Cria as tabelas do banco de dados caso nao existam
export async function initDatabase(): Promise<void> {
  const db = getDatabase();

  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        categoria TEXT NOT NULL DEFAULT 'Geral',
        preco REAL NOT NULL,
        estoque INTEGER NOT NULL DEFAULT 0,
        estoque_minimo INTEGER NOT NULL DEFAULT 5,
        criado_em TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS vendas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        data_venda TEXT NOT NULL,
        total REAL NOT NULL,
        forma_pagamento TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS itens_venda (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        venda_id INTEGER NOT NULL,
        produto_id INTEGER NOT NULL,
        produto_nome TEXT NOT NULL,
        quantidade INTEGER NOT NULL,
        preco_unitario REAL NOT NULL,
        subtotal REAL NOT NULL,
        FOREIGN KEY (venda_id) REFERENCES vendas (id)
      );
    `);
    console.log('Banco de dados inicializado com sucesso');
  } catch (error) {
    console.log('Erro ao inicializar banco de dados:', error);
    throw error;
  }
}
