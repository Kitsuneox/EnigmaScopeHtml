/**
 * APP - Logique principale de l'application
 */

const DEV = true; // Mode développement

// Notifications (exemple)
const notifs = [
  {
    icon: 'message-circle',
    text: '<strong>ChasseurDeTresor42</strong> a répondu',
    time: '2h'
  },
  {
    icon: 'heart',
    text: 'Votre analyse a reçu <strong>12 likes</strong>',
    time: '5h'
  },
  {
    icon: 'at-sign',
    text: '<strong>EnigmaHunter</strong> vous a mentionné',
    time: 'Hier'
  }
];

// Navigation entre les pages
function nav(page, forumId) {
  // Vérification auth pour le dashboard
  if (page === 'dashboard' && !user) {
    toast('Veuillez vous connecter', 'warning');
    return;
  }
  
  // Vérification abonnement premium pour l'outil IA
  if (page === 'tool') {
    if (!user) {
      toast('Veuillez vous connecter', 'warning');
      return;
    }
    if (!hasPremium()) {
      openModal('subscribeM');
      return;
    }
  }

  // Désactive toutes les pages
  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));

  // Active la page demandée
  document.getElementById('page-' + page).classList.add('active');

  // Met à jour la navigation active
  document.querySelectorAll('.nav-l, .mob-l').forEach((link) => {
    link.classList.toggle('active', link.dataset?.page === page);
  });

  // Si c'est un forum, affiche le forum spécifique
  if (page === 'forum' && forumId) {
    currentForum = forumId;
    renderForum(forumId);
  }

  window.scrollTo(0, 0);
  lucide.createIcons();
}

// Affiche les notifications
function renderNotifs() {
  document.getElementById('notifL').innerHTML = notifs
    .map(
      (n) => `
    <div class="notif-i">
      <div class="notif-icon">
        <i data-lucide="${n.icon}"></i>
      </div>
      <div class="notif-c">
        <div class="notif-t">${n.text}</div>
        <div class="notif-time">${n.time}</div>
      </div>
    </div>
  `
    )
    .join('');

  lucide.createIcons();
}

// Initialisation au chargement du DOM
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();

  // Timer splash screen (4 secondes)
  const DURATION = 4000;
  const timerEl = document.getElementById('timer');
  const msgEl = document.getElementById('loaderMsg');
  const startTime = performance.now();

  function tick(now) {
    const elapsed = now - startTime;
    const remaining = Math.max(0, (DURATION - elapsed) / 1000);
    timerEl.textContent = remaining.toFixed(1) + 's';

    if (elapsed < 2000) {
      msgEl.textContent = "L'Œil s'éveille...";
    } else if (elapsed < 2800) {
      msgEl.textContent = 'Le Savoir se révèle...';
    } else {
      msgEl.textContent = 'Bienvenue, Initié...';
    }

    if (remaining > 0) {
      requestAnimationFrame(tick);
    } else {
      setTimeout(() => {
        document.getElementById('splash').classList.add('hidden');
        document.getElementById('app').classList.add('show');

        // Masque le mode dev si pas en DEV
        if (!DEV) {
          document.getElementById('devB').classList.add('hidden');
          document.getElementById('devBtn').style.display = 'none';
          document.getElementById('devBtnPremium').style.display = 'none';
        }

        // Charge les données
        loadProjects();
        loadStats();
        renderNotifs();
        lucide.createIcons();
      }, 400);
    }
  }

  requestAnimationFrame(tick);
});