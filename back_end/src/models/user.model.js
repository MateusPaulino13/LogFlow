const { getPool } = require("../database/connection");

async function findByEmailAndPassword(email, password) {
  const db = await getPool();
  const [rows] = await db.query(
    "SELECT * FROM users WHERE email = :email AND password = :password",
    { email, password },
  );
  return rows[0] || null;
}

async function getAll(search = "") {
  const db = await getPool();
  if (search) {
    const like = `%${search}%`;
    const [rows] = await db.query(
      `SELECT id, name, email, role FROM users
       WHERE name LIKE :search OR email LIKE :search
       ORDER BY name`,
      { search: like },
    );
    return rows;
  }
  const [rows] = await db.query(
    "SELECT id, name, email, role FROM users ORDER BY name",
  );
  return rows;
}

async function getById(id) {
  const db = await getPool();
  const [rows] = await db.query(
    "SELECT id, name, email, role FROM users WHERE id = :id",
    { id },
  );
  return rows[0] || null;
}

async function add(name, email, password, role) {
  const db = await getPool();
  const [result] = await db.query(
    "INSERT INTO users (name, email, password, role) VALUES (:name, :email, :password, :role)",
    { name, email, password, role },
  );
  return result.affectedRows > 0;
}

async function update(id, name, email, role, password = null) {
  const db = await getPool();
  if (password) {
    const [r] = await db.query(
      "UPDATE users SET name = :name, email = :email, role = :role, password = :password WHERE id = :id",
      { id, name, email, role, password },
    );
    return r.affectedRows > 0;
  }
  const [r] = await db.query(
    "UPDATE users SET name = :name, email = :email, role = :role WHERE id = :id",
    { id, name, email, role },
  );
  return r.affectedRows > 0;
}

// Regra de negócio preservada: impede excluir o último administrador.
async function remove(id) {
  const db = await getPool();
  const [[{ c: adminCount }]] = await db.query(
    "SELECT COUNT(*) AS c FROM users WHERE role = 'admin'",
  );
  const user = await getById(id);
  if (user && user.role === "admin" && Number(adminCount) <= 1) {
    return false;
  }
  const [r] = await db.query("DELETE FROM users WHERE id = :id", { id });
  return r.affectedRows > 0;
}

async function emailExists(email, excludeId = null) {
  const db = await getPool();
  if (excludeId) {
    const [[{ c }]] = await db.query(
      "SELECT COUNT(*) AS c FROM users WHERE email = :email AND id != :id",
      { email, id: excludeId },
    );
    return Number(c) > 0;
  }
  const [[{ c }]] = await db.query(
    "SELECT COUNT(*) AS c FROM users WHERE email = :email",
    { email },
  );
  return Number(c) > 0;
}

async function getStats() {
  const db = await getPool();
  const q = async (sql) => {
    const [[row]] = await db.query(sql);
    return Number(Object.values(row)[0]);
  };
  return {
    total: await q("SELECT COUNT(*) FROM users"),
    salesperson: await q(
      "SELECT COUNT(*) FROM users WHERE role = 'salesperson'",
    ),
    logistics: await q("SELECT COUNT(*) FROM users WHERE role = 'logistics'"),
    admin: await q("SELECT COUNT(*) FROM users WHERE role = 'admin'"),
  };
}

module.exports = {
  findByEmailAndPassword,
  getAll,
  getById,
  add,
  update,
  remove,
  emailExists,
  getStats,
};
