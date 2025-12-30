/**
 * FORUMS - Gestion des forums et discussions
 */

let currentForum = 'chouette';

// Base de données des threads (exemple)
const threads = [
  {
    id: 1,
    title: 'Nouvelle interprétation de la 530',
    excerpt:
      'Après des mois de recherche, je pense avoir trouvé une piste concernant Bourges...',
    author: 'ChasseurPro',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chasseur',
    replies: 42,
    time: '2h',
    unread: true
  },
  {
    id: 2,
    title: 'La lumière de 780 : analyse complète',
    excerpt: 'Suite à ma visite sur le terrain, voici mes observations détaillées...',
    author: 'EnigmaHunter',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=enigma',
    replies: 28,
    time: '5h',
    unread: false
  },
  {
    id: 3,
    title: 'La boussole et ses secrets',
    excerpt: "Discussion sur l'orientation et les directions...",
    author: 'MaxFan',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=max',
    replies: 89,
    time: 'Hier',
    unread: true
  },
  {
    id: 4,
    title: 'Bourges : confirmations et pistes',
    excerpt: 'Après plusieurs visites sur le terrain...',
    author: 'ChercheurOr',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chercheur',
    replies: 156,
    time: '2j',
    unread: false
  }
];

// Affiche un forum spécifique
function renderForum(forumId) {
  const titles = {
    chouette: "La Chouette d'Or",
    dorian: 'Le Trésor de Dorian',
    masque: 'Le Masque de Fer',
    general: 'Discussions Générales'
  };

  const subtitles = {
    chouette: 'La légendaire chasse de Max Valentin',
    dorian: 'Énigmes artistiques',
    masque: 'Le mystère du prisonnier',
    general: 'Échanges entre passionnés'
  };

  document.getElementById('forumT').textContent = titles[forumId] || 'Forum';
  document.getElementById('forumST').textContent = subtitles[forumId] || '';
  document.getElementById('forumBC').textContent = titles[forumId] || 'Forum';
  document.getElementById('newThBtn').style.display = user ? 'flex' : 'none';

  // Affiche les threads
  document.getElementById('threadL').innerHTML = threads
    .map(
      (thread) => `
    <article class="th-i" onclick="toast('Ouverture du fil...')">
      <div class="th-av">
        <img src="${thread.avatar}" alt="">
      </div>
      <div class="th-c">
        <h3 class="th-t">
          ${thread.unread ? '<span class="unread"></span>' : ''}
          ${esc(thread.title)}
        </h3>
        <p class="th-ex">${esc(thread.excerpt)}</p>
        <div class="th-m">
          <span>
            <i data-lucide="user"></i>
            ${esc(thread.author)}
          </span>
        </div>
      </div>
      <div class="th-stats">
        <div class="th-r">
          <i data-lucide="message-circle"></i>
          ${thread.replies}
        </div>
        <div class="th-time">${thread.time}</div>
      </div>
    </article>
  `
    )
    .join('');

  lucide.createIcons();
}

// Crée un nouveau thread
function createThread() {
  const title = document.getElementById('thTitle').value.trim();
  const content = document.getElementById('thContent').value.trim();

  if (!title || !content) {
    toast('Remplissez tous les champs', 'warning');
    return;
  }

  threads.unshift({
    id: Date.now(),
    title,
    excerpt: content.slice(0, 100),
    author: user.name,
    avatar: user.avatar,
    replies: 0,
    time: "À l'instant",
    unread: false
  });

  renderForum(currentForum);
  closeModal('newThreadM');
  document.getElementById('thTitle').value = '';
  document.getElementById('thContent').value = '';
  toast('Sujet créé');
}
