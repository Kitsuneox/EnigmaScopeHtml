/**
 * AUTH - Gestion de l'authentification et abonnements
 */

let user = null;

// Connexion Google OAuth
function googleLogin() {
  toast('OAuth Google disponible en production', 'warning');
}

// Connexion mode developpement (compte gratuit)
function devLogin() {
  if (!DEV) return;

  user = {
    id: 'dev1',
    name: 'Dev Test',
    email: 'dev@enigmascope.fr',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=dev',
    role: 'user',
    subscription: 'free',
    subscriptionEnd: null
  };

  updateAuthUI();
  toast('Connecte en mode dev (compte gratuit)');
}

// Connexion mode developpement avec abonnement premium
function devLoginPremium() {
  if (!DEV) return;

  user = {
    id: 'dev2',
    name: 'Dev Premium',
    email: 'premium@enigmascope.fr',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=premium',
    role: 'user',
    subscription: 'premium',
    subscriptionEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  };

  updateAuthUI();
  toast('Connecte en mode dev (compte Premium)', 'success');
}

// Connexion mode developpement en tant qu'administrateur
function devLoginAdmin() {
  if (!DEV) return;

  user = {
    id: 'admin1',
    name: 'Admin',
    email: 'admin@enigmascope.fr',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    role: 'admin',
    subscription: 'premium',
    subscriptionEnd: null
  };

  updateAuthUI();
  toast('Connecte en mode dev (Administrateur)', 'success');
}

// Deconnexion
function logout() {
  user = null;
  document.getElementById('logIn').style.display = 'none';
  document.getElementById('logOut').style.display = 'flex';
  document.getElementById('dd').classList.remove('show');
  
  const adminSection = document.getElementById('adminSection');
  if (adminSection) adminSection.style.display = 'none';
  
  nav('home');
  toast('Deconnecte');
}

// Met a jour l'interface utilisateur apres connexion
function updateAuthUI() {
  document.getElementById('logOut').style.display = 'none';
  document.getElementById('logIn').style.display = 'block';
  document.getElementById('userAv').src = user.avatar;
  document.getElementById('userName').textContent = user.name;
  document.getElementById('userEmail').textContent = user.email;
  document.getElementById('dashN').textContent = user.name.split(' ')[0];
  
  const badgeEl = document.getElementById('subBadge');
  if (badgeEl) {
    if (user.role === 'admin') {
      badgeEl.innerHTML = '<i data-lucide="shield"></i> Admin';
      badgeEl.className = 'sub-badge premium';
    } else if (user.subscription === 'premium') {
      badgeEl.innerHTML = '<i data-lucide="crown"></i> Premium';
      badgeEl.className = 'sub-badge premium';
    } else {
      badgeEl.innerHTML = 'Gratuit';
      badgeEl.className = 'sub-badge free';
    }
  }
  
  const adminSection = document.getElementById('adminSection');
  if (adminSection) {
    if (user.role === 'admin') {
      adminSection.style.display = 'block';
      initAdmin();
      renderModules();
      renderUsers();
    } else {
      adminSection.style.display = 'none';
    }
  }
  
  lucide.createIcons();
}

function isAdmin() {
  return user && user.role === 'admin';
}

function switchAdminTab(tab) {
  document.querySelectorAll('.admin-tab').forEach(t => {
    t.classList.toggle('active', t.textContent.toLowerCase().includes(tab === 'modules' ? 'module' : 'utilisateur'));
  });
  document.querySelectorAll('.admin-section').forEach(s => {
    s.classList.toggle('active', s.id === 'admin-' + tab);
  });
  
  if (tab === 'modules') renderModules();
  else renderUsers();
  
  lucide.createIcons();
}

function toggleDD() {
  document.getElementById('dd').classList.toggle('show');
}

function requireAuth() {
  if (!user) {
    toast('Veuillez vous connecter', 'warning');
    return false;
  }
  return true;
}

function hasPremium() {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.subscription !== 'premium') return false;
  
  if (user.subscriptionEnd) {
    const endDate = new Date(user.subscriptionEnd);
    if (endDate < new Date()) {
      user.subscription = 'free';
      user.subscriptionEnd = null;
      return false;
    }
  }
  return true;
}

function requirePremium() {
  if (!requireAuth()) return false;
  if (!hasPremium()) {
    openModal('subscribeM');
    return false;
  }
  return true;
}

function subscribe() {
  if (!user) {
    toast('Veuillez vous connecter d\'abord', 'warning');
    return;
  }
  
  user.subscription = 'premium';
  user.subscriptionEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  
  updateAuthUI();
  closeModal('subscribeM');
  toast('Abonnement Premium active !', 'success');
  nav('tool');
}