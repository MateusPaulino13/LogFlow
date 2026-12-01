const mysql = require("mysql2/promise");
const config = require("../config");
const { APP_USERS, DEFAULT_PRODUCTS } = require("../constants");

let pool = null;

function assertValidDbName(name) {
  if (!/^[a-zA-Z0-9_]+$/.test(name)) {
    throw new Error("Nome de banco de dados inválido em DB_NAME.");
  }
}

async function ensureDatabaseExists() {
  assertValidDbName(config.db.database);
  const server = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    charset: "utf8mb4",
  });
  await server.query(
    `CREATE DATABASE IF NOT EXISTS \`${config.db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await server.end();
}

function createPool() {
  return mysql.createPool({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
    charset: "utf8mb4",
    waitForConnections: true,
    connectionLimit: 10,
    namedPlaceholders: true,
  });
}

async function hasTables(p) {
  const [rows] = await p.query("SHOW TABLES");
  return rows.length > 0;
}

async function initialize(p) {
  await p.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role ENUM('salesperson', 'logistics', 'admin') NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await p.query(`
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      price DECIMAL(10, 2) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await p.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_code VARCHAR(100) NOT NULL UNIQUE,
      customer_name VARCHAR(255) NOT NULL,
      customer_address TEXT NOT NULL,
      customer_phone VARCHAR(50) NOT NULL,
      date_placed VARCHAR(50) NOT NULL,
      salesperson_id INT NOT NULL,
      salesperson_name VARCHAR(255) NOT NULL,
      total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
      status VARCHAR(50) NOT NULL DEFAULT 'pending',
      route_id INT DEFAULT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await p.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      product_id INT NOT NULL,
      product_name VARCHAR(255) NOT NULL,
      quantity INT NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await p.query(`
    CREATE TABLE IF NOT EXISTS routes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      route_code VARCHAR(100) NOT NULL UNIQUE,
      name VARCHAR(255) NOT NULL,
      date VARCHAR(50) NOT NULL,
      driver_name VARCHAR(255) NOT NULL,
      vehicle_plate VARCHAR(50) NOT NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'planned'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await p.query(`
    CREATE TABLE IF NOT EXISTS route_orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      route_id INT NOT NULL,
      order_id INT NOT NULL,
      FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      UNIQUE KEY uq_route_order (route_id, order_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [[{ c: productCount }]] = await p.query(
    "SELECT COUNT(*) AS c FROM products",
  );
  if (Number(productCount) === 0) {
    for (const prod of DEFAULT_PRODUCTS) {
      await p.query(
        "INSERT INTO products (name, price) VALUES (:name, :price)",
        prod,
      );
    }
  }

  const [[{ c: userCount }]] = await p.query("SELECT COUNT(*) AS c FROM users");
  if (Number(userCount) === 0) {
    for (const u of APP_USERS) {
      await p.query(
        "INSERT INTO users (name, email, password, role) VALUES (:name, :email, :password, :role)",
        u,
      );
    }
  }
}

// Fidelidade com migrate() do legado (garante tabela users em bancos antigos).
async function migrate(p) {
  await p.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role ENUM('salesperson', 'logistics', 'admin') NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  const [[{ c }]] = await p.query("SELECT COUNT(*) AS c FROM users");
  if (Number(c) === 0) {
    for (const u of APP_USERS) {
      await p.query(
        "INSERT INTO users (name, email, password, role) VALUES (:name, :email, :password, :role)",
        u,
      );
    }
  }
}

async function getPool() {
  if (pool) return pool;
  await ensureDatabaseExists();
  pool = createPool();
  if (!(await hasTables(pool))) {
    await initialize(pool);
  }
  await migrate(pool);
  return pool;
}

module.exports = { getPool };
