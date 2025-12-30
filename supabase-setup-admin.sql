-- ============================================
-- ENIGMASCOPE - SETUP ADMIN & DONNÉES DE TEST
-- ============================================
-- À exécuter APRÈS le schéma principal

-- ============================================
-- 1. CRÉER VOTRE PROFIL ADMIN
-- ============================================
INSERT INTO profiles (
  id, 
  username, 
  display_name, 
  role,
  is_premium
)
VALUES (
  'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd',
  'adrienmiguet',
  'Adrien Miguet',
  'admin',
  true
)
ON CONFLICT (id) DO UPDATE SET
  role = 'admin',
  is_premium = true;

-- ============================================
-- 2. CRÉER LES CHASSES AU TRÉSOR
-- ============================================

-- La Chouette d'Or
INSERT INTO hunts (slug, name, description, color, is_featured, difficulty, created_by)
VALUES (
  'la-chouette-dor',
  'La Chouette d''Or',
  'La plus célèbre chasse au trésor française, lancée en 1993 par Max Valentin et Michel Becker. Une énigme qui passionne des milliers de chercheurs depuis plus de 30 ans.',
  '#FFD700',
  true,
  'expert',
  'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd'
)
ON CONFLICT (slug) DO UPDATE SET
  is_featured = true,
  updated_at = NOW();

-- Le Trésor de Rackham le Rouge
INSERT INTO hunts (slug, name, description, color, is_featured, difficulty, created_by)
VALUES (
  'le-tresor-de-rackham',
  'Le Trésor de Rackham le Rouge',
  'Une chasse au trésor inspirée de l''univers de Tintin. Suivez les indices du capitaine Haddock pour retrouver le trésor du pirate Rackham le Rouge.',
  '#E74C3C',
  false,
  'medium',
  'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd'
)
ON CONFLICT (slug) DO UPDATE SET
  updated_at = NOW();

-- Les Cryptogrammes de la Résistance
INSERT INTO hunts (slug, name, description, color, is_featured, difficulty, created_by)
VALUES (
  'cryptogrammes-resistance',
  'Les Cryptogrammes de la Résistance',
  'Déchiffrez les messages codés utilisés par la Résistance française pendant la Seconde Guerre mondiale.',
  '#2C3E50',
  false,
  'hard',
  'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd'
)
ON CONFLICT (slug) DO UPDATE SET
  updated_at = NOW();

-- ============================================
-- 3. CRÉER LES ÉNIGMES - LA CHOUETTE D'OR
-- ============================================

DO $$
DECLARE
  hunt_id_chouette UUID;
BEGIN
  SELECT id INTO hunt_id_chouette FROM hunts WHERE slug = 'la-chouette-dor';

  INSERT INTO enigmas (hunt_id, slug, number, title, description, order_index)
  VALUES
    (hunt_id_chouette, 'enigme-530', '530', 'Énigme 530', 'Premier pas vers la Chouette d''Or', 1),
    (hunt_id_chouette, 'enigme-780', '780', 'Énigme 780', 'La lumière céleste', 2),
    (hunt_id_chouette, 'enigme-470', '470', 'Énigme 470', 'Ouverture', 3),
    (hunt_id_chouette, 'enigme-580', '580', 'Énigme 580', 'Le bon chemin', 4),
    (hunt_id_chouette, 'enigme-600', '600', 'Énigme 600', 'Nef encalminée', 5),
    (hunt_id_chouette, 'enigme-500', '500', 'Énigme 500', 'Utile', 6),
    (hunt_id_chouette, 'enigme-420', '420', 'Énigme 420', 'La spirale à quatre centres', 7),
    (hunt_id_chouette, 'enigme-560', '560', 'Énigme 560', 'Navire noir perché', 8),
    (hunt_id_chouette, 'enigme-650', '650', 'Énigme 650', 'La rosse', 9),
    (hunt_id_chouette, 'enigme-520', '520', 'Énigme 520', 'La clef', 10),
    (hunt_id_chouette, 'enigme-b', 'B', 'Énigme B', 'Super-solution', 11)
  ON CONFLICT (hunt_id, slug) DO NOTHING;
