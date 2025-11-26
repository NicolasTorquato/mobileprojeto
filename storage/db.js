// storage/db.js ← VERSÃO FINAL E CORRETA (NUNCA MAIS MEXE NISSO)

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_USUARIOS = 'usuarios';
const KEY_CURRENT_USER = 'currentUser'; // ← ESSA É A CHAVE CERTA

export const cadastrar = async ({ email, senha }) => {
  const usuarios = JSON.parse(await AsyncStorage.getItem(KEY_USUARIOS) || '[]');
  if (usuarios.some(u => u.email === email)) throw new Error('Email já existe');

  const novoUsuario = { id: Date.now().toString(), email, senha, dietas: [] };
  usuarios.push(novoUsuario);
  await AsyncStorage.setItem(KEY_USUARIOS, JSON.stringify(usuarios));
  await AsyncStorage.setItem(KEY_CURRENT_USER, JSON.stringify(novoUsuario));
  return novoUsuario;
};

export const login = async (email, senha) => {
  const usuarios = JSON.parse(await AsyncStorage.getItem(KEY_USUARIOS) || '[]');
  const usuario = usuarios.find(u => u.email === email && u.senha === senha);
  if (!usuario) throw new Error('Email ou senha incorretos');
  await AsyncStorage.setItem(KEY_CURRENT_USER, JSON.stringify(usuario));
  return usuario;
};

export const getCurrentUser = async () => {
  const json = await AsyncStorage.getItem(KEY_CURRENT_USER);
  return json ? JSON.parse(json) : null;
};

// FUNÇÃO CORRETA DE LOGOUT
export const logout = async () => {
  await AsyncStorage.removeItem(KEY_CURRENT_USER);
  // NÃO remove 'usuarios' se quiser manter os cadastros
  // await AsyncStorage.removeItem(KEY_USUARIOS); // só se quiser apagar tudo
};

const salvarUsuarioAtualizado = async (usuario) => {
  const usuarios = JSON.parse(await AsyncStorage.getItem(KEY_USUARIOS) || '[]');
  const index = usuarios.findIndex(u => u.id === usuario.id);
  if (index !== -1) {
    usuarios[index] = usuario;
    await AsyncStorage.setItem(KEY_USUARIOS, JSON.stringify(usuarios));
  }
  await AsyncStorage.setItem(KEY_CURRENT_USER, JSON.stringify(usuario));
};

export const getDietas = async () => {
  const user = await getCurrentUser();
  return user?.dietas || [];
};

export const salvarDieta = async (dieta) => {
  const user = await getCurrentUser();
  if (!user) return;
  if (!user.dietas) user.dietas = [];

  const index = user.dietas.findIndex(d => d.id === dieta.id);
  if (index >= 0) user.dietas[index] = dieta;
  else user.dietas.push(dieta);

  await salvarUsuarioAtualizado(user);
};

export const getDietaPorId = async (id) => {
  const dietas = await getDietas();
  return dietas.find(d => d.id === id);
};

export const atualizarDieta = async (id, novasRefeicoes) => {
  const user = await getCurrentUser();
  if (!user) return;

  const index = user.dietas.findIndex(d => d.id === id);
  if (index !== -1) {
    user.dietas[index] = {
      ...user.dietas[index],
      refeicoes: novasRefeicoes
    };
    await salvarUsuarioAtualizado(user);
  }
};