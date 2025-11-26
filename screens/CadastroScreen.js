// screens/CadastroScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { cadastrar, login } from '../storage/db';

export default function CadastroScreen({ navigation, onCadastro }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const handleCadastro = async () => {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Erro', 'Preencha email e senha');
      return;
    }

    try {
      const emailLower = email.trim().toLowerCase();

      // 1. Cadastra o usuário
      await cadastrar({ email: emailLower, senha });

      // 2. Faz login automático (agora com parâmetros separados!)
      const usuarioLogado = await login(emailLower, senha);

      // 3. Atualiza o estado no App.js
      onCadastro(usuarioLogado);

      Alert.alert('Sucesso', 'Conta criada com sucesso! Bem-vindo!', [
        { text: 'OK' }
      ]);

    } catch (err) {
      console.log('Erro no cadastro:', err.message);
      Alert.alert('Erro', err.message || 'Não foi possível criar a conta. Tente outro email.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Criar conta</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />

      <TextInput
        style={styles.input}
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
        autoComplete="password"
      />

      <TouchableOpacity style={styles.botao} onPress={handleCadastro}>
        <Text style={styles.botaoTexto}>Cadastrar</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Já tem conta? Entre aqui</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 48,
    color: '#2c3e50',
  },
  input: {
    backgroundColor: '#f5f5f5',
    padding: 18,
    borderRadius: 14,
    marginBottom: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  botao: {
    backgroundColor: '#0066cc',
    padding: 18,
    borderRadius: 14,
    marginTop: 10,
  },
  botaoTexto: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 18,
  },
  link: {
    marginTop: 28,
    color: '#0066cc',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
});