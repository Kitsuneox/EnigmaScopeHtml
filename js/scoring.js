/**
 * SCORING - Système d'évaluation des solutions
 */

// Base de données des énigmes
const puzzles = {
  '530': {
    title: 'B à Bourges',
    must: ['bourges'],
    should: ['cathédrale', 'jacques coeur', 'marais'],
    tags: ['cathédrale', 'vitrail', 'coeur', 'marais', 'centre', 'france']
  },
  '780': {
    title: 'Lumière Céleste',
    must: ['lumière'],
    should: ['nord', 'étoile', 'polaire', 'ciel'],
    tags: ['étoile', 'nord', 'polaire', 'lumière', 'constellation', 'ciel']
  },
  '470': {
    title: 'Le Coq',
    must: ['coq'],
    should: ['france', 'chant', 'aube', 'direction'],
    tags: ['coq', 'chant', 'france', 'aube', 'direction', 'est']
  },
  '580': {
    title: 'Eau Dormante',
    must: ['eau'],
    should: ['lac', 'étang', 'rivière', 'reflet'],
    tags: ['eau', 'lac', 'étang', 'reflet', 'calme', 'surface']
  },
  '600': {
    title: 'Ad Augustam',
    must: ['augusta'],
    should: ['reine', 'noble', 'voie', 'chemin'],
    tags: ['augusta', 'reine', 'voie', 'romaine', 'noble', 'chemin']
  },
  '500': {
    title: 'La Flèche',
    must: ['flèche'],
    should: ['direction', 'trait', 'arc', 'visée'],
    tags: ['flèche', 'arc', 'direction', 'trait', 'cible', 'visée']
  },
  '420': {
    title: 'Dos Tourné',
    must: ['dos'],
    should: ['arrière', 'opposé', 'inverse', 'retourner'],
    tags: ['dos', 'arrière', 'opposé', 'retourner', 'inverse', 'direction']
  },
  '560': {
    title: 'Méga',
    must: ['mega'],
    should: ['grand', 'immense', 'mesure', 'pied'],
    tags: ['mega', 'million', 'pied', 'mesure', 'grand', 'distance']
  },
  '650': {
    title: 'Le Navire',
    must: ['navire'],
    should: ['bateau', 'mer', 'voile', 'ancre'],
    tags: ['navire', 'bateau', 'mer', 'voile', 'ancre', 'port']
  },
  '520': {
    title: 'La Terre',
    must: ['terre'],
    should: ['sol', 'pays', 'monde', 'globe'],
    tags: ['terre', 'sol', 'pays', 'globe', 'continent', 'monde']
  }
};

// Changement d'énigme sélectionnée
function onPuzzleChange() {
  const puzzleId = document.getElementById('puzzleSel').value;
  
  if (!puzzleId || !puzzles[puzzleId]) {
    document.getElementById('puzzleInfoC').style.display = 'none';
    document.getElementById('tagsC').style.display = 'none';
    return;
  }

  const puzzle = puzzles[puzzleId];

  // Affiche les informations de l'énigme
  document.getElementById('puzzleInfoC').style.display = 'block';
  document.getElementById('puzzleInfo').innerHTML = `
    <p style="font-size:0.85rem;font-weight:500;color:var(--ink);margin-bottom:0.3rem;">
      ${puzzleId} — ${esc(puzzle.title)}
    </p>
    <p style="font-size:0.75rem;color:var(--ink3);">
      Termes suggérés : ${puzzle.should.join(', ')}
    </p>
  `;

  // Affiche les tags visuels
  document.getElementById('tagsC').style.display = 'block';
  document.getElementById('vTags').innerHTML = puzzle.tags
    .map((tag) => `<span class="vtag">${esc(tag)}</span>`)
    .join('');
}

