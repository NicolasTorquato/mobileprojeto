// storage/db.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_USUARIO = '@usuario_atual';
const KEY_DIETAS = '@dietas';

// === USUÁRIO ===
export const register = async (email, senha) => {
  const users = JSON.parse(await AsyncStorage.getItem('@usuarios') || '[]');
  if (users.find(u => u.email === email)) throw new Error('Email já cadastrado');
  
  const novo = { id: Date.now().toString(), email, senha };
  users.push(novo);
  await AsyncStorage.setItem('@usuarios', JSON.stringify(users));
  await AsyncStorage.setItem(KEY_USUARIO, JSON.stringify(novo));
  return novo;
};

export const login = async (email, senha) => {
  const users = JSON.parse(await AsyncStorage.getItem('@usuarios') || '[]');
  const user = users.find(u => u.email === email && u.senha === senha);
  if (!user) throw new Error('Email ou senha incorretos');
  
  await AsyncStorage.setItem(KEY_USUARIO, JSON.stringify(user));
  return user;
};

export const getCurrentUser = async () => {
  const data = await AsyncStorage.getItem(KEY_USUARIO);
  return data ? JSON.parse(data) : null;
};

export const logout = async () => {
  await AsyncStorage.removeItem(KEY_USUARIO);
};

// === DIETAS ===
export const getDietas = async () => {
  const data = await AsyncStorage.getItem(KEY_DIETAS);
  return data ? JSON.parse(data) : [];
};

export const criarDieta = async (nome) => {
  const dietas = await getDietas();
  const nova = {
    id: Date.now().toString(),
    nome,
    refeicoes: { cafe: [], almoco: [], cafeTarde: [], jantar: [] },
  };
  dietas.push(nova);
  await AsyncStorage.setItem(KEY_DIETAS, JSON.stringify(dietas));
  return nova;
};

export const atualizarDieta = async (id, novaDieta) => {
  const dietas = await getDietas();
  const index = dietas.findIndex(d => d.id === id);
  if (index !== -1) {
    dietas[index] = novaDieta;
    await AsyncStorage.setItem(KEY_DIETAS, JSON.stringify(dietas));
  }
};

export const excluirDieta = async (id) => {
  const dietas = await getDietas();
  const filtradas = dietas.filter(d => d.id !== id);
  await AsyncStorage.setItem(KEY_DIETAS, JSON.stringify(filtradas));
};