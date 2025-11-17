import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import BuscaScreen from './screens/BuscaScreen';
import DietaScreen from './screens/DietaScreen';
import PerfilScreen from './screens/PerfilScreen';

import { getCurrentUser } from './storage/db';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#0066cc',
        tabBarInactiveTintColor: '#888',
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Dietas',
          tabBarIcon: ({ color }) => <Ionicons name="home-outline" size={28} color={color} />,
          title: 'Minhas Dietas',
        }}
      />
      <Tab.Screen
        name="BuscaTab"
        component={BuscaScreen}
        options={{
          tabBarLabel: 'Buscar',
          tabBarIcon: ({ color }) => <Ionicons name="search-outline" size={28} color={color} />,
          title: 'Buscar Alimento',
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser().then(u => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  // FUNÇÃO DE LOGOUT QUE O PERFIL VAI CHAMAR
  const fazerLogout = () => {
    setUser(null);
  };

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Dieta" component={DietaScreen} />
            <Stack.Screen name="Perfil">
              {props => <PerfilScreen {...props} fazerLogout={fazerLogout} />}
            </Stack.Screen>
          </>
        ) : (
          <Stack.Screen name="Login">
            {props => <LoginScreen {...props} onLogin={setUser} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}