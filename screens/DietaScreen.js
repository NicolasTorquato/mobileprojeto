import React, { useEffect, useLayoutEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AlimentoCard from '../components/AlimentoCard';
import { atualizarDieta, excluirDieta } from '../storage/db';

const refeicoes = ['cafe', 'almoco', 'cafeTarde', 'jantar'];
const titulos = { cafe: 'Café da manhã', almoco: 'Almoço', cafeTarde: 'Café da tarde', jantar: 'Jantar' };

export default function DietaScreen({ route, navigation }) {
  const { dieta: dietaInicial } = route.params || {};
  const [dieta, setDieta] = React.useState(dietaInicial);

  useFocusEffect(React.useCallback(() => {
    if (route.params?.dieta) setDieta(route.params.dieta);
  }, [route.params?.dieta]));

  useEffect(() => {
    if (route.params?.adicionarNaDieta) {
      const { dietaId, refeicao, alimento } = route.params.adicionarNaDieta;
      if (dietaId === dieta.id) {
        const nova = { ...dieta };
        if (!nova.refeicoes[refeicao]) nova.refeicoes[refeicao] = [];
        nova.refeicoes[refeicao].push(alimento);
        atualizarDieta(dieta.id, nova).then(() => {
          setDieta(nova);
          navigation.setParams({ adicionarNaDieta: null });
        });
      }
    }
  }, [route.params?.adicionarNaDieta]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: dieta.nome,
      headerRight: () => (
        <TouchableOpacity onPress={() => Alert.alert('Excluir', 'Tem certeza?', [
          { text: 'Cancelar' },
          { text: 'Excluir', style: 'destructive', onPress: () => { excluirDieta(dieta.id); navigation.goBack(); }}
        ])} style={{ marginRight: 15 }}>
          <Text style={{ color: '#e74c3c', fontWeight: 'bold' }}>Excluir</Text>
        </TouchableOpacity>
      )
    });
  }, [navigation, dieta]);

  const totais = refeicoes.reduce((a, k) => {
    (dieta.refeicoes[k] || []).forEach(i => {
      a.kcal += i.nutrients.kcal || 0;
      a.proteina += i.nutrients.proteina || 0;
      a.carboidratos += i.nutrients.carboidratos || 0;
      a.gordura += i.nutrients.gordura || 0;
    });
    return a;
  }, { kcal: 0, proteina: 0, carboidratos: 0, gordura: 0 });

  const excluirAlimento = (ref, idx) => {
    const nova = { ...dieta };
    nova.refeicoes[ref].splice(idx, 1);
    atualizarDieta(dieta.id, nova).then(() => setDieta(nova));
  };

  return (
    <ScrollView style={s.container}>
      <View style={s.totais}>
        <Text style={s.titulo}>Totais do Dia</Text>
        <Text style={s.kcal}>{totais.kcal.toFixed(0)} kcal</Text>
        <Text style={s.macro}>P: {totais.proteina.toFixed(1)}g • C: {totais.carboidratos.toFixed(1)}g • G: {totais.gordura.toFixed(1)}g</Text>
      </View>

      {refeicoes.map(key => (
        <View key={key} style={s.secao}>
          <Text style={s.secaoTitulo}>{titulos[key]}</Text>
          {(dieta.refeicoes[key] || []).length === 0 ? <Text style={{ color: '#999' }}>Vazio</Text> : (
            dieta.refeicoes[key].map((a, i) => (
              <View key={i} style={{ position: 'relative' }}>
                <AlimentoCard alimento={a} />
                <TouchableOpacity style={s.delBtn} onPress={() => excluirAlimento(key, i)}>
                  <Text style={{ color: '#fff', fontWeight: 'bold' }}>X</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
          <TouchableOpacity style={s.addBtn} onPress={() => navigation.navigate('Main', { screen: 'BuscaTab' })}>
            <Text style={s.addText}>+ Adicionar</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 16 },
  totais: { backgroundColor: '#fff', padding: 20, borderRadius: 16, alignItems: 'center', marginBottom: 20, elevation: 4 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50' },
  kcal: { fontSize: 36, fontWeight: 'bold', color: '#e74c3c', marginVertical: 8 },
  macro: { fontSize: 16, color: '#34495e' },
  secao: { marginBottom: 30 },
  secaoTitulo: { fontSize: 19, fontWeight: 'bold', marginBottom: 10, color: '#2c3e50' },
  addBtn: { backgroundColor: '#0066cc', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  addText: { color: '#fff', fontWeight: 'bold' },
  delBtn: { position: 'absolute', top: 8, right: 8, backgroundColor: '#e74c3c', width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },
});