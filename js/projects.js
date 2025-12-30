/**
 * PROJECTS - Gestion des projets
 */

let project = null;
let projects = [];
let autoSaveTimer;

// Charge les projets depuis localStorage
function loadProjects() {
  const stored = localStorage.getItem('es_projects');
  if (stored) {
    projects = JSON.parse(stored);
  }
  renderProjects();
  renderDashProj();
}

// Sauvegarde les projets dans localStorage
function saveProjects() {
  localStorage.setItem('es_projects', JSON.stringify(projects));
}

// Affiche la liste des projets
function renderProjects() {
  const container = document.getElementById('projL');
  if (!projects.length) {
    container.innerHTML = '<div class="proj-empty">Aucun projet</div>';
    return;
  }

  container.innerHTML = projects
    .map(
      (p, i) => `
    <div class="proj-i" onclick="loadProj(${i})">
      <div class="proj-ii">
        <i data-lucide="file-text"></i>
      </div>
      <div class="proj-info">
        <div class="proj-n">${esc(p.name)}</div>
        <div class="proj-meta">${p.puzzle || '—'} • ${fmtDate(p.updatedAt)}</div>
      </div>
    </div>
  `
    )
    .join('');

  lucide.createIcons();
}

// Affiche les projets récents sur le dashboard
function renderDashProj() {
  const container = document.getElementById('dashProj');
  if (!projects.length) {
    container.innerHTML =
      '<div class="empty"><p>Aucun projet. <a onclick="nav(\'tool\')">Créer</a></p></div>';
    return;
  }

  container.innerHTML = projects
    .slice(0, 3)
    .map(
      (p, i) => `
    <div class="proj-i" onclick="loadProj(${i});nav('tool')">
      <div class="proj-ii">
        <i data-lucide="file-text"></i>
      </div>
      <div class="proj-info">
        <div class="proj-n">${esc(p.name)}</div>
        <div class="proj-meta">${p.puzzle || '—'}</div>
      </div>
    </div>
  `
    )
    .join('');

  lucide.createIcons();
}

// Toggle menu de sélection de projet
function toggleProjM() {
  document.getElementById('projM').classList.toggle('show');
}

// Crée un nouveau projet
function createProj() {
  const name = document.getElementById('newProjN').value.trim();
  if (!name) {
    toast('Entrez un nom', 'warning');
    return;
  }

  project = {
    id: Date.now(),
    name,
    puzzle: '',
    text: '',
    score: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  document.getElementById('projN').textContent = name;
  document.getElementById('puzzleSel').value = '';
  document.getElementById('solTxt').value = '';
  document.getElementById('scoreRes').classList.remove('show');
  document.getElementById('puzzleInfoC').style.display = 'none';
  document.getElementById('tagsC').style.display = 'none';

  closeModal('newProjM');
  document.getElementById('newProjN').value = '';
  updateCharC();
  toast('Projet créé');
}

// Charge un projet existant
function loadProj(index) {
  project = { ...projects[index] };
  document.getElementById('projN').textContent = project.name;
  document.getElementById('puzzleSel').value = project.puzzle || '';
  document.getElementById('solTxt').value = project.text || '';
  document.getElementById('projM').classList.remove('show');

  onPuzzleChange();
  updateCharC();

  if (project.score) {
    displayScore(project.score);
  } else {
    document.getElementById('scoreRes').classList.remove('show');
  }
}

// Sauvegarde le projet actuel
function saveProj() {
  if (!requireAuth()) return;

  const puzzleId = document.getElementById('puzzleSel').value;
  const text = document.getElementById('solTxt').value;

  if (!puzzleId || !text) {
    toast('Sélectionnez une énigme et entrez une analyse', 'warning');
    return;
  }

  if (!project) {
    project = {
      id: Date.now(),
      name: 'Analyse ' + (projects.length + 1),
      createdAt: new Date().toISOString()
    };
  }

  project.puzzle = puzzleId;
  project.text = text;
  project.updatedAt = new Date().toISOString();

  const idx = projects.findIndex((p) => p.id === project.id);
  if (idx >= 0) {
    projects[idx] = project;
  } else {
    projects.push(project);
  }

  saveProjects();
  renderProjects();
  renderDashProj();
  document.getElementById('projN').textContent = project.name;
  toast('Projet sauvegardé');
}

// Mise à jour du compteur de caractères
function updateCharC() {
  document.getElementById('charC').textContent =
    document.getElementById('solTxt').value.length;
}

// Gestion de l'autosave
function onSolInput() {
  updateCharC();
  clearTimeout(autoSaveTimer);

  autoSaveTimer = setTimeout(() => {
    if (project && user) {
      project.text = document.getElementById('solTxt').value;
      project.puzzle = document.getElementById('puzzleSel').value;
      project.updatedAt = new Date().toISOString();

      const idx = projects.findIndex((p) => p.id === project.id);
      if (idx >= 0) {
        projects[idx] = project;
        saveProjects();
      }

      document.getElementById('autosave').innerHTML =
        '<i data-lucide="check"></i>Sauvegardé';
      lucide.createIcons();
      setTimeout(() => (document.getElementById('autosave').innerHTML = ''), 2000);
    }
  }, 2000);
}
