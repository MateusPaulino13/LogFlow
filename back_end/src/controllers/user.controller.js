// Controller de usuarios — equivalente a api/update_user.php e api/delete_user.php.
// TODAS as guardas do legado preservadas na mesma ordem de avaliacao.
const userModel = require('../models/user.model');
const { getCurrentUser } = require('../middleware/auth');
const { asyncHandler } = require('../utils/helpers');

const update = asyncHandler(async (req, res) => {
  const user = getCurrentUser(req);
  const back = (params) => res.redirect(`/dashboard?tab=users&${params}`);

  const userId = parseInt(req.body.user_id ?? 0, 10);
  const name = String(req.body.user_name ?? '').trim();
  const email = String(req.body.user_email ?? '').trim();
  const role = String(req.body.user_role ?? '');
  const password = String(req.body.user_password ?? '');

  if (userId <= 0 || !name || !email || !role) return back('error=empty');
  if (!['salesperson', 'logistics', 'admin'].includes(role)) return back('error=invalid_role');
  if (userId === user.id && role !== 'admin') return back('error=cant_change_own_role');
  if (await userModel.emailExists(email, userId)) return back('error=email_exists');

  let updatePassword = null;
  if (password) {
    if (password.length < 6) return back('error=password_short');
    updatePassword = password;
  }

  await userModel.update(userId, name, email, role, updatePassword);

  // Atualiza a sessao se editar a si mesmo (fidelidade com $_SESSION['user'])
  if (userId === user.id) {
    req.session.user = { ...req.session.user, name, email, role };
  }
  return back('success=updated');
});

const remove = asyncHandler(async (req, res) => {
  const user = getCurrentUser(req);
  const userId = parseInt(req.body.user_id ?? 0, 10);

  if (userId <= 0) return res.redirect('/dashboard?tab=users&error=invalid');
  if (userId === user.id) return res.redirect('/dashboard?tab=users&error=cant_delete_self');

  const result = await userModel.remove(userId); // false = ultimo admin
  return result
    ? res.redirect('/dashboard?tab=users&success=deleted')
    : res.redirect('/dashboard?tab=users&error=last_admin');
});

module.exports = { update, remove };
