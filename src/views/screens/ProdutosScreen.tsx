import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ProdutoController } from '../../controllers/ProdutoController';
import { Produto } from '../../models/Produto';
import { formatarMoeda } from '../../utils/formatters';
import { colors, styles as gs } from '../../utils/styles';

export type ProdutosStackParamList = {
  ProdutosList: undefined;
  ProdutoForm: { produto?: Produto };
};

type Nav = NativeStackNavigationProp<ProdutosStackParamList, 'ProdutosList'>;

const ctrl = new ProdutoController();

export default function ProdutosScreen() {
  const navigation = useNavigation<Nav>();
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const lista = await ctrl.listarTodos();
      setProdutos(lista);
    } catch (e) {
      console.log('Erro ao listar produtos:', e);
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const confirmarExclusao = (produto: Produto) => {
    Alert.alert(
      'Excluir produto',
      `Deseja excluir "${produto.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await ctrl.excluir(produto.id);
              await carregar();
            } catch (e) {
              console.log('Erro ao excluir produto:', e);
              Alert.alert('Erro', 'Nao foi possivel excluir o produto.');
            }
          },
        },
      ]
    );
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
      <FlatList
        data={produtos}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={localStyles.lista}
        ListEmptyComponent={
          <View style={localStyles.vazio}>
            <Ionicons name='fast-food-outline' size={64} color={colors.border} />
            <Text style={localStyles.vazioTexto}>Nenhum produto cadastrado.</Text>
            <Text style={gs.textoSecundario}>Toque no botao + para adicionar.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={gs.card}
            onPress={() => navigation.navigate('ProdutoForm', { produto: item })}
            activeOpacity={0.8}
          >
            <View style={localStyles.itemRow}>
              <View style={localStyles.itemInfo}>
                <Text style={localStyles.itemNome}>{item.nome}</Text>
                <Text style={gs.textoSecundario}>{item.categoria}</Text>
                <Text style={localStyles.itemPreco}>{formatarMoeda(item.preco)}</Text>
              </View>
              <View style={localStyles.itemDireita}>
                <View
                  style={[
                    localStyles.badgeEstoque,
                    item.estaEmFalta() && localStyles.badgeEstoqueAlerta,
                  ]}
                >
                  <Text
                    style={[
                      localStyles.badgeEstoqueTexto,
                      item.estaEmFalta() && localStyles.badgeEstoqueTextoAlerta,
                    ]}
                  >
                    {item.estoque}
                  </Text>
                  <Text style={localStyles.badgeEstoqueLegenda}>em estoque</Text>
                </View>
                <TouchableOpacity
                  style={localStyles.botaoExcluir}
                  onPress={() => confirmarExclusao(item)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name='trash-outline' size={20} color={colors.danger} />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      <View style={gs.fabContainer}>
        <TouchableOpacity
          style={gs.fab}
          onPress={() => navigation.navigate('ProdutoForm', {})}
          activeOpacity={0.85}
        >
          <Ionicons name='add' size={28} color={colors.textLight} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const localStyles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  lista: {
    paddingBottom: 100,
  },
  vazio: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 8,
  },
  vazioTexto: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemNome: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  itemPreco: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 4,
  },
  itemDireita: {
    alignItems: 'center',
    gap: 8,
  },
  badgeEstoque: {
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeEstoqueAlerta: {
    backgroundColor: '#FFF3E0',
    borderColor: colors.warning,
  },
  badgeEstoqueTexto: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  badgeEstoqueTextoAlerta: {
    color: colors.warning,
  },
  badgeEstoqueLegenda: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  botaoExcluir: {
    padding: 4,
  },
});
