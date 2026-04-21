import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { VendaController } from '../../controllers/VendaController';
import { ProdutoController } from '../../controllers/ProdutoController';
import { Produto } from '../../models/Produto';
import { ResumoVendas } from '../../models/VendaDAO';
import { formatarMoeda } from '../../utils/formatters';
import { colors, styles as gs } from '../../utils/styles';

const vendaCtrl = new VendaController();
const produtoCtrl = new ProdutoController();

export default function HomeScreen() {
  const [resumo, setResumo] = useState<ResumoVendas>({
    totalVendas: 0,
    quantidadeVendas: 0,
    ticketMedio: 0,
  });
  const [emFalta, setEmFalta] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const [res, falta] = await Promise.all([
        vendaCtrl.obterResumoDoDia(),
        produtoCtrl.listarEmFalta(),
      ]);
      setResumo(res);
      setEmFalta(falta);
    } catch (e) {
      console.log('Erro ao carregar dashboard:', e);
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  if (carregando) {
    return (
      <View style={[gs.container, localStyles.center]}>
        <ActivityIndicator size='large' color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={gs.container} contentContainerStyle={localStyles.scroll}>
      <View style={localStyles.header}>
        <Text style={localStyles.headerTitulo}>Sabor do Purus</Text>
        <Text style={localStyles.headerSubtitulo}>Painel de hoje</Text>
      </View>

      <View style={localStyles.gridResumo}>
        <View style={[gs.card, localStyles.cardResumo]}>
          <Text style={localStyles.cardResumoValor}>{formatarMoeda(resumo.totalVendas)}</Text>
          <Text style={gs.textoSecundario}>Total do dia</Text>
        </View>
        <View style={[gs.card, localStyles.cardResumo]}>
          <Text style={localStyles.cardResumoValor}>{resumo.quantidadeVendas}</Text>
          <Text style={gs.textoSecundario}>Vendas</Text>
        </View>
        <View style={[gs.card, localStyles.cardResumoFull]}>
          <Text style={localStyles.cardResumoValor}>{formatarMoeda(resumo.ticketMedio)}</Text>
          <Text style={gs.textoSecundario}>Ticket medio</Text>
        </View>
      </View>

      <View style={gs.card}>
        <View style={localStyles.secaoHeader}>
          <Text style={gs.subtitulo}>Estoque em falta</Text>
          {emFalta.length > 0 && (
            <View style={gs.badgeAlerta}>
              <Text style={gs.badgeAlertaTexto}>{emFalta.length}</Text>
            </View>
          )}
        </View>

        {emFalta.length === 0 ? (
          <Text style={[gs.textoSecundario, localStyles.semFalta]}>
            Todos os produtos estao com estoque adequado.
          </Text>
        ) : (
          <FlatList
            data={emFalta}
            keyExtractor={(item) => String(item.id)}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={localStyles.itemFalta}>
                <View style={localStyles.itemFaltaInfo}>
                  <Text style={localStyles.itemFaltaNome}>{item.nome}</Text>
                  <Text style={gs.textoSecundario}>{item.categoria}</Text>
                </View>
                <View style={localStyles.itemFaltaEstoque}>
                  <Text style={localStyles.itemFaltaQtd}>{item.estoque}</Text>
                  <Text style={localStyles.itemFaltaMin}>min: {item.estoqueMinimo}</Text>
                </View>
              </View>
            )}
            ItemSeparatorComponent={() => <View style={gs.separador} />}
          />
        )}
      </View>
    </ScrollView>
  );
}

const localStyles = StyleSheet.create({
  scroll: {
    paddingBottom: 24,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    backgroundColor: colors.primary,
    paddingVertical: 24,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  headerTitulo: {
    color: colors.textLight,
    fontSize: 26,
    fontWeight: 'bold',
  },
  headerSubtitulo: {
    color: colors.textLight,
    fontSize: 14,
    opacity: 0.9,
    marginTop: 4,
  },
  gridResumo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  cardResumo: {
    flex: 1,
    marginHorizontal: 8,
    alignItems: 'center',
    minWidth: 120,
  },
  cardResumoFull: {
    marginHorizontal: 16,
    alignItems: 'center',
    width: '90%',
  },
  cardResumoValor: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
  },
  secaoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  semFalta: {
    textAlign: 'center',
    paddingVertical: 12,
  },
  itemFalta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  itemFaltaInfo: {
    flex: 1,
  },
  itemFaltaNome: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  itemFaltaEstoque: {
    alignItems: 'flex-end',
  },
  itemFaltaQtd: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.danger,
  },
  itemFaltaMin: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
