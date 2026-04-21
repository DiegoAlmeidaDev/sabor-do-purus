import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { VendaController } from '../../controllers/VendaController';
import { ResumoVendas, ProdutoMaisVendido, VendasPorFormaPagamento } from '../../models/VendaDAO';
import { formatarMoeda, formatarFormaPagamento } from '../../utils/formatters';
import { colors, styles as gs } from '../../utils/styles';

const ctrl = new VendaController();

export default function RelatoriosScreen() {
  const [resumo, setResumo] = useState<ResumoVendas>({
    totalVendas: 0,
    quantidadeVendas: 0,
    ticketMedio: 0,
  });
  const [maisVendidos, setMaisVendidos] = useState<ProdutoMaisVendido[]>([]);
  const [porForma, setPorForma] = useState<VendasPorFormaPagamento[]>([]);
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const [res, mv, pf] = await Promise.all([
        ctrl.obterResumoDoMes(),
        ctrl.obterProdutosMaisVendidosDoMes(),
        ctrl.obterVendasPorFormaPagamentoDoMes(),
      ]);
      setResumo(res);
      setMaisVendidos(mv);
      setPorForma(pf);
    } catch (e) {
      console.log('Erro ao carregar relatorios:', e);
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

  const mesAtual = new Date().toLocaleString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <ScrollView style={gs.container} contentContainerStyle={localStyles.scroll}>
      <View style={localStyles.header}>
        <Text style={localStyles.headerTitulo}>Relatorios</Text>
        <Text style={localStyles.headerSubtitulo}>{mesAtual}</Text>
      </View>

      <View style={gs.card}>
        <Text style={gs.subtitulo}>Resumo do mes</Text>
        <View style={gs.separador} />
        <View style={localStyles.linhaResumo}>
          <Text style={gs.textoSecundario}>Total em vendas</Text>
          <Text style={localStyles.valorDestaque}>{formatarMoeda(resumo.totalVendas)}</Text>
        </View>
        <View style={localStyles.linhaResumo}>
          <Text style={gs.textoSecundario}>Numero de vendas</Text>
          <Text style={localStyles.valorDestaque}>{resumo.quantidadeVendas}</Text>
        </View>
        <View style={localStyles.linhaResumo}>
          <Text style={gs.textoSecundario}>Ticket medio</Text>
          <Text style={localStyles.valorDestaque}>{formatarMoeda(resumo.ticketMedio)}</Text>
        </View>
      </View>

      <View style={gs.card}>
        <Text style={gs.subtitulo}>Top 5 produtos mais vendidos</Text>
        <View style={gs.separador} />
        {maisVendidos.length === 0 ? (
          <Text style={gs.textoSecundario}>Nenhuma venda registrada neste mes.</Text>
        ) : (
          maisVendidos.map((item, index) => (
            <View key={item.produtoNome} style={localStyles.itemRanking}>
              <View style={localStyles.rankingNumero}>
                <Text style={localStyles.rankingNumeroTexto}>{index + 1}</Text>
              </View>
              <View style={localStyles.rankingInfo}>
                <Text style={localStyles.rankingNome}>{item.produtoNome}</Text>
                <Text style={gs.textoSecundario}>{item.totalQuantidade} unidades vendidas</Text>
              </View>
              <Text style={localStyles.rankingReceita}>{formatarMoeda(item.totalReceita)}</Text>
            </View>
          ))
        )}
      </View>

      <View style={gs.card}>
        <Text style={gs.subtitulo}>Vendas por forma de pagamento</Text>
        <View style={gs.separador} />
        {porForma.length === 0 ? (
          <Text style={gs.textoSecundario}>Nenhuma venda registrada neste mes.</Text>
        ) : (
          porForma.map((item) => {
            const percentual =
              resumo.totalVendas > 0 ? (item.total / resumo.totalVendas) * 100 : 0;
            return (
              <View key={item.formaPagamento} style={localStyles.itemForma}>
                <View style={localStyles.formaHeader}>
                  <Text style={localStyles.formaNome}>
                    {formatarFormaPagamento(item.formaPagamento)}
                  </Text>
                  <Text style={localStyles.formaValor}>{formatarMoeda(item.total)}</Text>
                </View>
                <View style={localStyles.barraFundo}>
                  <View
                    style={[localStyles.barraPreenchimento, { width: `${percentual}%` }]}
                  />
                </View>
                <Text style={[gs.textoSecundario, { textAlign: 'right', fontSize: 12 }]}>
                  {item.quantidade} venda{item.quantidade !== 1 ? 's' : ''} - {percentual.toFixed(1)}%
                </Text>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const localStyles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 32 },
  header: {
    backgroundColor: colors.primary,
    paddingVertical: 24,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  headerTitulo: { color: colors.textLight, fontSize: 26, fontWeight: 'bold' },
  headerSubtitulo: { color: colors.textLight, fontSize: 14, opacity: 0.9, marginTop: 4 },
  linhaResumo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  valorDestaque: { fontSize: 16, fontWeight: 'bold', color: colors.primary },
  itemRanking: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  rankingNumero: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankingNumeroTexto: { color: colors.textLight, fontWeight: 'bold', fontSize: 13 },
  rankingInfo: { flex: 1 },
  rankingNome: { fontSize: 14, fontWeight: '600', color: colors.text },
  rankingReceita: { fontSize: 14, fontWeight: 'bold', color: colors.primary },
  itemForma: { marginVertical: 6 },
  formaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  formaNome: { fontSize: 14, fontWeight: '600', color: colors.text },
  formaValor: { fontSize: 14, fontWeight: 'bold', color: colors.primary },
  barraFundo: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    marginBottom: 2,
    overflow: 'hidden',
  },
  barraPreenchimento: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
});
