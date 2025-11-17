import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, Modal, TouchableOpacity, Image, StyleSheet, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { searchFoods } from '../services/apiFood';
import { getDietas } from '../storage/db';

export default function BuscaScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [resultados, setResultados] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [alimento, setAlimento] = useState(null);
  const [quantidade, setQuantidade] = useState('100');
  const [dietas, setDietas] = useState([]);
  const [dietaSelecionada, setDietaSelecionada] = useState('');
  const [refeicaoSelecionada, setRefeicaoSelecionada] = useState('almoco');
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    getDietas().then(d => {
      setDietas(d);
      if (d.length > 0) setDietaSelecionada(d[0].id);
    });
  }, []);

  const buscar = async () => {
    if (!query.trim()) return Alert.alert('Digite algo');
    setCarregando(true);
    setResultados([]);

    const timeout = setTimeout(() => {
      setResultados(fallbackFoods(query));
      setCarregando(false);
    }, 7000);

    try {
      const res = await searchFoods(query.trim());
      clearTimeout(timeout);
      setResultados(res.length ? res : fallbackFoods(query));
    } catch {
      setResultados(fallbackFoods(query));
    }
    setCarregando(false);
  };

  const fallbackFoods = (q) => [
    { id: '1', name: 'Arroz branco', image: 'https://via.placeholder.com/120?text=Arroz', nutrients: { kcal: 130, proteina: 2.7, carboidratos: 28, gordura: 0.3 } },
    { id: '3', name: 'Frango grelhado', image: 'https://via.placeholder.com/120?text=Frango', nutrients: { kcal: 165, proteina: 31, carboidratos: 0, gordura: 3.6 } },
    { id: '4', name: 'Ovo cozido', image: 'https://via.placeholder.com/120?text=Ovo', nutrients: { kcal: 78, proteina: 6.3, carboidratos: 0.6, gordura: 5.3 } },
  ].filter(i => i.name.toLowerCase().includes(q.toLowerCase()));

  const adicionar = () => {
    const fator = parseFloat(quantidade || 100) / 100;
    const final = {
      ...alimento,
      quantidade: parseFloat(quantidade),
      nutrients: {
        kcal: alimento.nutrients.kcal * fator,
        proteina: alimento.nutrients.proteina * fator,
        carboidratos: alimento.nutrients.carboidratos * fator,
        gordura: alimento.nutrients.gordura * fator,
      },
    };
    navigation.navigate('Dieta', {
      adicionarNaDieta: { dietaId: dietaSelecionada, refeicao: refeicaoSelecionada, alimento: final }
    });
    setModalVisible(false);
  };

  return (
    <View style={s.container}>
      <View style={s.top}>
        <TextInput style={s.input} placeholder="arroz, frango, banana..." value={query} onChangeText={setQuery} />
        <TouchableOpacity style={s.btnBuscar} onPress={buscar} disabled={carregando}>
          <Text style={s.btnText}>{carregando ? 'Buscando...' : 'BUSCAR'}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={resultados}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.item} onPress={() => { setAlimento(item); setModalVisible(true); }}>
            <Image source={{ uri: item.image }} style={s.img} />
            <View><Text style={s.nome}>{item.name}</Text></View>
          </TouchableOpacity>
        )}
      />

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={s.modalBg}>
          <View style={s.modal}>
            {alimento && (
              <>
                <Image source={{ uri: alimento.image }} style={s.modalImg} />
                <Text style={s.modalTitle}>{alimento.name}</Text>
                <TextInput style={s.inputQtd} keyboardType="numeric" value={quantidade} onChangeText={setQuantidade} />
                <Picker selectedValue={dietaSelecionada} onValueChange={setDietaSelecionada}>
                  {dietas.map(d => <Picker.Item key={d.id} label={d.nome} value={d.id} />)}
                </Picker>
                <Picker selectedValue={refeicaoSelecionada} onValueChange={setRefeicaoSelecionada}>
                  <Picker.Item label="Café da manhã" value="cafe" />
                  <Picker.Item label="Almoço" value="almoco" />
                  <Picker.Item label="Café da tarde" value="cafeTarde" />
                  <Picker.Item label="Jantar" value="jantar" />
                </Picker>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <TouchableOpacity style={s.btnCancel} onPress={() => setModalVisible(false)}><Text>Cancelar</Text></TouchableOpacity>
                  <TouchableOpacity style={s.btnAdd} onPress={adicionar}><Text style={{ color: '#fff' }}>Adicionar</Text></TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 16 },
  top: { marginBottom: 20 },
  input: { backgroundColor: '#fff', padding: 16, borderRadius: 12, fontSize: 16, marginBottom: 12 },
  btnBuscar: { backgroundColor: '#0066cc', padding: 18, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  item: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginVertical: 6, alignItems: 'center' },
  img: { width: 60, height: 60, borderRadius: 12, marginRight: 15 },
  nome: { fontWeight: 'bold', fontSize: 16 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: '#fff', width: '90%', borderRadius: 20, padding: 20 },
  modalImg: { width: 120, height: 120, borderRadius: 12, alignSelf: 'center' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginVertical: 15 },
  inputQtd: { backgroundColor: '#f0f0f0', padding: 14, borderRadius: 12, textAlign: 'center', fontSize: 18, marginBottom: 15 },
  btnCancel: { flex: 1, padding: 16, backgroundColor: '#ddd', borderRadius: 12, alignItems: 'center', marginRight: 10 },
  btnAdd: { flex: 1, padding: 16, backgroundColor: '#0066cc', borderRadius: 12, alignItems: 'center' },
});