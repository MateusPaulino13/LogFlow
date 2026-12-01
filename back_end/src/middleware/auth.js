// Espelha isAuthenticated/requireAuth/requireRole do legado (sessão PHP -> express-session).
function getCurrentUser(req) {
  return req.session.user ?? null;
}

function isAuthenticated(req) {
  return !!req.session.user;
}

function requireAuth(req, res, next) {
  if (!isAuthenticated(req)) {
    return res.redirect('/'); // equivalente ao header('Location: index.php')
  }
  next();
}

// Fidelidade: admin sempre passa (mesma regra do requireRole do PHP).
function requireRole(role) {
  return (req, res, next) => {
    if (!isAuthenticated(req)) {
      return res.redirect('/');
    }
    const user = getCurrentUser(req);
    if (user.role !== role && user.role !== 'admin') {
      return res.redirect('/dashboard'); // equivalente ao header('Location: dashboard.php')
    }
    next();
  };
}

module.exports = { getCurrentUser, isAuthenticated, requireAuth, requireRole };
