import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ProdutoController } from '../../controllers/ProdutoController';
import { Produto } from '../../models/Produto';
import { colors, styles as gs } from '../../utils/styles';

type ParamList = {
  ProdutoForm: { produto?: Produto };
};

type Nav = NativeStackNavigationProp<ParamList, 'ProdutoForm'>;
type Rota = RouteProp<ParamList, 'ProdutoForm'>;

const ctrl = new ProdutoController();

const CATEGORIAS = ['Lanches', 'Bebidas', 'Porcoes', 'Doces', 'Outros', 'Geral'];

export default function ProdutoFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rota>();
  const produtoExistente = route.params?.produto;

  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('Geral');
  const [preco, setPreco] = useState('');
  const [estoque, setEstoque] = useState('0');
  const [estoqueMinimo, setEstoqueMinimo] = useState('5');
  const [salvando, setSalvando] = useState(false);

  const editando = !!produtoExistente;

  useEffect(() => {
    if (produtoExistente) {
      setNome(produtoExistente.nome);
      setCategoria(produtoExistente.categoria);
      setPreco(String(produtoExistente.preco));
      setEstoque(String(produtoExistente.estoque));
      setEstoqueMinimo(String(produtoExistente.estoqueMinimo));
    }

    navigation.setOptions({
      title: produtoExistente ? 'Editar Produto' : 'Novo Produto',
    });
  }, [produtoExistente, navigation]);

  const salvar = async () => {
    setSalvando(true);
    try {
      const dados = {
        nome,
        categoria,
        preco: parseFloat(preco.replace(',', '.')),
        estoque: parseInt(estoque, 10) || 0,
        estoqueMinimo: parseInt(estoqueMinimo, 10) || 0,
      };

      if (editando && produtoExistente) {
        const resultado = await ctrl.editar(produtoExistente.id, dados);
        if (!resultado.sucesso) {
          Alert.alert('Campos invalidos', resultado.erros.map((e) => e.mensagem).join('\n'));
          return;
        }
      } else {
        const resultado = await ctrl.cadastrar(dados);
        if (!resultado.sucesso) {
          Alert.alert('Campos invalidos', resultado.erros.map((e) => e.mensagem).join('\n'));
          return;
        }
      }

      navigation.goBack();
    } catch (e) {
      console.log('Erro ao salvar produto:', e);
      Alert.alert('Erro', 'Nao foi possivel salvar o produto. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={gs.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={localStyles.scroll}>
        <View style={localStyles.formulario}>
          <Text style={gs.label}>Nome do produto *</Text>
          <TextInput
            style={gs.input}
            value={nome}
            onChangeText={setNome}
            placeholder='Ex: X-Burguer, Suco de Acai...'
            placeholderTextColor={colors.textSecondary}
            maxLength={100}
          />

          <Text style={gs.label}>Categoria</Text>
          <View style={localStyles.categoriasWrap}>
            {CATEGORIAS.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  localStyles.chipCategoria,
                  categoria === cat && localStyles.chipCategoriaSelecionado,
                ]}
                onPress={() => setCategoria(cat)}
              >
                <Text
                  style={[
                    localStyles.chipCategoriaTexto,
                    categoria === cat && localStyles.chipCategoriaTextoSelecionado,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={gs.label}>Preco (R$) *</Text>
          <TextInput
            style={gs.input}
            value={preco}
            onChangeText={setPreco}
            placeholder='0,00'
            placeholderTextColor={colors.textSecondary}
            keyboardType='decimal-pad'
          />

          <Text style={gs.label}>Estoque inicial</Text>
          <TextInput
            style={gs.input}
            value={estoque}
            onChangeText={setEstoque}
            placeholder='0'
            placeholderTextColor={colors.textSecondary}
            keyboardType='number-pad'
          />

          <Text style={gs.label}>Estoque minimo (alerta)</Text>
          <TextInput
            style={gs.input}
            value={estoqueMinimo}
            onChangeText={setEstoqueMinimo}
            placeholder='5'
            placeholderTextColor={colors.textSecondary}
            keyboardType='number-pad'
          />
        </View>

        <TouchableOpacity
          style={[gs.botaoPrimario, salvando && localStyles.botaoDesabilitado]}
          onPress={salvar}
          disabled={salvando}
        >
          <Text style={gs.botaoPrimarioTexto}>
            {salvando ? 'Salvando...' : editando ? 'Salvar alteracoes' : 'Cadastrar produto'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const localStyles = StyleSheet.create({
  scroll: {
    paddingBottom: 40,
  },
  formulario: {
    padding: 16,
  },
  categoriasWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chipCategoria: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: colors.surface,
  },
  chipCategoriaSelecionado: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipCategoriaTexto: {
    fontSize: 13,
    color: colors.text,
  },
  chipCategoriaTextoSelecionado: {
    color: colors.textLight,
    fontWeight: '600',
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
});
