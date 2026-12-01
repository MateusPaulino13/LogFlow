const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const authCtrl = require("../controllers/auth.controller");
const dashboardCtrl = require("../controllers/dashboard.controller");
const productCtrl = require("../controllers/product.controller");
const orderCtrl = require("../controllers/order.controller");
const routeCtrl = require("../controllers/route.controller");
const userCtrl = require("../controllers/user.controller");

const router = express.Router();

// Autenticacao (index.php / logout.php)
router.get("/", authCtrl.showLogin);
router.post("/", authCtrl.login);
router.get("/logout", authCtrl.logout);

// Painel (dashboard.php) — qualquer usuario autenticado; o controller escolhe
// os dados/visao por papel. (Antes: requireRole('salesperson') mandava
// 'logistics' para /dashboard em loop infinito.)
router.get("/dashboard", requireAuth, dashboardCtrl.show);

// Pedidos (api/add_order.php / api/delete_order.php)
router.post("/orders", requireRole("salesperson"), orderCtrl.create);
router.post("/orders/delete", requireRole("salesperson"), orderCtrl.remove);

// Produtos (api/add_product.php / update_product.php / delete_product.php)
router.post("/products", requireRole("admin"), productCtrl.create);
router.post("/products/update", requireRole("admin"), productCtrl.update);
router.post("/products/delete", requireRole("admin"), productCtrl.remove);

// Rotas (api/add_route.php / update_route_status.php / delete_route.php)
router.post("/routes", requireRole("logistics"), routeCtrl.create);
router.post("/routes/status", requireRole("logistics"), routeCtrl.updateStatus);
router.post("/routes/delete", requireRole("logistics"), routeCtrl.remove);

// Usuarios (api/update_user.php / delete_user.php)
router.post("/users/update", requireRole("admin"), userCtrl.update);
router.post("/users/delete", requireRole("admin"), userCtrl.remove);

module.exports = router;
