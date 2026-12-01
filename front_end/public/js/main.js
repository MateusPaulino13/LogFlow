// Sistema de toast herdado do footer.php — mensagens via query string (?error=/?success=),
// identico ao comportamento do legado.
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast align-items-center text-bg-' + (type === 'error' ? 'danger' : 'success') + ' border-0 show mb-2';
  toast.innerHTML = '<div class="d-flex"><div class="toast-body"><i class="fas fa-' +
    (type === 'error' ? 'exclamation-circle' : 'check-circle') + ' me-2"></i>' + message + '</div></div>';
  container.appendChild(toast);
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
}

// Impressao de rota herdada do footer.php
function printRoute(routeId) {
  const printWindow = window.open('', '_blank');
  const routeCard = document.getElementById('route-print-' + routeId);
  if (routeCard && printWindow) {
    printWindow.document.write('<html><head><title>Rota de Entrega</title></head><body>' +
      routeCard.innerHTML + '</body></html>');
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 250);
  }
}

(function () {
  const params = new URLSearchParams(window.location.search);
  const errors = {
    '1': 'Dados invalidos. Verifique os campos.',
    'method': 'Metodo nao permitido.',
    'invalid': 'ID invalido.',
    'cant_delete_self': 'Voce nao pode excluir a si mesmo.',
    'last_admin': 'Nao e possivel excluir o ultimo administrador.',
    'empty': 'Preencha todos os campos obrigatorios.',
    'invalid_role': 'Papel invalido.',
    'cant_change_own_role': 'Voce nao pode alterar o proprio papel de administrador.',
    'email_exists': 'Este e-mail ja esta cadastrado.',
    'password_short': 'A senha deve ter pelo menos 6 caracteres.'
  };
  const successes = { deleted: 'Usuario excluido com sucesso.', updated: 'Usuario atualizado com sucesso.' };
  if (params.get('error') && errors[params.get('error')]) showToast(errors[params.get('error')], 'error');
  if (params.get('success') && successes[params.get('success')]) showToast(successes[params.get('success')]);
})();
