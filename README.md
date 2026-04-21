# Sabor do Purus

App mobile de controle de vendas e estoque desenvolvido para a Lanchonete Sabor do Purus, trabalho de extensao academica do curso de Programacao Para Dispositivos Moveis em Android.

## Contexto

A Lanchonete Sabor do Purus e um estabelecimento ficticio localizado em Labrea/AM. O controle de vendas e estoque era feito manualmente em caderno, o que gerava:

- Erros de caixa por falta de controle preciso
- Desperdicio de insumos por nao saber o estoque real
- Dificuldade em identificar os produtos mais vendidos
- Impossibilidade de gerar relatorios gerenciais

Este aplicativo resolve esses problemas oferecendo uma solucao digital simples, offline-first e de facil uso.

## Funcionalidades

- **Cadastro de produtos**: nome, categoria, preco, estoque inicial e estoque minimo configuravel
- **Registro de vendas**: selecao de produtos, carrinho com subtotais, escolha de forma de pagamento
- **Controle automatico de estoque**: ao finalizar uma venda, o estoque e decrementado automaticamente via transacao atomica no SQLite
- **Relatorios gerenciais**: resumo do mes, top 5 produtos mais vendidos, vendas por forma de pagamento com grafico de barras
- **Alertas de estoque baixo**: dashboard exibe produtos com estoque igual ou abaixo do minimo configurado
- **Painel do dia**: total vendido, quantidade de vendas e ticket medio do dia atual

## Tecnologias

| Tecnologia | Versao | Finalidade |
|---|---|---|
| Expo | 49 | Plataforma de desenvolvimento |
| React Native | 0.72 | Framework de UI mobile |
| TypeScript | 5.x | Tipagem estatica |
| expo-sqlite | 11.x | Banco de dados local offline |
| React Navigation | 6.x | Navegacao entre telas |
| @expo/vector-icons | 13.x | Icones (Ionicons) |
| jest-expo | 49.x | Testes unitarios |

## Arquitetura MVC

O projeto segue o padrao Model-View-Controller:

```
Model (src/models/)
  Produto, Venda, ItemVenda    -- classes de dominio
  ProdutoDAO, VendaDAO         -- acesso ao banco SQLite

Controller (src/controllers/)
  ProdutoController            -- validacoes e regras de negocio para produtos
  VendaController              -- calculo de totais, validacao de estoque, resumos

View (src/views/screens/)
  HomeScreen                   -- dashboard
  ProdutosScreen               -- listagem de produtos
  ProdutoFormScreen            -- cadastro e edicao
  NovaVendaScreen              -- registro de venda
  RelatoriosScreen             -- relatorios do mes
```

A camada `database/` e transversal: fornece a instancia SQLite (singleton) e cria as tabelas na inicializacao do app.

## Instalacao e execucao

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar o servidor de desenvolvimento
npx expo start
```

Leia o QR Code com o app Expo Go (Android/iOS) ou pressione:
- `a` para abrir no emulador Android
- `i` para abrir no simulador iOS

## Estrutura de pastas

```
sabor-do-purus/
├── App.tsx                        Raiz do app, navegacao e initDatabase
├── app.json                       Configuracoes do Expo
├── package.json
├── tsconfig.json
├── babel.config.js
├── __tests__/
│   ├── formatters.test.ts
│   └── Produto.test.ts
└── src/
    ├── database/
    │   ├── DatabaseInstance.ts    Singleton do banco SQLite
    │   └── initDatabase.ts       Criacao das tabelas
    ├── models/
    │   ├── Produto.ts
    │   ├── Venda.ts
    │   ├── ItemVenda.ts
    │   ├── ProdutoDAO.ts
    │   └── VendaDAO.ts
    ├── controllers/
    │   ├── ProdutoController.ts
    │   └── VendaController.ts
    ├── utils/
    │   ├── formatters.ts          Formatacao de moeda, datas e formas de pagamento
    │   └── styles.ts             Paleta de cores e estilos globais
    └── views/
        └── screens/
            ├── HomeScreen.tsx
            ├── ProdutosScreen.tsx
            ├── ProdutoFormScreen.tsx
            ├── NovaVendaScreen.tsx
            └── RelatoriosScreen.tsx
```

## Scripts disponíveis

| Script | Descricao |
|---|---|
| `npm start` | Inicia o servidor Expo |
| `npm run android` | Abre no emulador Android |
| `npm run ios` | Abre no simulador iOS |
| `npm run web` | Abre no navegador |
| `npm test` | Executa os testes unitarios |

## Autor

**Diego Almeida**
Trabalho de Extensao Academica - Programacao Para Dispositivos Moveis em Android
