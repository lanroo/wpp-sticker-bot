const fs = require('fs-extra');
const usuarios = './usuarios.json';

async function loadUsers() {
  return fs.readJson(usuarios);
}

async function saveUsers(data) {
  await fs.writeJson(usuarios, data, { spaces: 2 });
}

async function podeUsar(numero) {
  const db = await loadUsers();
  const user = db[numero];

  if (!user) return true;

  if (user.plano === 'premium' && new Date(user.validade) > new Date()) {
    return true;
  }

  if (user.pedidos < 2) {
    return true;
  }

  return false;
}

async function registrarUso(numero) {
  const db = await loadUsers();
  if (!db[numero]) {
    db[numero] = { pedidos: 1, plano: 'free', validade: null };
  } else {
    db[numero].pedidos += 1;
  }
  await saveUsers(db);
}

async function resetarUsuariosFree() {
  const db = await loadUsers();
  for (const numero in db) {
    if (db[numero].plano === 'free') {
      db[numero].pedidos = 0;
    }
  }
  await saveUsers(db);
}

module.exports = { podeUsar, registrarUso, resetarUsuariosFree };
