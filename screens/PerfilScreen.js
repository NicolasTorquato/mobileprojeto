import React from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { logout } from '../storage/db';

export default function PerfilScreen({ fazerLogout }) {
  const sair = async () => {
    Alert.alert(
      'Sair da conta',
      'Tem certeza que quer sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            await logout();        // limpa o AsyncStorage
            fazerLogout();         // avisa o App.js que o user saiu
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={s.container}>
      <Text style={s.titulo}>Perfil</Text>
      <TouchableOpacity style={s.botao} onPress={sair}>
        <Text style={s.textoBotao}>Sair da conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', justifyContent: 'center', padding: 30 },
  titulo: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 60, color: '#2c3e50' },
  botao: { backgroundColor: '#e74c3c', padding: 20, borderRadius: 16, alignItems: 'center' },
  textoBotao: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
});