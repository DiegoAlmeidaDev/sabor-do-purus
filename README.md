# 🍕 Sabor do Purus — Gestão Inteligente de Vendas

<div align="center">
  <img src="./assets/icon.png" alt="Sabor do Purus Logo" width="120" />
  <p align="center">
    <strong>Solução mobile premium para controle de estoque e vendas offline-first.</strong>
  </p>

  ![Expo SDK](https://img.shields.io/badge/Expo-SDK%2054-000020?style=for-the-badge&logo=expo&logoColor=white)
  ![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=black)
  ![SQLite](https://img.shields.io/badge/SQLite-Local%20DB-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
</div>

---

## 📌 Visão Geral

O **Sabor do Purus** é uma solução digital desenvolvida para modernizar a lanchonete homônima em Lábrea/AM. Anteriormente dependente de controles manuais em cadernos, o estabelecimento agora conta com um sistema robusto que elimina erros de caixa, reduz desperdício de insumos e fornece inteligência de dados em tempo real.

Este projeto faz parte da **Extensão Acadêmica** do curso de Programação Para Dispositivos Móveis em Android.

---

## 🚀 Funcionalidades Premium

- 📦 **Gestão de Inventário**: Cadastro completo com categorias, preços dinâmicos e níveis de estoque mínimo.
- 💰 **Ponto de Venda (PDV)**: Fluxo de checkout otimizado com carrinho inteligente e múltiplas formas de pagamento.
- 📉 **Stock Intelligence**: Alertas visuais e automáticos no dashboard para produtos em baixa.
- 📊 **Business Intelligence**: Relatórios detalhados com Top 5 produtos, ticket médio e volume de faturamento por período.
- ☁️ **Sync & Local First**: Totalmente funcional sem internet, garantindo que o negócio nunca pare.

---

## 🛠️ Stack Tecnológica (Nova Geração)

Atualmente operando na fronteira tecnológica do ecossistema Expo:

| Módulo | Versão | Propósito |
| :--- | :--- | :--- |
| **Expo Core** | `SDK 54.0` | Arquitetura de base e runtime |
| **React Native** | `0.81.5` | Engine de interface nativa |
| **Babel Engine** | `55.0` | Transpilação de alta performance |
| **SQLite (Advanced)** | `16.0.10` | Motor de persistência assíncrona |
| **Navigation** | `6.x` | Fluxo de navegação estruturado |
| **UI Icons** | `Ionicons` | Biblioteca de símbolos premium |

---

## 🏗️ Arquitetura MVC Profissional

O sistema foi estruturado seguindo os melhores padrões de engenharia de software para garantir escalabilidade:

```mermaid
graph TD
    V[Views - Screens] --> C[Controllers - Business Logic]
    C --> M[Models - Entities]
    M --> D[Database - SQLite Async]
    D --> S[(Sabor do Purus DB)]
```

---

## 💻 Instalação & Setup

### Requisitos
- Node.js (LTS)
- Dispositivo iOS ou Android com **Expo Go**

### Passos
1. **Clone o repositório:**
   ```bash
   git clone https://github.com/DiegoAlmeidaDev/sabor-do-purus.git
   cd sabor-do-purus
   ```

2. **Instale as dependências:**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Inicie o ecossistema:**
   ```bash
   # Use --lan para dispositivos físicos no mesmo Wi-Fi
   npx expo start --lan
   ```

---

## 👤 Desenvolvedor

**Diego Almeida** (DiegoAlmeidaDev)
*Estudioso de Desenvolvimento Mobile & Arquitetura de Sistemas*

---

<div align="center">
  <sub>Desenvolvido com ❤️ para a comunidade de Lábrea/AM.</sub>
</div>
