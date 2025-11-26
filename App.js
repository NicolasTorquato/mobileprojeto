// App.js ← VERSÃO FINAL, 100% FUNCIONANDO

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity, View, Text } from 'react-native';

import LoginScreen from './screens/LoginScreen';
import CadastroScreen from './screens/CadastroScreen';
import HomeScreen from './screens/HomeScreen';
import BuscaScreen from './screens/BuscaScreen';
import DietaScreen from './screens/DietaScreen';
import PerfilScreen from './screens/PerfilScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs({ navigation }) {
  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={() => navigation.navigate('Perfil')} style={{ marginRight: 16 }}>
          <Ionicons name="person-circle" size={38} color="#0066cc" />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: '#0066cc' }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Dietas',
          tabBarIcon: ({ color }) => <Ionicons name="home" size={28} color={color} />,
        }}
      />
      <Tab.Screen
        name="BuscaTab"
        component={BuscaScreen}
        options={{
          tabBarLabel: 'Buscar',
          tabBarIcon: ({ color }) => <Ionicons name="search" size={28} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dbReady, setDbReady] = useState(false);

  // IMPORTA O DB PRIMEIRO, SÓ DEPOIS CARREGA O USUÁRIO
  useEffect(() => {
    let isMounted = true;

    import('./storage/db').then(async (module) => {
      if (!isMounted) return;

      // Agora sim, as funções estão prontas
      const current = await module.getCurrentUser();
      console.log('Usuário carregado:', current);

      setUser(current);
      setDbReady(true);
      setLoading(false);
    });

    return () => { isMounted = false; };
  }, []);

  const handleLogout = async () => {
    const { logout } = await import('./storage/db');
    await logout();
    setUser(null);
  };

  if (loading || !dbReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <Text style={{ fontSize: 18 }}>Carregando...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Main" options={{ headerShown: true, title: 'Minhas Dietas' }}>
              {props => <MainTabs {...props} />}
            </Stack.Screen>
            <Stack.Screen name="Dieta" component={DietaScreen} options={{ headerShown: true }} />
            <Stack.Screen name="Perfil" options={{ headerShown: true, title: 'Perfil' }}>
              {props => <PerfilScreen {...props} onLogout={handleLogout} />}
            </Stack.Screen>
          </>
        ) : (
          <>
            <Stack.Screen name="Login">
              {props => <LoginScreen {...props} onLogin={setUser} />}
            </Stack.Screen>
            <Stack.Screen name="Cadastro">
              {props => <CadastroScreen {...props} onCadastro={setUser} />}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}