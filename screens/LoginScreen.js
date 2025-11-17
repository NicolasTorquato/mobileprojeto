import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { login, register } from '../storage/db';

export default function LoginScreen({ navigation, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  const handleAuth = async () => {
    if (!email || !password) return Alert.alert('Preencha tudo');
    try {
      const user = isRegister ? await register(email, password) : await login(email, password);
      onLogin(user);
    } catch (e) {
      Alert.alert('Erro', e.message);
    }
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>{isRegister ? 'Criar Conta' : 'Bem-vindo'}</Text>
      <TextInput style={s.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <TextInput style={s.input} placeholder="Senha" value={password} onChangeText={setPassword} secureTextEntry />
      <TouchableOpacity style={s.btn} onPress={handleAuth}>
        <Text style={s.btnText}>{isRegister ? 'Cadastrar' : 'Entrar'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setIsRegister(!isRegister)}>
        <Text style={s.link}>{isRegister ? 'Já tem conta? Entrar' : 'Não tem conta? Cadastrar'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 40, color: '#0066cc' },
  input: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 15, fontSize: 16 },
  btn: { backgroundColor: '#0066cc', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  link: { textAlign: 'center', marginTop: 20, color: '#0066cc', fontWeight: '600' },
});