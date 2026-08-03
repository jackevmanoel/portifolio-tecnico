const fs = require("fs/promises");
const path = require("path");

// Persistência simplificada em arquivo JSON — no projeto real isso é
// um banco de dados (ou Firestore), mas o padrão de acesso é o mesmo:
// uma camada isolada por trás de get/save/remove, fácil de trocar
// depois sem tocar nas rotas.

const DB_PATH = path.join(__dirname, "..", "data", "profiles.json");

async function readAll() {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function writeAll(data) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

async function get(id) {
  const all = await readAll();
  return all[id] || null;
}

async function save(profile) {
  const all = await readAll();
  all[profile.id] = profile;
  await writeAll(all);
  return profile;
}

async function remove(id) {
  const all = await readAll();
  if (!all[id]) return false;
  delete all[id];
  await writeAll(all);
  return true;
}

module.exports = { get, save, remove };