END $$;

-- ============================================
-- 4. CRÉER LES ÉNIGMES - RACKHAM LE ROUGE
-- ============================================

DO $$
DECLARE
  hunt_id_rackham UUID;
BEGIN
  SELECT id INTO hunt_id_rackham FROM hunts WHERE slug = 'le-tresor-de-rackham';

  INSERT INTO enigmas (hunt_id, slug, number, title, description, order_index)
  VALUES
    (hunt_id_rackham, 'enigme-1', '1', 'Le Parchemin du Chevalier', 'Déchiffrez le premier message', 1),
    (hunt_id_rackham, 'enigme-2', '2', 'La Licorne', 'Retrouvez les coordonnées du navire', 2),
    (hunt_id_rackham, 'enigme-3', '3', 'Le Trésor Englouti', 'Plongez vers la vérité', 3),
    (hunt_id_rackham, 'enigme-4', '4', 'L''Île Mystérieuse', 'Localisez l''île au trésor', 4),
    (hunt_id_rackham, 'enigme-5', '5', 'Le Coffre Final', 'Trouvez la clé du coffre', 5)
  ON CONFLICT (hunt_id, slug) DO NOTHING;
END $$;

-- ============================================
-- 5. CRÉER LES ÉNIGMES - CRYPTOGRAMMES
-- ============================================

DO $$
DECLARE
  hunt_id_crypto UUID;
BEGIN
  SELECT id INTO hunt_id_crypto FROM hunts WHERE slug = 'cryptogrammes-resistance';

  INSERT INTO enigmas (hunt_id, slug, number, title, description, order_index)
  VALUES
    (hunt_id_crypto, 'enigme-cesar', 'CESAR', 'Le Chiffre de César', 'Un classique intemporel', 1),
    (hunt_id_crypto, 'enigme-vigenere', 'VIGENERE', 'Le Chiffre de Vigenère', 'Plus complexe qu''il n''y paraît', 2),
    (hunt_id_crypto, 'enigme-enigma', 'ENIGMA', 'La Machine Enigma', 'Le défi ultime', 3)
  ON CONFLICT (hunt_id, slug) DO NOTHING;
END $$;

-- ============================================
-- 6. CRÉER DES THREADS DE TEST
-- ============================================

DO $$
DECLARE
  enigma_530_id UUID;
  enigma_780_id UUID;
  thread_1_id UUID;
  thread_2_id UUID;
BEGIN
  -- Récupérer les IDs des énigmes
  SELECT id INTO enigma_530_id FROM enigmas WHERE number = '530';
  SELECT id INTO enigma_780_id FROM enigmas WHERE number = '780';

  -- Thread 1 : Discussion sur l'énigme 530
  INSERT INTO threads (enigma_id, author_id, title, slug)
  VALUES (
    enigma_530_id,
    'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd',
    'Signification du "Verbe de la règle"',
    'signification-verbe-regle'
  )
  ON CONFLICT (enigma_id, slug) DO NOTHING
  RETURNING id INTO thread_1_id;

  -- Thread 2 : Discussion sur l'énigme 530
  INSERT INTO threads (enigma_id, author_id, title, slug)
  VALUES (
    enigma_530_id,
    'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd',
    'La carte et la boussole : interprétation',
    'carte-boussole-interpretation'
  )
  ON CONFLICT (enigma_id, slug) DO NOTHING;

  -- Thread 3 : Discussion sur l'énigme 780
  INSERT INTO threads (enigma_id, author_id, title, slug)
  VALUES (
    enigma_780_id,
    'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd',
    'La lumière céleste : Soleil ou Étoile ?',
    'lumiere-celeste-soleil-etoile'
  )
  ON CONFLICT (enigma_id, slug) DO NOTHING;

  -- Ajouter des posts dans le premier thread (si créé)
  IF thread_1_id IS NOT NULL THEN
    INSERT INTO posts (thread_id, author_id, content, content_html)
    VALUES
      (
        thread_1_id,
        'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd',
        'Je pense que "le Verbe" fait référence à la parole divine ou sacrée. Dans la tradition chrétienne, le Verbe est le Logos, la parole créatrice de Dieu.',
        '<p>Je pense que "le Verbe" fait référence à la parole divine ou sacrée. Dans la tradition chrétienne, le Verbe est le Logos, la parole créatrice de Dieu.</p>'
      ),
      (
        thread_1_id,
        'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd',
        'Mais alors, que signifie "la règle à qui sut s''agenouiller" ? Une règle de mesure ou une règle monastique ?',
        '<p>Mais alors, que signifie "la règle à qui sut s''agenouiller" ? Une règle de mesure ou une règle monastique ?</p>'
      ),
      (
        thread_1_id,
        'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd',
        'Peut-être les deux ! La règle pourrait être celle de Saint-Benoît. Les moines bénédictins s''agenouillent et utilisent aussi des règles de mesure pour leurs enluminures.',
        '<p>Peut-être les deux ! La règle pourrait être celle de Saint-Benoît. Les moines bénédictins s''agenouillent et utilisent aussi des règles de mesure pour leurs enluminures.</p>'
      );
  END IF;
