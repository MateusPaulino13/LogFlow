// Tratamento robusto e centralizado de exceções nas rotas/controllers.
function notFoundHandler(req, res) {
  res.status(404).send('Página não encontrada');
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[LogFlow] Erro não tratado:', err);
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.publicMessage || 'Erro interno do servidor' });
}

module.exports = { notFoundHandler, errorHandler };
