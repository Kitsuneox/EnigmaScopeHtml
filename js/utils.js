/**
 * UTILS - Fonctions utilitaires
 */

// Échappe le HTML pour éviter les injections XSS
function esc(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Affiche une notification toast
function toast(msg, type = 'success') {
  const container = document.getElementById('toastC');
  const icons = {
    success: 'check-circle',
    error: 'x-circle',
    warning: 'alert-triangle'
  };

  const toastEl = document.createElement('div');
  toastEl.className = `toast ${type}`;
  toastEl.innerHTML = `
    <i data-lucide="${icons[type]}" class="toast-i"></i>
    <span class="toast-m">${esc(msg)}</span>
    <button class="toast-x" onclick="this.parentElement.remove()">
      <i data-lucide="x"></i>
    </button>
  `;

  container.appendChild(toastEl);
  lucide.createIcons();

  setTimeout(() => {
    toastEl.classList.add('hiding');
    setTimeout(() => toastEl.remove(), 300);
  }, 4000);
}

// Formate une date en temps relatif
function fmtDate(dateString) {
  const date = new Date(dateString);
  const diff = Date.now() - date.getTime();

  if (diff < 60000) return "À l'instant";
  if (diff < 3600000) return Math.floor(diff / 60000) + ' min';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h';
  return Math.floor(diff / 86400000) + 'j';
}

// Gestion des modales
function openModal(id) {
  document.getElementById(id).classList.add('show');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('show');
}

// Gestion du menu mobile
function toggleMob() {
  document.getElementById('mobM').classList.toggle('show');
}

// Ferme les dropdowns au clic externe
document.addEventListener('click', (e) => {
  if (!e.target.closest('.av-w')) {
    document.getElementById('dd')?.classList.remove('show');
  }
  if (!e.target.closest('.proj-sel')) {
    document.getElementById('projM')?.classList.remove('show');
  }
});

// Export pour utilisation dans d'autres fichiers
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { esc, toast, fmtDate, openModal, closeModal, toggleMob };
}
