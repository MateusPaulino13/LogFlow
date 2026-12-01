// Controller de pedidos — equivalente a api/add_order.php e api/delete_order.php.
const orderModel = require("../models/order.model");
const { getCurrentUser } = require("../middleware/auth");
const { asyncHandler, toArray } = require("../utils/helpers");

// POST /orders — fidelidade: mesmo erro 400 'Dados incompletos' e redirecimento.
const create = asyncHandler(async (req, res) => {
  const user = getCurrentUser(req);
  const { customer_name, customer_address, customer_phone } = req.body;
  const items = toArray(req.body.items);

  if (
    !customer_name ||
    !customer_address ||
    !customer_phone ||
    items.length === 0
  ) {
    return res.status(400).json({ error: "Dados incompletos" });
  }

  const processedItems = items.map((it) => ({
    productId: Number(it.productId),
    productName: String(it.productName),
    price: parseFloat(it.price),
    quantity: parseInt(it.quantity, 10),
  }));

  await orderModel.add(
    String(customer_name),
    String(customer_address),
    String(customer_phone),
    user.id,
    user.name,
    processedItems,
  );

  return res.redirect("/dashboard?tab=orders");
});

// POST /orders/delete — equivalente a api/delete_order.php
const remove = asyncHandler(async (req, res) => {
  const orderId = parseInt(req.body.order_id ?? 0, 10);
  if (orderId > 0) await orderModel.remove(orderId);
  return res.redirect("/dashboard?tab=orders");
});

module.exports = { create, remove };
