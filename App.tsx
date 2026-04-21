import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import { initDatabase } from './src/database/initDatabase';
import HomeScreen from './src/views/screens/HomeScreen';
import ProdutosScreen from './src/views/screens/ProdutosScreen';
import ProdutoFormScreen from './src/views/screens/ProdutoFormScreen';
import NovaVendaScreen from './src/views/screens/NovaVendaScreen';
import RelatoriosScreen from './src/views/screens/RelatoriosScreen';
import { colors } from './src/utils/styles';
import { Produto } from './src/models/Produto';

// Tipos das stacks de navegacao
type ProdutosStackParamList = {
  ProdutosList: undefined;
  ProdutoForm: { produto?: Produto };
};

type VendasStackParamList = {
  VendasHome: undefined;
  NovaVenda: undefined;
};

type TabParamList = {
  Inicio: undefined;
  Vendas: undefined;
  Produtos: undefined;
  Relatorios: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();
const ProdutosStack = createNativeStackNavigator<ProdutosStackParamList>();
const VendasStack = createNativeStackNavigator<VendasStackParamList>();

function VendasHomeScreen({ navigation }: { navigation: any }) {
  return (
    <View style={localStyles.vendasHome}>
      <Ionicons name='receipt-outline' size={72} color={colors.border} />
      <Text style={localStyles.vendasHomeTexto}>Registrar nova venda</Text>
      <Text style={localStyles.vendasHomeSubtexto}>
        Toque no botao abaixo para iniciar uma nova venda
      </Text>
      <View style={{ height: 24 }} />
      <View
        style={localStyles.botaoNovaVenda}
        // @ts-ignore - TouchableOpacity nao precisa de estilo aqui
      >
        <Text
          style={localStyles.botaoNovaVendaTexto}
          onPress={() => navigation.navigate('NovaVenda')}
        >
          Nova venda
        </Text>
      </View>
    </View>
  );
}

function ProdutosNavigator() {
  return (
    <ProdutosStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.textLight,
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <ProdutosStack.Screen
        name='ProdutosList'
        component={ProdutosScreen}
        options={{ title: 'Produtos' }}
      />
      <ProdutosStack.Screen
        name='ProdutoForm'
        component={ProdutoFormScreen}
        options={{ title: 'Produto' }}
      />
    </ProdutosStack.Navigator>
  );
}

function VendasNavigator() {
  return (
    <VendasStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.textLight,
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <VendasStack.Screen
        name='VendasHome'
        component={VendasHomeScreen}
        options={{ title: 'Vendas' }}
      />
      <VendasStack.Screen
        name='NovaVenda'
        component={NovaVendaScreen}
        options={{ title: 'Nova Venda' }}
      />
    </VendasStack.Navigator>
  );
}

export default function App() {
  useEffect(() => {
    initDatabase().catch((e) => console.log('Erro ao inicializar banco:', e));
  }, []);

  return (
    <NavigationContainer>
      <StatusBar style='light' />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.textLight,
          headerTitleStyle: { fontWeight: 'bold' },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarStyle: { borderTopColor: colors.border },
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap = 'home';

            if (route.name === 'Inicio') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Vendas') {
              iconName = focused ? 'receipt' : 'receipt-outline';
            } else if (route.name === 'Produtos') {
              iconName = focused ? 'fast-food' : 'fast-food-outline';
            } else if (route.name === 'Relatorios') {
              iconName = focused ? 'bar-chart' : 'bar-chart-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name='Inicio'
          component={HomeScreen}
          options={{ title: 'Inicio', headerTitle: 'Sabor do Purus' }}
        />
        <Tab.Screen
          name='Vendas'
          component={VendasNavigator}
          options={{ title: 'Vendas', headerShown: false }}
        />
        <Tab.Screen
          name='Produtos'
          component={ProdutosNavigator}
          options={{ title: 'Produtos', headerShown: false }}
        />
        <Tab.Screen
          name='Relatorios'
          component={RelatoriosScreen}
          options={{ title: 'Relatorios', headerTitle: 'Relatorios' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const localStyles = StyleSheet.create({
  vendasHome: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: 32,
  },
  vendasHomeTexto: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 16,
    textAlign: 'center',
  },
  vendasHomeSubtexto: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
  botaoNovaVenda: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 40,
  },
  botaoNovaVendaTexto: {
    color: colors.textLight,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
