// Controller de produtos — equivalente a api/add_product.php, update_product.php e delete_product.php.
const productModel = require('../models/product.model');
const { asyncHandler } = require('../utils/helpers');

const create = asyncHandler(async (req, res) => {
  const name = String(req.body.product_name ?? '').trim();
  const price = parseFloat(req.body.product_price ?? 0);
  if (!name || price <= 0) return res.redirect('/dashboard?tab=products&error=1');
  await productModel.add(name, price);
  return res.redirect('/dashboard?tab=products');
});

const update = asyncHandler(async (req, res) => {
  const productId = parseInt(req.body.product_id ?? 0, 10);
  const name = String(req.body.product_name ?? '').trim();
  const price = parseFloat(req.body.product_price ?? 0);
  if (productId > 0 && name && price > 0) {
    await productModel.update(productId, name, price);
  }
  return res.redirect('/dashboard?tab=products');
});

const remove = asyncHandler(async (req, res) => {
  const productId = parseInt(req.body.product_id ?? 0, 10);
  if (productId > 0) await productModel.remove(productId);
  return res.redirect('/dashboard?tab=products');
});

module.exports = { create, update, remove };
