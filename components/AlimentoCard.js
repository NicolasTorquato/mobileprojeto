import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

export default function AlimentoCard({ alimento }) {
  const { name, quantidade, nutrients, image } = alimento;

  return (
    <View style={s.card}>
      <Image source={{ uri: image || 'https://via.placeholder.com/80' }} style={s.imagem} />
      <View style={s.info}>
        <Text style={s.nome}>{name}</Text>
        <Text style={s.quantidade}>{quantidade}g</Text>
        <Text style={s.macros}>
          {nutrients.kcal.toFixed(0)} kcal • {nutrients.proteina.toFixed(1)}g P • {nutrients.carboidratos.toFixed(1)}g C • {nutrients.gordura.toFixed(1)}g G
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  imagem: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 14,
  },
  info: { flex: 1, justifyContent: 'center' },
  nome: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
  quantidade: { fontSize: 14, color: '#0066cc', fontWeight: '600', marginTop: 2 },
  macros: { fontSize: 13, color: '#666', marginTop: 4 },
});