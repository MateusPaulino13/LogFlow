const path = require('path');
require('dotenv').config();

// Raiz do front-end (camada View + assets estaticos), irma de back_end/.
const frontEndDir = process.env.FRONT_END_DIR
  || path.resolve(__dirname, '..', '..', '..', 'front_end');

module.exports = {
  paths: {
    frontEnd: frontEndDir,
    views: path.join(frontEndDir, 'views'),
    public: path.join(frontEndDir, 'public'),
  },
  appName: process.env.APP_NAME || 'Padaria O Trigo - Sistema de Pedidos e Rotas',
  port: parseInt(process.env.PORT || '3000', 10),
  sessionSecret: process.env.SESSION_SECRET || 'dev-inseguro-altere-me',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'padaria',
  },
};
