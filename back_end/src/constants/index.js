// Fidelidade total com includes/config.php do legado PHP.
// ATENÇÃO: senhas em texto plano preservadas propositalmente por fidelidade
// funcional (o legado as armazena assim). NÃO alterar sem migração de dados.

const APP_USERS = [
  { id: 1, name: 'João Pereira',  email: 'joao@padaria.com',      password: '123456',   role: 'salesperson' },
  { id: 2, name: 'Maria Garcia',  email: 'maria@padaria.com',     password: '123456',   role: 'salesperson' },
  { id: 3, name: 'Carlos Lopes',  email: 'carlos@padaria.com',    password: '123456',   role: 'salesperson' },
  { id: 4, name: 'Ana Rodrigues', email: 'logistica@padaria.com', password: 'admin123', role: 'logistics'   },
  { id: 5, name: 'Administrador', email: 'admin@padaria.com',     password: 'admin123', role: 'admin'       },
];

const DEFAULT_PRODUCTS = [
  { name: 'Pão Branco',            price: 25 },
  { name: 'Pão Integral',          price: 30 },
  { name: 'Croissant',             price: 35 },
  { name: 'Baguete',               price: 40 },
  { name: 'Pão de Centeio',        price: 32 },
  { name: 'Rolinhos de Canela',    price: 28 },
  { name: 'Rosquinhas',            price: 22 },
  { name: 'Conchas (Pan Dulce)',   price: 26 },
  { name: 'Pão de Manteiga',       price: 38 },
  { name: 'Pãezinhos',             price: 18 },
];

const ORDER_STATUS_LABELS = { pending: 'Pendente', routed: 'Em Rota', delivered: 'Entregue' };
const ROUTE_STATUS_LABELS = { planned: 'Planejada', in_progress: 'Em Andamento', completed: 'Concluída' };

// Badges Tailwind do legado mapeados para utilitários Bootstrap mais próximos.
const ORDER_STATUS_BADGES = {
  pending:   'text-bg-warning',
  routed:    'text-bg-primary',
  delivered: 'text-bg-success',
};
const ROUTE_STATUS_BADGES = {
  planned:     'text-bg-secondary',
  in_progress: 'text-bg-primary',
  completed:   'text-bg-success',
};

const ROLE_LABELS = { salesperson: 'Vendedor', logistics: 'Logística', admin: 'Administrador' };
const ROLE_ICONS  = { salesperson: 'fa-bread-slice', logistics: 'fa-truck', admin: 'fa-cog' };

module.exports = {
  APP_USERS, DEFAULT_PRODUCTS,
  ORDER_STATUS_LABELS, ROUTE_STATUS_LABELS,
  ORDER_STATUS_BADGES, ROUTE_STATUS_BADGES,
  ROLE_LABELS, ROLE_ICONS,
};
