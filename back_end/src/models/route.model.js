// Persistencia exclusiva de rotas — traducao 1:1 do legado (functions.php).
const { getPool } = require('../database/connection');

async function getRouteOrders(routeId) {
  const db = await getPool();
  const [orders] = await db.query(`
    SELECT o.* FROM orders o
    JOIN route_orders ro ON o.id = ro.order_id
    WHERE ro.route_id = :rid ORDER BY o.id`, { rid: routeId });
  for (const o of orders) {
    const [items] = await db.query(
      'SELECT * FROM order_items WHERE order_id = :oid', { oid: o.id });
    o.items = items;
  }
  return orders;
}

async function attachOrders(routes) {
  return Promise.all(routes.map(async (r) => {
    const orders = await getRouteOrders(r.id);
    return { ...r, orders, order_count: orders.length };
  }));
}

async function getAll() {
  const db = await getPool();
  const [rows] = await db.query('SELECT * FROM routes ORDER BY date DESC, id DESC');
  return attachOrders(rows);
}

async function getById(id) {
  const db = await getPool();
  const [rows] = await db.query('SELECT * FROM routes WHERE id = :id', { id });
  if (!rows[0]) return null;
  const orders = await getRouteOrders(id);
  return { ...rows[0], orders, order_count: orders.length };
}

async function assignOrderToRoute(orderId, routeId) {
  const db = await getPool();
  await db.query(
    "UPDATE orders SET status = 'routed', route_id = :rid WHERE id = :oid",
    { oid: orderId, rid: routeId });
}

async function unassignOrderFromRoute(orderId) {
  const db = await getPool();
  await db.query(
    "UPDATE orders SET status = 'pending', route_id = NULL WHERE id = :oid", { oid: orderId });
}

// Formula preservada: codigo ROT-XXX via COUNT+1, status 'planned',
// associa pedidos e marca cada um como 'routed'.
async function add(name, date, driverName, vehiclePlate, orderIds) {
  const db = await getPool();
  const [[{ c }]] = await db.query('SELECT COUNT(*) AS c FROM routes');
  const routeCode = 'ROT-' + String(Number(c) + 1).padStart(3, '0');

  const [r] = await db.query(`
    INSERT INTO routes (route_code, name, date, driver_name, vehicle_plate, status)
    VALUES (:code, :name, :date, :driver, :plate, 'planned')`,
    { code: routeCode, name, date, driver: driverName, plate: vehiclePlate });

  const routeId = r.insertId;
  for (const orderId of orderIds) {
    await db.query(
      'INSERT INTO route_orders (route_id, order_id) VALUES (:rid, :oid)',
      { rid: routeId, oid: orderId });
    await assignOrderToRoute(orderId, routeId);
  }
  return routeId;
}

async function updateStatus(routeId, status) {
  const db = await getPool();
  const [r] = await db.query(
    'UPDATE routes SET status = :status WHERE id = :id', { id: routeId, status });
  return r.affectedRows > 0;
}

// Regra preservada: desassocia pedidos (voltam a 'pending') antes de excluir.
async function remove(routeId) {
  const db = await getPool();
  const orders = await getRouteOrders(routeId);
  for (const o of orders) await unassignOrderFromRoute(o.id);
  const [r] = await db.query('DELETE FROM routes WHERE id = :id', { id: routeId });
  return r.affectedRows > 0;
}

module.exports = { getAll, getById, getRouteOrders, add, updateStatus, remove };
