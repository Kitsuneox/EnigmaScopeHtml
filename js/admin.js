/**
 * ADMIN - Gestion des modules de forum et des utilisateurs
 */

// Base de données des modules de forum
let forumModules = [
  {
    id: 'chouette',
    name: "La Chouette d'Or",
    description: 'La légendaire chasse de Max Valentin depuis 1993.',
    icon: 'owl',
    color: 'gold',
    active: true,
    createdAt: '2024-01-01T00:00:00Z',
    submodules: [
      { id: 'chouette-530', name: '530 - Ouverture', active: true },
      { id: 'chouette-780', name: '780 - Premier pas', active: true },
      { id: 'chouette-470', name: '470 - Ce n\'est le bon chemin', active: true },
      { id: 'chouette-general', name: 'Discussions générales', active: true }
    ]
  },
  {
    id: 'dorian',
    name: 'Le Trésor de Dorian',
    description: 'Énigmes artistiques à travers les musées de France.',
    icon: 'gem',
    color: 'emerald',
    active: true,
    createdAt: '2024-02-15T00:00:00Z',
    submodules: [
      { id: 'dorian-enigmes', name: 'Énigmes', active: true },
      { id: 'dorian-indices', name: 'Indices visuels', active: true }
    ]
  },
  {
    id: 'masque',
    name: 'Le Masque de Fer',
    description: 'Percez le mystère du célèbre prisonnier.',
    icon: 'mask',
    color: 'rose',
    active: true,
    createdAt: '2024-03-10T00:00:00Z',
    submodules: [
      { id: 'masque-histoire', name: 'Contexte historique', active: true },
      { id: 'masque-theories', name: 'Théories', active: true }
    ]
  },
  {
    id: 'general',
    name: 'Discussions Générales',
    description: 'Échangez sur les techniques de recherche.',
    icon: 'compass',
    color: 'sapphire',
    active: true,
    createdAt: '2024-01-01T00:00:00Z',
    submodules: [
      { id: 'general-techniques', name: 'Techniques', active: true },
      { id: 'general-outils', name: 'Outils', active: true },
      { id: 'general-presentations', name: 'Présentations', active: true }
    ]
  }
];

// Base de données des utilisateurs (simulation)
let registeredUsers = [
  {
    id: 'user1',
    name: 'ChasseurPro',
    email: 'chasseur@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chasseur',
    role: 'user',
    subscription: 'premium',
    status: 'active',
    registeredAt: '2024-01-15T10:30:00Z',
    lastLogin: '2024-12-29T14:20:00Z',
    posts: 127,
    warnings: 0
  },
  {
    id: 'user2',
    name: 'EnigmaHunter',
    email: 'enigma@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=enigma',
    role: 'moderator',
    subscription: 'premium',
    status: 'active',
    registeredAt: '2024-02-20T08:15:00Z',
    lastLogin: '2024-12-30T09:45:00Z',
    posts: 89,
    warnings: 0
  },
  {
    id: 'user3',
    name: 'MaxFan',
    email: 'maxfan@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=max',
    role: 'user',
    subscription: 'free',
    status: 'active',
    registeredAt: '2024-03-05T16:45:00Z',
    lastLogin: '2024-12-28T11:30:00Z',
    posts: 45,
    warnings: 1
  },
  {
    id: 'user4',
    name: 'ChercheurOr',
    email: 'chercheur@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chercheur',
    role: 'user',
    subscription: 'free',
    status: 'suspended',
    registeredAt: '2024-04-12T09:00:00Z',
    lastLogin: '2024-12-01T08:00:00Z',
    posts: 23,
    warnings: 3
  },
  {
    id: 'user5',
    name: 'NouveauVenu',
    email: 'nouveau@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nouveau',
    role: 'user',
    subscription: 'free',
    status: 'pending',
    registeredAt: '2024-12-29T18:00:00Z',
    lastLogin: null,
    posts: 0,
    warnings: 0
  }
];

// Variables d'état
let currentEditModule = null;
let currentEditSubmodule = null;
let currentEditUser = null;

// ==================== GESTION DES MODULES ====================

