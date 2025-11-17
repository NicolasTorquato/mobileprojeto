import React, { useEffect, useState, useLayoutEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getDietas, criarDieta } from '../storage/db';

export default function HomeScreen({ navigation }) {
  const [dietas, setDietas] = useState([]);
  const [novaDieta, setNovaDieta] = useState('');

  const carregarDietas = async () => {
    const d = await getDietas();
    setDietas(d);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', carregarDietas);
    carregarDietas();
    return unsubscribe;
  }, [navigation]);

  // BOTÃO DE PERFIL NO HEADER
  useLayoutEffect(() => {
  navigation.setOptions({
    headerRight: () => (
      <TouchableOpacity
        onPress={() => navigation.navigate('Perfil')}
        style={{ marginRight: 16 }}
      >
        <Ionicons name="person-circle" size={36} color="#0066cc" />
      </TouchableOpacity>
    ),
  });
}, [navigation]);

  const criar = async () => {
    if (!novaDieta.trim()) return;
    await criarDieta(novaDieta.trim());
    setNovaDieta('');
    carregarDietas();
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>Minhas Dietas</Text>

      <View style={s.criarContainer}>
        <TextInput
          style={s.input}
          placeholder="Nome da nova dieta"
          value={novaDieta}
          onChangeText={setNovaDieta}
          onSubmitEditing={criar}
        />
        <TouchableOpacity style={s.btnCriar} onPress={criar}>
          <Text style={s.btnText}>Criar</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={dietas}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={s.dietaCard}
            onPress={() => navigation.navigate('Dieta', { dieta: item })}
          >
            <Text style={s.dietaNome}>{item.nome}</Text>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={s.vazio}>Nenhuma dieta criada ainda</Text>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 16 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2c3e50', marginBottom: 20 },
  criarContainer: { flexDirection: 'row', marginBottom: 20 },
  input: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 12, fontSize: 16 },
  btnCriar: { backgroundColor: '#0066cc', padding: 16, borderRadius: 12, justifyContent: 'center', marginLeft: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  dietaCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 16,
    marginVertical: 6,
    elevation: 3,
  },
  dietaNome: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  vazio: { textAlign: 'center', color: '#999', fontSize: 16, marginTop: 60 },
});