import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { VendaController, ItemCarrinho } from '../../controllers/VendaController';
import { ProdutoController } from '../../controllers/ProdutoController';
import { Produto } from '../../models/Produto';
import { FormaPagamento } from '../../models/Venda';
import { formatarMoeda } from '../../utils/formatters';
import { colors, styles as gs } from '../../utils/styles';

const vendaCtrl = new VendaController();
const produtoCtrl = new ProdutoController();

const FORMAS: { valor: FormaPagamento; rotulo: string }[] = [
  { valor: 'dinheiro', rotulo: 'Dinheiro' },
  { valor: 'pix', rotulo: 'PIX' },
  { valor: 'debito', rotulo: 'Debito' },
  { valor: 'credito', rotulo: 'Credito' },
];

export default function NovaVendaScreen() {
  const navigation = useNavigation();
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('dinheiro');
  const [modalAberto, setModalAberto] = useState(false);
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null);
  const [quantidade, setQuantidade] = useState('1');
  const [finalizando, setFinalizando] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarProdutos();
  }, []);

  const carregarProdutos = async () => {
    setCarregando(true);
    try {
      const lista = await produtoCtrl.listarTodos();
      setProdutos(lista.filter((p) => p.estoque > 0));
    } catch (e) {
      console.log('Erro ao carregar produtos:', e);
    } finally {
      setCarregando(false);
    }
  };

  const abrirModalQuantidade = (produto: Produto) => {
    setProdutoSelecionado(produto);
    setQuantidade('1');
    setModalAberto(true);
  };

  const adicionarAoCarrinho = () => {
    if (!produtoSelecionado) return;
    const qtd = parseInt(quantidade, 10);
    if (!qtd || qtd <= 0) {
      Alert.alert('Quantidade invalida', 'Informe uma quantidade maior que zero.');
      return;
    }

    setCarrinho((prev) => {
      const existente = prev.findIndex((i) => i.produtoId === produtoSelecionado.id);
      if (existente >= 0) {
        const copia = [...prev];
        copia[existente] = { ...copia[existente], quantidade: copia[existente].quantidade + qtd };
        return copia;
      }
      return [
        ...prev,
        {
          produtoId: produtoSelecionado.id,
          produtoNome: produtoSelecionado.nome,
          quantidade: qtd,
          precoUnitario: produtoSelecionado.preco,
        },
      ];
    });
    setModalAberto(false);
  };

  const removerDoCarrinho = (produtoId: number) => {
    setCarrinho((prev) => prev.filter((i) => i.produtoId !== produtoId));
  };

  const total = vendaCtrl.calcularTotal(carrinho);

  const finalizarVenda = async () => {
    if (carrinho.length === 0) {
      Alert.alert('Carrinho vazio', 'Adicione ao menos um produto.');
      return;
    }

    setFinalizando(true);
    try {
      const resultado = await vendaCtrl.finalizarVenda(carrinho, formaPagamento);
      if (resultado.sucesso) {
        Alert.alert('Venda registrada!', `Total: ${formatarMoeda(total)}`, [
          {
            text: 'OK',
            onPress: () => {
              setCarrinho([]);
              navigation.goBack();
            },
          },
        ]);
      } else {
        Alert.alert('Nao foi possivel registrar', resultado.mensagem);
      }
    } catch (e) {
      console.log('Erro ao finalizar venda:', e);
      Alert.alert('Erro', 'Nao foi possivel registrar a venda.');
    } finally {
      setFinalizando(false);
    }
  };

  if (carregando) {
    return (
      <View style={[gs.container, localStyles.center]}>
        <ActivityIndicator size='large' color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={gs.container}>
      <ScrollView contentContainerStyle={localStyles.scroll}>
        <Text style={localStyles.secaoTitulo}>Produtos disponiveis</Text>

        {produtos.length === 0 ? (
          <View style={gs.card}>
            <Text style={gs.textoSecundario}>Nenhum produto com estoque disponivel.</Text>
          </View>
        ) : (
          <FlatList
            data={produtos}
            keyExtractor={(item) => String(item.id)}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={gs.card}
                onPress={() => abrirModalQuantidade(item)}
                activeOpacity={0.8}
              >
                <View style={localStyles.produtoRow}>
                  <View style={localStyles.produtoInfo}>
                    <Text style={localStyles.produtoNome}>{item.nome}</Text>
                    <Text style={gs.textoSecundario}>{item.categoria}</Text>
                  </View>
                  <View style={localStyles.produtoDireita}>
                    <Text style={localStyles.produtoPreco}>{formatarMoeda(item.preco)}</Text>
                    <Text style={localStyles.produtoEstoque}>estoque: {item.estoque}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
        )}

        {carrinho.length > 0 && (
          <View style={gs.card}>
            <Text style={localStyles.secaoTitulo}>Carrinho</Text>
            {carrinho.map((item) => (
              <View key={item.produtoId} style={localStyles.carrinhoItem}>
                <View style={localStyles.carrinhoItemInfo}>
                  <Text style={localStyles.carrinhoItemNome}>{item.produtoNome}</Text>
                  <Text style={gs.textoSecundario}>
                    {item.quantidade} x {formatarMoeda(item.precoUnitario)}
                  </Text>
                </View>
                <View style={localStyles.carrinhoItemDireita}>
                  <Text style={localStyles.carrinhoItemSubtotal}>
                    {formatarMoeda(item.quantidade * item.precoUnitario)}
                  </Text>
                  <TouchableOpacity onPress={() => removerDoCarrinho(item.produtoId)}>
                    <Ionicons name='close-circle' size={22} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
            <View style={gs.separador} />
            <View style={localStyles.totalRow}>
              <Text style={localStyles.totalLabel}>Total</Text>
              <Text style={localStyles.totalValor}>{formatarMoeda(total)}</Text>
            </View>
          </View>
        )}

        <Text style={localStyles.secaoTitulo}>Forma de pagamento</Text>
        <View style={localStyles.formasWrap}>
          {FORMAS.map((f) => (
            <TouchableOpacity
              key={f.valor}
              style={[
                localStyles.chipForma,
                formaPagamento === f.valor && localStyles.chipFormaSelecionado,
              ]}
              onPress={() => setFormaPagamento(f.valor)}
            >
              <Text
                style={[
                  localStyles.chipFormaTexto,
                  formaPagamento === f.valor && localStyles.chipFormaTextoSelecionado,
                ]}
              >
                {f.rotulo}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={localStyles.rodape}>
        <Text style={localStyles.rodapeTotal}>{formatarMoeda(total)}</Text>
        <TouchableOpacity
          style={[
            localStyles.botaoFinalizar,
            (finalizando || carrinho.length === 0) && localStyles.botaoDesabilitado,
          ]}
          onPress={finalizarVenda}
          disabled={finalizando || carrinho.length === 0}
        >
          <Text style={gs.botaoPrimarioTexto}>
            {finalizando ? 'Registrando...' : 'Finalizar venda'}
          </Text>
        </TouchableOpacity>
      </View>

      <Modal visible={modalAberto} transparent animationType='slide'>
        <View style={localStyles.modalOverlay}>
          <View style={localStyles.modalBox}>
            <Text style={localStyles.modalTitulo}>
              {produtoSelecionado?.nome}
            </Text>
            <Text style={gs.textoSecundario}>
              Preco: {produtoSelecionado ? formatarMoeda(produtoSelecionado.preco) : ''}
            </Text>
            <Text style={[gs.textoSecundario, { marginBottom: 12 }]}>
              Estoque: {produtoSelecionado?.estoque}
            </Text>
            <Text style={gs.label}>Quantidade</Text>
            <TextInput
              style={gs.input}
              value={quantidade}
              onChangeText={setQuantidade}
              keyboardType='number-pad'
              selectTextOnFocus
            />
            <View style={localStyles.modalBotoes}>
              <TouchableOpacity
                style={localStyles.modalBotaoCancelar}
                onPress={() => setModalAberto(false)}
              >
                <Text style={localStyles.modalBotaoCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={localStyles.modalBotaoAdicionar} onPress={adicionarAoCarrinho}>
                <Text style={gs.botaoPrimarioTexto}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const localStyles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 120 },
  secaoTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 4,
  },
  produtoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  produtoInfo: { flex: 1 },
  produtoNome: { fontSize: 15, fontWeight: '600', color: colors.text },
  produtoDireita: { alignItems: 'flex-end' },
  produtoPreco: { fontSize: 15, fontWeight: 'bold', color: colors.primary },
  produtoEstoque: { fontSize: 12, color: colors.textSecondary },
  carrinhoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  carrinhoItemInfo: { flex: 1 },
  carrinhoItemNome: { fontSize: 14, fontWeight: '600', color: colors.text },
  carrinhoItemDireita: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  carrinhoItemSubtotal: { fontSize: 14, fontWeight: 'bold', color: colors.primary },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  totalValor: { fontSize: 20, fontWeight: 'bold', color: colors.primary },
  formasWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  chipForma: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.surface,
  },
  chipFormaSelecionado: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipFormaTexto: { fontSize: 14, color: colors.text },
  chipFormaTextoSelecionado: { color: colors.textLight, fontWeight: '600' },
  rodape: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  rodapeTotal: { fontSize: 22, fontWeight: 'bold', color: colors.primary },
  botaoFinalizar: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  botaoDesabilitado: { opacity: 0.5 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
  },
  modalTitulo: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginBottom: 4 },
  modalBotoes: { flexDirection: 'row', gap: 12, marginTop: 8 },
  modalBotaoCancelar: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalBotaoCancelarTexto: { fontSize: 15, color: colors.textSecondary },
  modalBotaoAdicionar: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
});