// Affiche la liste des modules
function renderModules() {
  const container = document.getElementById('modulesList');
  if (!container) return;

  if (!forumModules.length) {
    container.innerHTML = `
      <div class="empty-state">
        <i data-lucide="folder-plus"></i>
        <p>Aucun module créé</p>
        <button class="btn btn-p" onclick="openModal('addModuleM')">
          <i data-lucide="plus"></i>
          Créer un module
        </button>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  container.innerHTML = forumModules.map(module => `
    <div class="module-card ${!module.active ? 'inactive' : ''}" data-id="${module.id}">
      <div class="module-header">
        <div class="module-icon ${module.color}">
          <i data-lucide="${getModuleIcon(module.icon)}"></i>
        </div>
        <div class="module-info">
          <h3>${esc(module.name)}</h3>
          <p>${esc(module.description)}</p>
        </div>
        <div class="module-actions">
          <button class="btn btn-g btn-icon" onclick="toggleModuleStatus('${module.id}')" title="${module.active ? 'Désactiver' : 'Activer'}">
            <i data-lucide="${module.active ? 'eye' : 'eye-off'}"></i>
          </button>
          <button class="btn btn-g btn-icon" onclick="editModule('${module.id}')" title="Modifier">
            <i data-lucide="edit"></i>
          </button>
          <button class="btn btn-g btn-icon danger" onclick="confirmDeleteModule('${module.id}')" title="Supprimer">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>
      <div class="module-submodules">
        <div class="submodules-header">
          <span><i data-lucide="folder"></i> ${module.submodules.length} sous-module(s)</span>
          <button class="btn btn-g btn-sm" onclick="openAddSubmodule('${module.id}')">
            <i data-lucide="plus"></i>
            Ajouter
          </button>
        </div>
        <div class="submodules-list">
          ${module.submodules.map(sub => `
            <div class="submodule-item ${!sub.active ? 'inactive' : ''}">
              <span class="submodule-name">
                <i data-lucide="hash"></i>
                ${esc(sub.name)}
              </span>
              <div class="submodule-actions">
                <button class="btn-mini" onclick="toggleSubmoduleStatus('${module.id}', '${sub.id}')" title="${sub.active ? 'Désactiver' : 'Activer'}">
                  <i data-lucide="${sub.active ? 'eye' : 'eye-off'}"></i>
                </button>
                <button class="btn-mini" onclick="editSubmodule('${module.id}', '${sub.id}')" title="Modifier">
                  <i data-lucide="edit"></i>
                </button>
                <button class="btn-mini danger" onclick="deleteSubmodule('${module.id}', '${sub.id}')" title="Supprimer">
                  <i data-lucide="trash-2"></i>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `).join('');

  lucide.createIcons();
}

// Récupère l'icône du module
function getModuleIcon(iconName) {
  const icons = {
    'owl': 'bird',
    'gem': 'gem',
    'mask': 'venetian-mask',
    'compass': 'compass',
    'scroll': 'scroll',
    'map': 'map',
    'key': 'key',
    'crown': 'crown',
    'star': 'star',
    'book': 'book-open'
  };
  return icons[iconName] || 'folder';
}

// Ajoute un nouveau module
function addModule() {
  const name = document.getElementById('moduleName').value.trim();
  const description = document.getElementById('moduleDesc').value.trim();
  const icon = document.getElementById('moduleIcon').value;
  const color = document.getElementById('moduleColor').value;

  if (!name) {
    toast('Entrez un nom pour le module', 'warning');
    return;
  }

  const id = name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
  
  if (forumModules.some(m => m.id === id)) {
    toast('Un module avec ce nom existe déjà', 'error');
    return;
  }

  forumModules.push({
    id,
    name,
    description,
    icon,
    color,
    active: true,
    createdAt: new Date().toISOString(),
    submodules: []
  });

  saveModules();
  renderModules();
  closeModal('addModuleM');
  resetModuleForm();
  toast('Module créé avec succès');
}

// Modifie un module existant
function editModule(moduleId) {
  const module = forumModules.find(m => m.id === moduleId);
  if (!module) return;

  currentEditModule = moduleId;
  document.getElementById('editModuleName').value = module.name;
  document.getElementById('editModuleDesc').value = module.description;
  document.getElementById('editModuleIcon').value = module.icon;
  document.getElementById('editModuleColor').value = module.color;
  
  openModal('editModuleM');
}

// Sauvegarde les modifications d'un module
function saveModuleEdit() {
  if (!currentEditModule) return;

  const module = forumModules.find(m => m.id === currentEditModule);
  if (!module) return;

  module.name = document.getElementById('editModuleName').value.trim();
  module.description = document.getElementById('editModuleDesc').value.trim();
  module.icon = document.getElementById('editModuleIcon').value;
  module.color = document.getElementById('editModuleColor').value;

  saveModules();
  renderModules();
  closeModal('editModuleM');
  currentEditModule = null;
  toast('Module modifié');
}

// Active/désactive un module
function toggleModuleStatus(moduleId) {
  const module = forumModules.find(m => m.id === moduleId);
  if (!module) return;

  module.active = !module.active;
  saveModules();
  renderModules();
  toast(module.active ? 'Module activé' : 'Module désactivé');
}

// Confirme la suppression d'un module
function confirmDeleteModule(moduleId) {
  const module = forumModules.find(m => m.id === moduleId);
  if (!module) return;

  currentEditModule = moduleId;
  document.getElementById('deleteModuleName').textContent = module.name;
  openModal('deleteModuleM');
}

// Supprime un module
function deleteModule() {
  if (!currentEditModule) return;

  forumModules = forumModules.filter(m => m.id !== currentEditModule);
  saveModules();
  renderModules();
  closeModal('deleteModuleM');
  currentEditModule = null;
  toast('Module supprimé');
}

// ==================== GESTION DES SOUS-MODULES ====================

// Ouvre le modal d'ajout de sous-module
function openAddSubmodule(moduleId) {
  currentEditModule = moduleId;
  document.getElementById('submoduleName').value = '';
  openModal('addSubmoduleM');
}

// Ajoute un sous-module
function addSubmodule() {
  if (!currentEditModule) return;

  const module = forumModules.find(m => m.id === currentEditModule);
  if (!module) return;

  const name = document.getElementById('submoduleName').value.trim();
  if (!name) {
    toast('Entrez un nom pour le sous-module', 'warning');
    return;
  }

  const id = `${module.id}-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

  module.submodules.push({
    id,
    name,
    active: true
  });

  saveModules();
  renderModules();
  closeModal('addSubmoduleM');
  currentEditModule = null;
  toast('Sous-module ajouté');
}

// Modifie un sous-module
function editSubmodule(moduleId, submoduleId) {
  const module = forumModules.find(m => m.id === moduleId);
  if (!module) return;

  const submodule = module.submodules.find(s => s.id === submoduleId);
  if (!submodule) return;

  currentEditModule = moduleId;
  currentEditSubmodule = submoduleId;
  document.getElementById('editSubmoduleName').value = submodule.name;
  openModal('editSubmoduleM');
}

// Sauvegarde les modifications d'un sous-module
function saveSubmoduleEdit() {
  if (!currentEditModule || !currentEditSubmodule) return;

  const module = forumModules.find(m => m.id === currentEditModule);
  if (!module) return;

  const submodule = module.submodules.find(s => s.id === currentEditSubmodule);
  if (!submodule) return;

  submodule.name = document.getElementById('editSubmoduleName').value.trim();

  saveModules();
  renderModules();
  closeModal('editSubmoduleM');
  currentEditModule = null;
  currentEditSubmodule = null;
  toast('Sous-module modifié');
}

// Active/désactive un sous-module
function toggleSubmoduleStatus(moduleId, submoduleId) {
  const module = forumModules.find(m => m.id === moduleId);
  if (!module) return;

  const submodule = module.submodules.find(s => s.id === submoduleId);
  if (!submodule) return;

  submodule.active = !submodule.active;
  saveModules();
  renderModules();
  toast(submodule.active ? 'Sous-module activé' : 'Sous-module désactivé');
}

// Supprime un sous-module
function deleteSubmodule(moduleId, submoduleId) {
  const module = forumModules.find(m => m.id === moduleId);
  if (!module) return;

  module.submodules = module.submodules.filter(s => s.id !== submoduleId);
  saveModules();
  renderModules();
  toast('Sous-module supprimé');
}

// ==================== GESTION DES UTILISATEURS ====================

// Affiche la liste des utilisateurs
function renderUsers(filter = 'all') {
  const container = document.getElementById('usersList');
  if (!container) return;

  let filteredUsers = [...registeredUsers];

  // Applique le filtre
  if (filter !== 'all') {
    filteredUsers = filteredUsers.filter(u => u.status === filter);
  }

  // Trie par date d'inscription (plus récent en premier)
  filteredUsers.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));

  if (!filteredUsers.length) {
    container.innerHTML = `
      <div class="empty-state">
        <i data-lucide="users"></i>
        <p>Aucun utilisateur trouvé</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  container.innerHTML = filteredUsers.map(user => `
    <div class="user-card" data-id="${user.id}">
      <div class="user-avatar">
        <img src="${user.avatar}" alt="${esc(user.name)}">
        <span class="user-status-dot ${user.status}"></span>
      </div>
      <div class="user-info">
        <div class="user-name-row">
          <h4>${esc(user.name)}</h4>
          ${user.role === 'admin' ? '<span class="role-badge admin">Admin</span>' : ''}
          ${user.role === 'moderator' ? '<span class="role-badge mod">Modérateur</span>' : ''}
          ${user.subscription === 'premium' ? '<span class="sub-badge premium"><i data-lucide="crown"></i></span>' : ''}
        </div>
        <p class="user-email">${esc(user.email)}</p>
        <div class="user-meta">
          <span><i data-lucide="calendar"></i> Inscrit le ${formatDate(user.registeredAt)}</span>
          <span><i data-lucide="message-square"></i> ${user.posts} messages</span>
          ${user.warnings > 0 ? `<span class="warning-count"><i data-lucide="alert-triangle"></i> ${user.warnings} avert.</span>` : ''}
        </div>
      </div>
      <div class="user-actions">
        <span class="user-status-badge ${user.status}">${getStatusLabel(user.status)}</span>
        <div class="user-btns">
          <button class="btn btn-g btn-icon" onclick="viewUser('${user.id}')" title="Voir le profil">
            <i data-lucide="eye"></i>
          </button>
          <button class="btn btn-g btn-icon" onclick="editUser('${user.id}')" title="Modifier">
            <i data-lucide="edit"></i>
          </button>
          <button class="btn btn-g btn-icon" onclick="openUserActions('${user.id}')" title="Actions">
            <i data-lucide="more-vertical"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');

  lucide.createIcons();
}

// Récupère le label du statut
function getStatusLabel(status) {
  const labels = {
    'active': 'Actif',
    'pending': 'En attente',
    'suspended': 'Suspendu',
    'banned': 'Banni'
  };
  return labels[status] || status;
}

// Formate une date
function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Voir le profil d'un utilisateur
function viewUser(userId) {
  const user = registeredUsers.find(u => u.id === userId);
  if (!user) return;

  document.getElementById('viewUserContent').innerHTML = `
    <div class="user-profile-view">
      <div class="profile-header">
        <img src="${user.avatar}" alt="${esc(user.name)}" class="profile-avatar">
        <div class="profile-info">
          <h3>${esc(user.name)}</h3>
          <p>${esc(user.email)}</p>
          <div class="profile-badges">
            <span class="user-status-badge ${user.status}">${getStatusLabel(user.status)}</span>
            ${user.role !== 'user' ? `<span class="role-badge ${user.role === 'admin' ? 'admin' : 'mod'}">${user.role === 'admin' ? 'Admin' : 'Modérateur'}</span>` : ''}
            <span class="sub-badge ${user.subscription}">${user.subscription === 'premium' ? 'Premium' : 'Gratuit'}</span>
          </div>
        </div>
      </div>
      <div class="profile-stats">
        <div class="stat-item">
          <span class="stat-value">${user.posts}</span>
          <span class="stat-label">Messages</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">${user.warnings}</span>
          <span class="stat-label">Avertissements</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">${formatDate(user.registeredAt)}</span>
          <span class="stat-label">Inscription</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">${user.lastLogin ? formatDate(user.lastLogin) : 'Jamais'}</span>
          <span class="stat-label">Dernière connexion</span>
        </div>
      </div>
    </div>
  `;

  openModal('viewUserM');
  lucide.createIcons();
}

// Modifie un utilisateur
function editUser(userId) {
  const user = registeredUsers.find(u => u.id === userId);
  if (!user) return;

  currentEditUser = userId;
  document.getElementById('editUserName').value = user.name;
  document.getElementById('editUserEmail').value = user.email;
  document.getElementById('editUserRole').value = user.role;
  document.getElementById('editUserStatus').value = user.status;
  document.getElementById('editUserSubscription').value = user.subscription;

  openModal('editUserM');
}

// Sauvegarde les modifications d'un utilisateur
function saveUserEdit() {
  if (!currentEditUser) return;

  const user = registeredUsers.find(u => u.id === currentEditUser);
  if (!user) return;

  user.name = document.getElementById('editUserName').value.trim();
  user.email = document.getElementById('editUserEmail').value.trim();
  user.role = document.getElementById('editUserRole').value;
  user.status = document.getElementById('editUserStatus').value;
  user.subscription = document.getElementById('editUserSubscription').value;

  saveUsers();
  renderUsers(document.querySelector('.filter-tab.active')?.dataset.filter || 'all');
  closeModal('editUserM');
  currentEditUser = null;
  toast('Utilisateur modifié');
}

// Ouvre le menu d'actions utilisateur
function openUserActions(userId) {
  const user = registeredUsers.find(u => u.id === userId);
  if (!user) return;

  currentEditUser = userId;
  
  const actionsHtml = `
    <div class="user-actions-menu">
      ${user.status === 'pending' ? `
        <button class="action-btn success" onclick="approveUser()">
          <i data-lucide="check-circle"></i>
          Approuver l'inscription
        </button>
      ` : ''}
      ${user.status === 'active' ? `
        <button class="action-btn warning" onclick="warnUser()">
          <i data-lucide="alert-triangle"></i>
          Envoyer un avertissement
        </button>
        <button class="action-btn warning" onclick="suspendUser()">
          <i data-lucide="pause-circle"></i>
          Suspendre le compte
        </button>
      ` : ''}
      ${user.status === 'suspended' ? `
        <button class="action-btn success" onclick="reactivateUser()">
          <i data-lucide="play-circle"></i>
          Réactiver le compte
        </button>
      ` : ''}
      ${user.status !== 'banned' ? `
        <button class="action-btn danger" onclick="banUser()">
          <i data-lucide="ban"></i>
          Bannir définitivement
        </button>
      ` : ''}
      <div class="action-divider"></div>
      <button class="action-btn" onclick="resetUserPassword()">
        <i data-lucide="key"></i>
        Réinitialiser le mot de passe
      </button>
      <button class="action-btn danger" onclick="confirmDeleteUser()">
        <i data-lucide="trash-2"></i>
        Supprimer le compte
      </button>
    </div>
  `;

  document.getElementById('userActionsContent').innerHTML = actionsHtml;
  openModal('userActionsM');
  lucide.createIcons();
}

// Actions sur les utilisateurs
function approveUser() {
  if (!currentEditUser) return;
  const user = registeredUsers.find(u => u.id === currentEditUser);
  if (user) {
    user.status = 'active';
    saveUsers();
    renderUsers();
    closeModal('userActionsM');
    toast('Utilisateur approuvé');
  }
}

function warnUser() {
  if (!currentEditUser) return;
  const user = registeredUsers.find(u => u.id === currentEditUser);
  if (user) {
    user.warnings++;
    if (user.warnings >= 3) {
      user.status = 'suspended';
      toast('Utilisateur suspendu (3 avertissements)', 'warning');
    } else {
      toast('Avertissement envoyé');
    }
    saveUsers();
    renderUsers();
    closeModal('userActionsM');
  }
}

function suspendUser() {
  if (!currentEditUser) return;
  const user = registeredUsers.find(u => u.id === currentEditUser);
  if (user) {
    user.status = 'suspended';
    saveUsers();
    renderUsers();
    closeModal('userActionsM');
    toast('Compte suspendu');
  }
}

function reactivateUser() {
  if (!currentEditUser) return;
  const user = registeredUsers.find(u => u.id === currentEditUser);
  if (user) {
    user.status = 'active';
    saveUsers();
    renderUsers();
    closeModal('userActionsM');
    toast('Compte réactivé');
  }
}

function banUser() {
  if (!currentEditUser) return;
  const user = registeredUsers.find(u => u.id === currentEditUser);
  if (user) {
    user.status = 'banned';
    saveUsers();
    renderUsers();
    closeModal('userActionsM');
    toast('Utilisateur banni', 'warning');
  }
}

function resetUserPassword() {
  closeModal('userActionsM');
  toast('Email de réinitialisation envoyé');
}

function confirmDeleteUser() {
  if (!currentEditUser) return;
  const user = registeredUsers.find(u => u.id === currentEditUser);
  if (user) {
    document.getElementById('deleteUserName').textContent = user.name;
    closeModal('userActionsM');
    openModal('deleteUserM');
  }
}

function deleteUser() {
  if (!currentEditUser) return;
  registeredUsers = registeredUsers.filter(u => u.id !== currentEditUser);
  saveUsers();
  renderUsers();
  closeModal('deleteUserM');
  currentEditUser = null;
  toast('Utilisateur supprimé');
}

// Filtre les utilisateurs
function filterUsers(filter) {
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.filter === filter);
  });
  renderUsers(filter);
}

// ==================== PERSISTANCE ====================

function saveModules() {
  localStorage.setItem('es_modules', JSON.stringify(forumModules));
}

function loadModulesFromStorage() {
  const stored = localStorage.getItem('es_modules');
  if (stored) {
    forumModules = JSON.parse(stored);
  }
}

function saveUsers() {
  localStorage.setItem('es_users', JSON.stringify(registeredUsers));
}

function loadUsersFromStorage() {
  const stored = localStorage.getItem('es_users');
  if (stored) {
    registeredUsers = JSON.parse(stored);
  }
}

// Reset les formulaires
function resetModuleForm() {
  document.getElementById('moduleName').value = '';
  document.getElementById('moduleDesc').value = '';
  document.getElementById('moduleIcon').value = 'scroll';
  document.getElementById('moduleColor').value = 'gold';
}

// Initialise l'admin
function initAdmin() {
  loadModulesFromStorage();
  loadUsersFromStorage();
}