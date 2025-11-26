// screens/PerfilScreen.js ← DESLOGA E VOLTA PRO LOGIN NA HORA

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { logout } from '../storage/db';
import { useNavigation } from '@react-navigation/native';

export default function PerfilScreen() {
  const navigation = useNavigation();

  const sair = () => {
    Alert.alert(
      'Sair da conta',
      'Tem certeza que deseja sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            await logout(); // ← remove o currentUser do AsyncStorage

            // Força voltar pro Login e limpa toda a pilha
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Perfil</Text>

      <TouchableOpacity style={styles.botao} onPress={sair}>
        <Ionicons name="log-out-outline" size={26} color="#fff" />
        <Text style={styles.texto}>Sair da conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  titulo: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 80,
    color: '#2c3e50',
  },
  botao: {
    flexDirection: 'row',
    backgroundColor: '#e74c3c',
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 5,
  },
  texto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    marginLeft: 12,
  },
});