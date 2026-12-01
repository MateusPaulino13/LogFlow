// number_format($amount, 2, ',', '.') do PHP -> 'R$ 1.234,56'
function formatMoney(amount) {
  const n = Number(amount) || 0;
  const [intPart, decPart] = n.toFixed(2).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${grouped},${decPart}`;
}

// Wrapper para rotas async do Express (tratamento central de exceções).
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

// body-parser/qs converte items[0..20] em array, mas acima de 20 indices devolve
// objeto ({ '21': {...} }). Normaliza ambos (e valor unico/ausente) para array.
function toArray(value) {
  if (value == null) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "object") return Object.values(value);
  return [value];
}

// Fidelidade: data no formato date('Y-m-d') do PHP.
function todayYMD() {
  const d = new Date();
  const pad = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Sanitização básica de saída para HTML (equivalente ao htmlspecialchars do PHP).
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Escape de % e _ para LIKE, evitando wildcard injection (PHP não fazia; melhoria de segurança sem mudar resultado).
function likeTerm(search) {
  return `%${String(search).replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
}

module.exports = {
  formatMoney,
  asyncHandler,
  toArray,
  todayYMD,
  escapeHtml,
  likeTerm,
};
