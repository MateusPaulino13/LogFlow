// Persistencia exclusiva de pedidos — traducao 1:1 do legado (functions.php).
const { getPool } = require('../database/connection');
const { todayYMD } = require('../utils/helpers');

async function getItems(orderId) {
  const db = await getPool();
  const [rows] = await db.query(
    'SELECT * FROM order_items WHERE order_id = :oid', { oid: orderId });
  return rows;
}

async function attachItems(orders) {
  return Promise.all(orders.map(async (o) => ({ ...o, items: await getItems(o.id) })));
}

async function getAll() {
  const db = await getPool();
  const [rows] = await db.query('SELECT * FROM orders ORDER BY date_placed DESC, id DESC');
  return attachItems(rows);
}

async function getBySalesperson(salespersonId) {
  const db = await getPool();
  const [rows] = await db.query(
    'SELECT * FROM orders WHERE salesperson_id = :sid ORDER BY date_placed DESC, id DESC',
    { sid: salespersonId });
  return attachItems(rows);
}

async function getPending() {
  const db = await getPool();
  const [rows] = await db.query(
    "SELECT * FROM orders WHERE status = 'pending' ORDER BY date_placed DESC");
  return attachItems(rows);
}

async function getById(id) {
  const db = await getPool();
  const [rows] = await db.query('SELECT * FROM orders WHERE id = :id', { id });
  if (!rows[0]) return null;
  return { ...rows[0], items: await getItems(id) };
}

// Formula 100% preservada: total = soma(price*qty), codigo PED-XXX via COUNT+1,
// data date('Y-m-d'), status 'pending'.
async function add(customerName, customerAddress, customerPhone, salespersonId, salespersonName, items) {
  const db = await getPool();
  const totalAmount = items.reduce((acc, it) => acc + Number(it.price) * Number(it.quantity), 0);
  const datePlaced = todayYMD();

  const [[{ c }]] = await db.query('SELECT COUNT(*) AS c FROM orders');
  const orderCode = 'PED-' + String(Number(c) + 1).padStart(3, '0');

  const [r] = await db.query(`
    INSERT INTO orders (order_code, customer_name, customer_address, customer_phone,
                        date_placed, salesperson_id, salesperson_name, total_amount, status)
    VALUES (:code, :cname, :caddr, :cphone, :date, :sid, :sname, :total, 'pending')`,
    {
      code: orderCode, cname: customerName, caddr: customerAddress, cphone: customerPhone,
      date: datePlaced, sid: salespersonId, sname: salespersonName, total: totalAmount,
    });

  const orderId = r.insertId;
  for (const it of items) {
    await db.query(`
      INSERT INTO order_items (order_id, product_id, product_name, quantity, price)
      VALUES (:oid, :pid, :pname, :qty, :price)`,
      { oid: orderId, pid: it.productId, pname: it.productName, qty: it.quantity, price: it.price });
  }
  return orderId;
}

// Regra do legado: so exclui pedidos com status 'pending'.
async function remove(orderId) {
  const db = await getPool();
  const [r] = await db.query(
    "DELETE FROM orders WHERE id = :id AND status = 'pending'", { id: orderId });
  return r.affectedRows > 0;
}

module.exports = { getAll, getBySalesperson, getPending, getById, getItems, add, remove };
