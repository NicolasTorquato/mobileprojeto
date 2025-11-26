// screens/BuscaScreen.js ← VERSÃO FINAL, DROPDOWN QUE FECHA, LINDO PRA CARALHO

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Alert,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { searchFoods } from '../services/apiFood';
import { getDietas } from '../storage/db';

export default function BuscaScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [resultados, setResultados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [alimentoSelecionado, setAlimentoSelecionado] = useState(null);
  const [dietas, setDietas] = useState([]);
  const [dietaSelecionada, setDietaSelecionada] = useState('');
  const [refeicao, setRefeicao] = useState('almoco');
  const [quantidade, setQuantidade] = useState('100');

  // Controle de dropdown aberto/fechado
  const [dropdownDietaAberto, setDropdownDietaAberto] = useState(false);
  const [dropdownRefeicaoAberto, setDropdownRefeicaoAberto] = useState(false);

  useEffect(() => {
    carregarDietas();
  }, []);

  const carregarDietas = async () => {
    const lista = await getDietas();
    setDietas(lista);
    if (lista.length > 0 && !dietaSelecionada) {
      setDietaSelecionada(lista[0].id);
    }
  };

  const buscar = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const foods = await searchFoods(query);
      setResultados(foods || []);
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível buscar alimentos');
    } finally {
      setLoading(false);
    }
  };

  const abrirModal = (item) => {
    setAlimentoSelecionado(item);
    setModalVisible(true);
    setQuantidade('100');
  };

  const adicionarAlimento = () => {
    if (!dietaSelecionada) return Alert.alert('Erro', 'Selecione uma dieta');
    if (!quantidade || isNaN(quantidade) || Number(quantidade) <= 0)
      return Alert.alert('Erro', 'Quantidade inválida');

    navigation.replace('Dieta', {
      dietaId: dietaSelecionada,
      triggerAdd: Date.now(),
      novoAlimento: {
        nome: alimentoSelecionado.name,
        imagem: alimentoSelecionado.image || null,
        quantidade: Number(quantidade),
        nutrientes: alimentoSelecionado.nutrientes,
        refeicao: refeicao,
      },
    });

    // Reset total
    setModalVisible(false);
    setAlimentoSelecionado(null);
    setQuantidade('100');
    setQuery('');
    setResultados([]);
    setDropdownDietaAberto(false);
    setDropdownRefeicaoAberto(false);
  };

  const refeicoes = [
    { id: 'cafe', nome: 'Café da manhã' },
    { id: 'almoco', nome: 'Almoço' },
    { id: 'janta', nome: 'Janta' },
    { id: 'lanche', nome: 'Café da tarde' },
  ];

  return (
    <View style={styles.container}>
      {/* Barra de busca */}
      <View style={styles.barraBusca}>
        <TextInput
          style={styles.input}
          placeholder="Buscar alimento..."
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={buscar}
          autoCorrect={false}
        />
        <TouchableOpacity onPress={buscar} style={styles.btnBuscar}>
          <Ionicons name="search" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Resultados */}
      {loading ? (
        <ActivityIndicator size="large" color="#0066cc" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={resultados}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item} onPress={() => abrirModal(item)}>
              <Image
                source={{ uri: item.image || 'https://via.placeholder.com/60' }}
                style={styles.img}
              />
              <View style={styles.infoItem}>
                <Text style={styles.nomeItem} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.kcalItem}>
                  {item.nutrientes?.kcal || 0} kcal / 100g
                </Text>
              </View>
              <Ionicons name="add-circle" size={36} color="#0066cc" />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            query ? <Text style={styles.vazio}>Nenhum alimento encontrado</Text> : null
          }
        />
      )}

      {/* MODAL COM DROPDOWN QUE FECHA DIREITINHO */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modal}>
                {alimentoSelecionado && (
                  <>
                    <Image
                      source={{ uri: alimentoSelecionado.image || 'https://via.placeholder.com/120' }}
                      style={styles.imagemModal}
                    />
                    <Text style={styles.tituloModal}>{alimentoSelecionado.name}</Text>

                    <View style={styles.nutrientes}>
                      <Text>Kcal: {alimentoSelecionado.nutrientes?.kcal || 0}</Text>
                      <Text>Proteína: {alimentoSelecionado.nutrientes?.proteina || 0}g</Text>
                      <Text>Carboidratos: {alimentoSelecionado.nutrientes?.carboidratos || 0}g</Text>
                      <Text>Gordura: {alimentoSelecionado.nutrientes?.gordura || 0}g</Text>
                    </View>

                    {/* DIETA DROPDOWN */}
                    <Text style={styles.label}>Adicionar na dieta:</Text>
                    <TouchableOpacity
                      style={styles.dropdown}
                      onPress={() => setDropdownDietaAberto(!dropdownDietaAberto)}
                    >
                      <Text style={styles.dropdownTexto}>
                        {dietas.find(d => d.id === dietaSelecionada)?.nome || 'Selecione'}
                      </Text>
                      <Ionicons name="chevron-down" size={20} color="#666" />
                    </TouchableOpacity>
                    {dropdownDietaAberto && (
                      <View style={styles.listaDropdown}>
                        {dietas.map(d => (
                          <TouchableOpacity
                            key={d.id}
                            style={[
                              styles.opcaoDropdown,
                              dietaSelecionada === d.id && styles.opcaoSelecionada,
                            ]}
                            onPress={() => {
                              setDietaSelecionada(d.id);
                              setDropdownDietaAberto(false);
                            }}
                          >
                            <Text style={dietaSelecionada === d.id ? { color: '#fff' } : {}}>
                              {d.nome}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}

                    {/* REFEIÇÃO DROPDOWN */}
                    <Text style={styles.label}>Refeição:</Text>
                    <TouchableOpacity
                      style={styles.dropdown}
                      onPress={() => setDropdownRefeicaoAberto(!dropdownRefeicaoAberto)}
                    >
                      <Text style={styles.dropdownTexto}>
                        {refeicoes.find(r => r.id === refeicao)?.nome}
                      </Text>
                      <Ionicons name="chevron-down" size={20} color="#666" />
                    </TouchableOpacity>
                    {dropdownRefeicaoAberto && (
                      <View style={styles.listaDropdown}>
                        {refeicoes.map(r => (
                          <TouchableOpacity
                            key={r.id}
                            style={[
                              styles.opcaoDropdown,
                              refeicao === r.id && styles.opcaoSelecionada,
                            ]}
                            onPress={() => {
                              setRefeicao(r.id);
                              setDropdownRefeicaoAberto(false);
                            }}
                          >
                            <Text style={refeicao === r.id ? { color: '#fff' } : {}}>
                              {r.nome}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}

                    {/* Quantidade */}
                    <Text style={styles.label}>Quantidade (g):</Text>
                    <TextInput
                      style={styles.inputQuantidade}
                      value={quantidade}
                      onChangeText={setQuantidade}
                      keyboardType="numeric"
                      placeholder="100"
                    />

                    {/* Botões */}
                    <View style={styles.botoes}>
                      <TouchableOpacity
                        style={styles.btnCancelar}
                        onPress={() => setModalVisible(false)}
                      >
                        <Text style={{ color: '#666', fontWeight: '600' }}>Cancelar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.btnAdicionar} onPress={adicionarAlimento}>
                        <Text style={styles.btnAdicionarTexto}>Adicionar</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 16 },
  barraBusca: { flexDirection: 'row', marginBottom: 16 },
  input: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 12, fontSize: 16 },
  btnBuscar: { backgroundColor: '#0066cc', padding: 16, borderRadius: 12, marginLeft: 8, justifyContent: 'center' },

  item: { flexDirection: 'row', backgroundColor: '#fff', padding: 14, borderRadius: 16, marginBottom: 10, alignItems: 'center', elevation: 2 },
  img: { width: 60, height: 60, borderRadius: 30, marginRight: 14 },
  infoItem: { flex: 1 },
  nomeItem: { fontSize: 16, fontWeight: '600' },
  kcalItem: { color: '#666', fontSize: 14, marginTop: 4 },
  vazio: { textAlign: 'center', marginTop: 50, color: '#888', fontSize: 16 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: '#fff', width: '92%', borderRadius: 20, padding: 20, maxHeight: '92%' },
  imagemModal: { width: 130, height: 130, borderRadius: 65, alignSelf: 'center', marginVertical: 12 },
  tituloModal: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginVertical: 8 },
  nutrientes: { marginVertical: 12, gap: 6 },

  label: { marginTop: 18, marginBottom: 8, fontWeight: '600', fontSize: 15 },

  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
  },
  dropdownTexto: { fontSize: 16 },

  listaDropdown: {
    marginTop: 6,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 6,
    maxHeight: 200,
    overflow: 'hidden',
  },
  opcaoDropdown: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee' },
  opcaoSelecionada: { backgroundColor: '#0066cc' },

  inputQuantidade: { backgroundColor: '#f5f5f5', padding: 16, borderRadius: 12, fontSize: 18, textAlign: 'center', marginTop: 10 },

  botoes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 30 },
  btnCancelar: { padding: 16 },
  btnAdicionar: { backgroundColor: '#0066cc', paddingHorizontal: 40, paddingVertical: 16, borderRadius: 12 },
  btnAdicionarTexto: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});