END $$;

-- ============================================
-- 7. CRÉER DES RÉACTIONS DE TEST
-- ============================================

DO $$
DECLARE
  first_post_id UUID;
BEGIN
  -- Récupérer le premier post créé
  SELECT id INTO first_post_id 
  FROM posts 
  ORDER BY created_at ASC 
  LIMIT 1;

  IF first_post_id IS NOT NULL THEN
    INSERT INTO post_reactions (user_id, post_id, reaction)
    VALUES
      ('bd19ddbd-fb68-4aee-a2e2-95542bfd8acd', first_post_id, 'like'),
      ('bd19ddbd-fb68-4aee-a2e2-95542bfd8acd', first_post_id, 'helpful')
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- ============================================
-- 8. VÉRIFICATIONS FINALES
-- ============================================

-- Afficher les chasses créées
SELECT 
  name, 
  slug, 
  enigmas_count, 
  threads_count, 
  is_featured,
  difficulty
FROM hunts
ORDER BY is_featured DESC, created_at ASC;

-- Afficher les énigmes de la Chouette d'Or
SELECT 
  e.number,
  e.title,
  e.threads_count,
  e.posts_count
FROM enigmas e
JOIN hunts h ON e.hunt_id = h.id
WHERE h.slug = 'la-chouette-dor'
ORDER BY e.order_index;

-- Afficher les threads créés
SELECT 
  h.name AS chasse,
  e.number AS enigme,
  t.title AS thread_title,
  t.posts_count,
  t.views
FROM threads t
JOIN enigmas e ON t.enigma_id = e.id
JOIN hunts h ON e.hunt_id = h.id
ORDER BY t.created_at DESC;

-- Afficher votre profil
SELECT 
  username,
  display_name,
  role,
  is_premium,
  threads_count,
  posts_count,
  reputation
FROM profiles
WHERE id = 'bd19ddbd-fb68-4aee-a2e2-95542bfd8acd';

-- ============================================
-- MESSAGE DE CONFIRMATION
-- ============================================
DO $$
BEGIN
  RAISE NOTICE '✅ Configuration terminée !';
  RAISE NOTICE '📊 Chasses créées : %', (SELECT COUNT(*) FROM hunts);
  RAISE NOTICE '🧩 Énigmes créées : %', (SELECT COUNT(*) FROM enigmas);
  RAISE NOTICE '💬 Threads créés : %', (SELECT COUNT(*) FROM threads);
  RAISE NOTICE '📝 Posts créés : %', (SELECT COUNT(*) FROM posts);
  RAISE NOTICE '';
  RAISE NOTICE '👤 Votre compte admin est prêt !';
  RAISE NOTICE '   Email : adrienmiguet71@gmail.com';
  RAISE NOTICE '   Username : adrienmiguet';
  RAISE NOTICE '   Rôle : admin';
END $$;
