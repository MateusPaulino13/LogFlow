// Controller de rotas — equivalente a api/add_route.php, update_route_status.php e delete_route.php.
const routeModel = require('../models/route.model');
const { asyncHandler, toArray } = require('../utils/helpers');

const create = asyncHandler(async (req, res) => {
  const { route_name, route_date, driver_name, vehicle_plate } = req.body;
  const order_ids = toArray(req.body.order_ids);
  if (!route_name || !route_date || !driver_name || !vehicle_plate
      || order_ids.length === 0) {
    return res.redirect('/dashboard?tab=routes&error=1');
  }
  const ids = order_ids.map((v) => parseInt(v, 10)).filter((n) => n > 0);
  if (ids.length === 0) return res.redirect('/dashboard?tab=routes&error=1');
  await routeModel.add(String(route_name), String(route_date),
    String(driver_name), String(vehicle_plate), ids);
  return res.redirect('/dashboard?tab=routes');
});

const updateStatus = asyncHandler(async (req, res) => {
  const routeId = parseInt(req.body.route_id ?? 0, 10);
  const status = String(req.body.status ?? '');
  const valid = ['planned', 'in_progress', 'completed']; // mesma lista do PHP
  if (routeId > 0 && valid.includes(status)) {
    await routeModel.updateStatus(routeId, status);
  }
  return res.redirect('/dashboard?tab=routes');
});

const remove = asyncHandler(async (req, res) => {
  const routeId = parseInt(req.body.route_id ?? 0, 10);
  if (routeId > 0) await routeModel.remove(routeId);
  return res.redirect('/dashboard?tab=routes');
});

module.exports = { create, updateStatus, remove };
