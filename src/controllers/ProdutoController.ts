import { Produto } from '../models/Produto';
import { ProdutoDAO } from '../models/ProdutoDAO';

export interface ErroValidacao {
  campo: string;
  mensagem: string;
}

// Logica de negocio e validacoes para produtos
export class ProdutoController {
  private dao: ProdutoDAO;

  constructor() {
    this.dao = new ProdutoDAO();
  }

  private validar(dados: {
    nome: string;
    categoria: string;
    preco: number;
    estoque: number;
    estoqueMinimo: number;
  }): ErroValidacao[] {
    const erros: ErroValidacao[] = [];

    if (!dados.nome || dados.nome.trim().length === 0) {
      erros.push({ campo: 'nome', mensagem: 'O nome do produto e obrigatorio.' });
    }

    if (dados.preco <= 0) {
      erros.push({ campo: 'preco', mensagem: 'O preco deve ser maior que zero.' });
    }

    if (dados.estoque < 0) {
      erros.push({ campo: 'estoque', mensagem: 'O estoque nao pode ser negativo.' });
    }

    if (dados.estoqueMinimo < 0) {
      erros.push({ campo: 'estoqueMinimo', mensagem: 'O estoque minimo nao pode ser negativo.' });
    }

    return erros;
  }

  async cadastrar(dados: {
    nome: string;
    categoria: string;
    preco: number;
    estoque: number;
    estoqueMinimo: number;
  }): Promise<{ sucesso: boolean; erros: ErroValidacao[]; id?: number }> {
    const erros = this.validar(dados);
    if (erros.length > 0) {
      return { sucesso: false, erros };
    }

    const agora = new Date().toISOString();
    const id = await this.dao.incluir({
      nome: dados.nome.trim(),
      categoria: dados.categoria.trim() || 'Geral',
      preco: dados.preco,
      estoque: dados.estoque,
      estoqueMinimo: dados.estoqueMinimo,
      criadoEm: agora,
      estaEmFalta: () => dados.estoque <= dados.estoqueMinimo,
    });

    return { sucesso: true, erros: [], id };
  }

  async editar(
    id: number,
    dados: {
      nome: string;
      categoria: string;
      preco: number;
      estoque: number;
      estoqueMinimo: number;
    }
  ): Promise<{ sucesso: boolean; erros: ErroValidacao[] }> {
    const erros = this.validar(dados);
    if (erros.length > 0) {
      return { sucesso: false, erros };
    }

    const existente = await this.dao.obterPorId(id);
    if (!existente) {
      return {
        sucesso: false,
        erros: [{ campo: 'id', mensagem: 'Produto nao encontrado.' }],
      };
    }

    const atualizado = new Produto(
      id,
      dados.nome.trim(),
      dados.categoria.trim() || 'Geral',
      dados.preco,
      dados.estoque,
      dados.estoqueMinimo,
      existente.criadoEm
    );

    await this.dao.alterar(atualizado);
    return { sucesso: true, erros: [] };
  }

  async excluir(id: number): Promise<void> {
    await this.dao.excluir(id);
  }

  async listarTodos(): Promise<Produto[]> {
    return this.dao.obterTodos();
  }

  async obterPorId(id: number): Promise<Produto | null> {
    return this.dao.obterPorId(id);
  }

  async listarEmFalta(): Promise<Produto[]> {
    return this.dao.obterEmFalta();
  }
}
