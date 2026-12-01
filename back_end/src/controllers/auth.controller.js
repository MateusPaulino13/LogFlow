// Controller de autenticacao — equivalente a index.php + logout.php.
const userModel = require('../models/user.model');
const { isAuthenticated } = require('../middleware/auth');
const { asyncHandler } = require('../utils/helpers');

// GET / — exibe login ou redireciona se autenticado (redirectByRole do PHP).
function showLogin(req, res) {
  if (isAuthenticated(req)) return res.redirect('/dashboard');
  return res.render('login', { error: null });
}

// POST / — login: mesma query e mesma mensagem de erro do legado.
const login = asyncHandler(async (req, res) => {
  if (isAuthenticated(req)) return res.redirect('/dashboard');
  const email = String(req.body.email ?? '');
  const password = String(req.body.password ?? '');

  const user = await userModel.findByEmailAndPassword(email, password);
  if (user) {
    req.session.user = { // identico ao $_SESSION['user'] do PHP
      id: user.id, name: user.name, email: user.email, role: user.role,
    };
    return res.redirect('/dashboard'); // redirectByRole()
  }
  return res.render('login', { error: 'E-mail ou senha incorretos' });
});

// GET /logout — equivalente a logout.php
function logout(req, res) {
  req.session.destroy(() => res.redirect('/'));
}

module.exports = { showLogin, login, logout };
