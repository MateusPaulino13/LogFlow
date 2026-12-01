const config = require("./config");
const { getPool } = require("./database/connection");

(async () => {
  await getPool();
  const app = require("./app");
  app.listen(config.port, () => {
    console.log(
      `LogFlow (Node.js) disponivel em http://localhost:${config.port}`,
    );
  });
})().catch((err) => {
  console.error("Falha ao iniciar:", err);
  process.exit(1);
});
