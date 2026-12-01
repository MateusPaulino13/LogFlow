const { getPool } = require("../database/connection");

async function getAll(search = "") {
  const db = await getPool();
  if (search) {
    const [rows] = await db.query(
      "SELECT * FROM products WHERE name LIKE :search ORDER BY name",
      { search: `%${search}%` },
    );
    return rows;
  }
  const [rows] = await db.query("SELECT * FROM products ORDER BY name");
  return rows;
}

async function getById(id) {
  const db = await getPool();
  const [rows] = await db.query("SELECT * FROM products WHERE id = :id", {
    id,
  });
  return rows[0] || null;
}

async function add(name, price) {
  const db = await getPool();
  const [r] = await db.query(
    "INSERT INTO products (name, price) VALUES (:name, :price)",
    { name, price },
  );
  return r.insertId;
}

async function update(id, name, price) {
  const db = await getPool();
  const [r] = await db.query(
    "UPDATE products SET name = :name, price = :price WHERE id = :id",
    { id, name, price },
  );
  return r.affectedRows > 0;
}

async function remove(id) {
  const db = await getPool();
  const [r] = await db.query("DELETE FROM products WHERE id = :id", { id });
  return r.affectedRows > 0;
}

// Estatísticas idênticas ao getProductStats() do PHP (faixas <=20, 20-30, 30-40, >40).
async function getStats() {
  const db = await getPool();
  const one = async (sql) => {
    const [[row]] = await db.query(sql);
    return Number(Object.values(row)[0] ?? 0) || 0;
  };
  return {
    total: await one("SELECT COUNT(*) FROM products"),
    average: await one("SELECT AVG(price) FROM products"),
    max: await one("SELECT MAX(price) FROM products"),
    min: await one("SELECT MIN(price) FROM products"),
    upto20: await one("SELECT COUNT(*) FROM products WHERE price <= 20"),
    "20to30": await one(
      "SELECT COUNT(*) FROM products WHERE price > 20 AND price <= 30",
    ),
    "30to40": await one(
      "SELECT COUNT(*) FROM products WHERE price > 30 AND price <= 40",
    ),
    above40: await one("SELECT COUNT(*) FROM products WHERE price > 40"),
  };
}

module.exports = { getAll, getById, add, update, remove, getStats };
