// Controller do painel — espelha o carregamento de dados por papel do dashboard.php.
const productModel = require('../models/product.model');
const orderModel = require('../models/order.model');
const routeModel = require('../models/route.model');
const userModel = require('../models/user.model');
const { getCurrentUser } = require('../middleware/auth');
const { asyncHandler, formatMoney } = require('../utils/helpers');
const constants = require('../constants');

const show = asyncHandler(async (req, res) => {
  const user = getCurrentUser(req);
  const activeTab = req.query.tab || 'main';

  let orders = [], pendingOrders = [], routes = [], products = [],
      productStats = null, users = [], userStats = null;

  if (user.role === 'salesperson') {
    orders = await orderModel.getBySalesperson(user.id);
    products = await productModel.getAll();
  } else if (user.role === 'logistics') {
    pendingOrders = await orderModel.getPending();
    routes = await routeModel.getAll();
    orders = await orderModel.getAll();
  } else if (user.role === 'admin') {
    products = await productModel.getAll(String(req.query.search ?? ''));
    productStats = await productModel.getStats();
    users = await userModel.getAll(String(req.query.user_search ?? ''));
    userStats = await userModel.getStats();
  }

  res.render('dashboard/index', {
    user, activeTab, orders, pendingOrders, routes, products,
    productStats, users, userStats, query: req.query,
    appName: res.locals.appName,
    ...constants,
    formatMoney,
  });
});

module.exports = { show };
