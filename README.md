# LogFlow

Solução desenvolvida para otimizar e centralizar o controle de vendas, a gestão logística e o planejamento de rotas de entrega. Projetado a partir de uma demanda real do setor corporativo, o sistema tem como objetivo simplificar a rotina operacional e garantir eficiência na organização de grandes volumes de produtos, pedidos e fluxos de distribuição.

## Requisitos
- Node.js >= 18
- MySQL >= 5.7 em execucao

## Instalacao
```bash
npm install
cp .env.example .env   # edite as credenciais do MySQL
npm start              # ou: npm run dev (reinicio automatico)
```
Acesse http://localhost:3000

O esquema, as tabelas e os seeds (mesmo DDL do includes/database.php) sao criados
automaticamente na primeira execucao, como no legado.

## Usuarios de teste (identicos ao legado)
| Papel       | E-mail                  | Senha    |
|-------------|-------------------------|----------|
| Vendedor    | joao@padaria.com        | 123456   |
| Vendedor    | maria@padaria.com       | 123456   |
| Vendedor    | carlos@padaria.com      | 123456   |
| Logistica   | logistica@padaria.com   | admin123 |
| Administrador | admin@padaria.com     | admin123 |

## Estrutura
```
projeto_final/
├── front_end/                 camada View do MVC + assets estaticos
│   ├── views/                 EJS + Bootstrap 5 (login, dashboard por papel, partials)
│   └── public/                css/main.css e js/main.js (servidos por express.static)
└── back_end/
    ├── package.json  .env.example  .gitignore
    └── src/
        ├── server.js / app.js
        ├── config/            variaveis de ambiente + caminhos do front_end
        ├── constants/         constantes do legado (config.php)
        ├── database/          pool mysql2/promise + bootstrap do esquema
        ├── models/            persistencia exclusiva (user, product, order, route)
        ├── controllers/       logica de negocio (auth, dashboard, product, order, route, user)
        ├── routes/            roteamento centralizado (index.js)
        ├── middleware/        auth (sessao/papeis) + tratamento central de erros
        └── utils/             formatMoney, asyncHandler, toArray, sanitizacao
```
O back-end localiza o front-end em `../front_end` (sobrescreva com `FRONT_END_DIR` no .env).
Execute `npm install` e `npm start` dentro de `back_end/`.

## Fidelidade funcional (resumo)
- Mesmo DDL do MySQL (users, products, orders, order_items, routes, route_orders).
- Login compara email+senha como no legado (texto plano — ver nota de seguranca).
- Codigos de pedido/rota: PED-XXX / ROT-XXX via COUNT+1 (mesma formula do PHP).
- Total do pedido = soma(price x quantity); exclusao so de pedidos 'pending'.
- Rotas: criar associa pedidos e marca 'routed'; excluir volta pedidos a 'pending'.
- Regras admin: nao excluir o ultimo admin, nao excluir a si mesmo, nao rebaixar
  o proprio papel, e-mail unico, senha >= 6 quando informada (mesmas mensagens/redirects).
- Redirecionamentos PRG com ?tab=...&error=.../success=... identicos ao legado.

## Notas de seguranca
1. SQL Injection eliminado: todas as queries usam prepared statements (namedPlaceholders).
2. XSS: EJS escapa saidas por padrao (<%= %>) nos pontos equivalentes ao htmlspecialchars.
3. Credenciais isoladas em .env (nunca no codigo).
4. ATENCAO: senhas seguem em texto plano por fidelidade ao legado. Recomenda-se
   migracao futura para bcrypt em etapa separada (exige recadastro das senhas).