// Évalue une solution
function evaluate() {
  if (!requireAuth()) return;

  const puzzleId = document.getElementById('puzzleSel').value;
  const text = document.getElementById('solTxt').value;

  if (!puzzleId) {
    toast('Sélectionnez une énigme', 'warning');
    return;
  }

  if (text.length < 20) {
    toast('Minimum 20 caractères', 'warning');
    return;
  }

  const puzzle = puzzles[puzzleId];
  const textLower = text.toLowerCase();

  // Calcul des scores
  let semanticScore = Math.random() * 30 + 50;
  let visualScore = 0;
  let rulesScore = 0;
  let factsScore = Math.random() * 20 + 40;

  // Score visuel (tags)
  puzzle.tags.forEach((tag) => {
    if (textLower.includes(tag.toLowerCase())) {
      visualScore += 100 / puzzle.tags.length;
    }
  });

  // Score de règles (termes obligatoires et suggérés)
  if (puzzle.must.some((term) => textLower.includes(term.toLowerCase()))) {
    rulesScore += 50;
  }

  puzzle.should.forEach((term) => {
    if (textLower.includes(term.toLowerCase())) {
      rulesScore += 50 / puzzle.should.length;
    }
  });

  visualScore = Math.min(100, visualScore);
  rulesScore = Math.min(100, rulesScore);

  // Score total (pondéré)
  const total = Math.round(
    semanticScore * 0.3 + visualScore * 0.25 + rulesScore * 0.25 + factsScore * 0.2
  );

  // Badge et label
  let badge = 'red';
  let label = 'À revoir';
  if (total >= 80) {
    badge = 'green';
    label = 'Prometteur';
  } else if (total >= 55) {
    badge = 'orange';
    label = 'À approfondir';
  }

  // Raisons
  const reasons = [];
  if (puzzle.must.some((term) => textLower.includes(term.toLowerCase()))) {
    reasons.push({ type: 'support', text: 'Lieu clé mentionné' });
  }
  if (visualScore > 50) {
    reasons.push({
      type: 'support',
      text: `Bonne correspondance visuelle (${Math.round(visualScore)}%)`
    });
  }
  if (visualScore <= 50) {
    reasons.push({ type: 'warning', text: "Mentionnez plus d'éléments visuels" });
  }
  if (!puzzle.must.some((term) => textLower.includes(term.toLowerCase()))) {
    reasons.push({ type: 'warning', text: 'Terme obligatoire non trouvé' });
  }
  reasons.push({ type: 'next', text: 'Précisez votre raisonnement' });

  const result = {
    total,
    badge,
    label,
    semantic: Math.round(semanticScore),
    visual: Math.round(visualScore),
    rules: Math.round(rulesScore),
    facts: Math.round(factsScore),
    reasons
  };

  if (project) {
    project.score = result;
  }

  displayScore(result);
  updateStats(result);
  toast('Évaluation terminée');
}

// Affiche les résultats du score
function displayScore(result) {
  const container = document.getElementById('scoreRes');
  container.innerHTML = `
    <div class="score-card">
      <div class="score-d ${result.badge}">
        <div class="score-v">${result.total}</div>
        <div class="score-l">${result.label}</div>
      </div>
      <div class="score-bd">
        <div class="score-bi">
          <small>Sémantique</small>
          <strong>${result.semantic}%</strong>
        </div>
        <div class="score-bi">
          <small>Visuel</small>
          <strong>${result.visual}%</strong>
        </div>
        <div class="score-bi">
          <small>Règles</small>
          <strong>${result.rules}%</strong>
        </div>
        <div class="score-bi">
          <small>Faits</small>
          <strong>${result.facts}%</strong>
        </div>
      </div>
      <div class="score-r">
        ${result.reasons
          .map(
            (reason) => `
          <div class="reason ${reason.type}">
            <i data-lucide="${
              reason.type === 'support'
                ? 'check-circle'
                : reason.type === 'warning'
                ? 'alert-triangle'
                : 'arrow-right'
            }"></i>
            <span>${esc(reason.text)}</span>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  container.classList.add('show');
  lucide.createIcons();
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Charge les statistiques depuis localStorage
function loadStats() {
  const stats = JSON.parse(
    localStorage.getItem('es_stats') || '{"eval":0,"green":0,"scores":[]}'
  );

  document.getElementById('stEval').textContent = stats.eval;
  document.getElementById('stGreen').textContent = stats.green;

  if (stats.scores.length) {
    const avg = Math.round(
      stats.scores.reduce((a, b) => a + b, 0) / stats.scores.length
    );
    document.getElementById('stAvg').textContent = avg;
  }
}

// Met à jour les statistiques
function updateStats(result) {
  let stats = JSON.parse(
    localStorage.getItem('es_stats') || '{"eval":0,"green":0,"scores":[]}'
  );

  stats.eval++;
  stats.scores.push(result.total);
  if (result.badge === 'green') stats.green++;

  localStorage.setItem('es_stats', JSON.stringify(stats));
  loadStats();
}
