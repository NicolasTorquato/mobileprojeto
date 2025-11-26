// screens/HomeScreen.js ← VERSÃO FINAL SEM EXCLUSÃO DE DIETA

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getDietas, salvarDieta } from '../storage/db';

export default function HomeScreen({ navigation }) {
  const [dietas, setDietas] = useState([]);
  const [nome, setNome] = useState('');

  const carregarDietas = async () => {
    const lista = await getDietas();
    setDietas(lista);
  };

  useEffect(() => {
    carregarDietas();
    const unsubscribe = navigation.addListener('focus', carregarDietas);
    return unsubscribe;
  }, [navigation]);

  const criarDieta = async () => {
    if (!nome.trim()) {
      Alert.alert('Atenção', 'Digite um nome para a dieta');
      return;
    }

    const novaDieta = {
      id: Date.now().toString(),
      nome: nome.trim(),
      refeicoes: {},
      criadoEm: new Date().toISOString(),
    };

    await salvarDieta(novaDieta);
    setNome('');
    carregarDietas();
    navigation.navigate('Dieta', { dietaId: novaDieta.id });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate('Dieta', { dietaId: item.id })}
    >
      <Text style={styles.nomeDieta}>{item.nome}</Text>
      <Ionicons name="chevron-forward" size={26} color="#666" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.novaDieta}>
        <TextInput
          style={styles.input}
          placeholder="Nome da nova dieta"
          value={nome}
          onChangeText={setNome}
          onSubmitEditing={criarDieta}
        />
        <TouchableOpacity style={styles.btnCriar} onPress={criarDieta}>
          <Text style={styles.btnCriarTexto}>Criar</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={dietas}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.empty}>Nenhuma dieta criada ainda</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 16 },
  novaDieta: { flexDirection: 'row', marginBottom: 20 },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginRight: 10,
    fontSize: 16,
  },
  btnCriar: {
    backgroundColor: '#0066cc',
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
  },
  btnCriarTexto: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  item: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 3,
  },
  nomeDieta: { fontSize: 18, fontWeight: '500' },
  empty: { textAlign: 'center', marginTop: 60, fontSize: 17, color: '#888' },
});