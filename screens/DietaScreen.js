// screens/DietaScreen.js ← VERSÃO FINAL QUE FUNCIONA SEMPRE

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, StyleSheet } from 'react-native';
import { getDietaPorId, atualizarDieta } from '../storage/db';

const REFEICOES = [
  { key: 'cafe', nome: 'Café da manhã' },
  { key: 'almoco', nome: 'Almoço' },
  { key: 'janta', nome: 'Janta' },
  { key: 'lanche', nome: 'Café da tarde' },
];

export default function DietaScreen({ route, navigation }) {
  const [dieta, setDieta] = useState(null);
  const dietaId = route.params?.dietaId;

  const carregarDieta = async () => {
    if (!dietaId) return;
    const d = await getDietaPorId(dietaId);
    if (d) setDieta(d);
  };

  useEffect(() => {
    carregarDieta();
  }, [dietaId]);

  // A CHAVE MÁGICA: triggerAdd muda toda vez → força o useEffect
  useEffect(() => {
    const trigger = route.params?.triggerAdd;
    const novo = route.params?.novoAlimento;

    if (trigger && novo && dieta) {
      const { nome, imagem, quantidade, nutrientes, refeicao = 'almoco' } = novo;

      const novoItem = {
        id: Date.now().toString(),
        nome,
        imagem: imagem || null,
        quantidade: Number(quantidade),
        nutrientes: nutrientes || { kcal: 0 },
      };

      const novasRefeicoes = {
        ...(dieta.refeicoes || {}),
        [refeicao]: [...(dieta.refeicoes?.[refeicao] || []), novoItem],
      };

      // Salva no AsyncStorage
      atualizarDieta(dietaId, novasRefeicoes);

      // Atualiza estado imediatamente
      setDieta(prev => ({
        ...prev,
        refeicoes: novasRefeicoes,
      }));

      // Limpa os params pra não repetir
      navigation.setParams({ novoAlimento: null, triggerAdd: null });
    }
  }, [route.params?.triggerAdd, dieta]); // ← DEPENDE DO triggerAdd

  // Recarrega quando volta pra tela
  useEffect(() => {
    const unsub = navigation.addListener('focus', carregarDieta);
    return unsub;
  }, [navigation]);

  if (!dieta) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 18 }}>Carregando dieta...</Text>
      </View>
    );
  }

  // Cálculo total de kcal
  const totalKcal = Object.values(dieta.refeicoes || {}).reduce((acc, lista) => {
    return acc + lista.reduce((soma, item) => {
      const kcal100 = item.nutrientes?.kcal || 0;
      const qtd = item.quantidade || 100;
      return soma + (kcal100 * qtd) / 100;
    }, 0);
  }, 0);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.nome}>{dieta.nome}</Text>
        <Text style={styles.kcal}>{Math.round(totalKcal)} kcal</Text>
      </View>

      {REFEICOES.map(r => (
        <View key={r.key} style={styles.secao}>
          <Text style={styles.titulo}>{r.nome}</Text>

          {dieta.refeicoes?.[r.key]?.length > 0 ? (
            dieta.refeicoes[r.key].map(item => (
              <View key={item.id} style={styles.card}>
                {item.imagem ? (
                  <Image source={{ uri: item.imagem }} style={styles.img} />
                ) : (
                  <View style={[styles.img, { backgroundColor: '#eee' }]} />
                )}
                <View style={styles.info}>
                  <Text style={styles.alimentoNome}>{item.nome}</Text>
                  <Text style={styles.alimentoInfo}>
                    {item.quantidade}g • {Math.round((item.nutrientes?.kcal || 0) * item.quantidade / 100)} kcal
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.vazio}>Nenhum alimento adicionado</Text>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: '#fff', paddingVertical: 30, alignItems: 'center', borderBottomWidth: 1, borderColor: '#eee' },
  nome: { fontSize: 26, fontWeight: 'bold', color: '#2c3e50' },
  kcal: { fontSize: 40, fontWeight: 'bold', color: '#e74c3c', marginTop: 8 },
  secao: { marginHorizontal: 16, marginBottom: 20 },
  titulo: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, color: '#2c3e50' },
  vazio: { color: '#999', fontStyle: 'italic', textAlign: 'center', padding: 20 },
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 14, borderRadius: 16, marginBottom: 10, elevation: 3, alignItems: 'center' },
  img: { width: 60, height: 60, borderRadius: 30, marginRight: 14 },
  info: { flex: 1 },
  alimentoNome: { fontSize: 17, fontWeight: '600' },
  alimentoInfo: { color: '#0066cc', fontWeight: '600', marginTop: 4 },
});