-- ============================================
-- ENIGMASCOPE - SCHEMA COMPLET SUPABASE
-- ============================================
-- Version: 1.0
-- Description: Base de données complète pour un forum de chasses au trésor
-- avec gestion des énigmes, discussions, modération et recherche full-text

-- ============================================
-- EXTENSIONS
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";        -- Recherche trigram
CREATE EXTENSION IF NOT EXISTS "unaccent";       -- Recherche sans accents;

-- ============================================
-- ENUMS (Types personnalisés)
-- ============================================
CREATE TYPE user_role AS ENUM ('user', 'moderator', 'admin');
CREATE TYPE report_status AS ENUM ('pending', 'reviewed', 'resolved', 'dismissed');
CREATE TYPE report_type AS ENUM ('post', 'thread', 'profile');
CREATE TYPE reaction_type AS ENUM ('like', 'helpful', 'insightful', 'funny');

-- ============================================
-- TABLE: PROFILES
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Identité
  username TEXT UNIQUE NOT NULL CHECK (length(username) >= 3 AND length(username) <= 30),
  display_name TEXT CHECK (length(display_name) <= 50),
  avatar_url TEXT,
  bio TEXT CHECK (length(bio) <= 500),

  -- Rôle et statut
  role user_role NOT NULL DEFAULT 'user',
  is_banned BOOLEAN DEFAULT false,
  ban_reason TEXT,
  banned_until TIMESTAMP,

  -- Premium
  is_premium BOOLEAN DEFAULT false,
  premium_since TIMESTAMP,
  premium_until TIMESTAMP,
  stripe_customer_id TEXT,

  -- Stats
  posts_count INTEGER DEFAULT 0 CHECK (posts_count >= 0),
  threads_count INTEGER DEFAULT 0 CHECK (threads_count >= 0),
  reputation INTEGER DEFAULT 0,

  -- Préférences
  email_notifications BOOLEAN DEFAULT true,
  timezone TEXT DEFAULT 'Europe/Paris',

  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_seen_at TIMESTAMP
);

-- Index
CREATE INDEX idx_profiles_username ON profiles(username);
CREATE INDEX idx_profiles_role ON profiles(role) WHERE role IN ('moderator', 'admin');
CREATE INDEX idx_profiles_premium ON profiles(is_premium) WHERE is_premium = true;
CREATE INDEX idx_profiles_banned ON profiles(is_banned) WHERE is_banned = true;

COMMENT ON TABLE profiles IS 'Profils utilisateurs étendus liés à auth.users';

-- ============================================
-- TABLE: HUNTS
-- ============================================
CREATE TABLE hunts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Identité
  slug TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name TEXT NOT NULL CHECK (length(name) >= 3 AND length(name) <= 100),
  description TEXT CHECK (length(description) <= 1000),

  -- Visuel
  icon TEXT,
  color TEXT DEFAULT '#3B82F6' CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
  cover_image_url TEXT,

  -- Statut
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,

  -- Métadonnées
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard', 'expert')),
  start_date DATE,
  end_date DATE,
  prize_description TEXT,
  external_url TEXT,

  -- Stats
  enigmas_count INTEGER DEFAULT 0 CHECK (enigmas_count >= 0),
  threads_count INTEGER DEFAULT 0 CHECK (threads_count >= 0),
  posts_count INTEGER DEFAULT 0 CHECK (posts_count >= 0),
  followers_count INTEGER DEFAULT 0 CHECK (followers_count >= 0),

  -- Création
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  -- Recherche full-text
  search_vector tsvector
);

CREATE INDEX idx_hunts_slug ON hunts(slug);
CREATE INDEX idx_hunts_active ON hunts(is_active) WHERE is_active = true;
CREATE INDEX idx_hunts_featured ON hunts(is_featured, created_at DESC) WHERE is_featured = true;
CREATE INDEX idx_hunts_search ON hunts USING gin(search_vector);

COMMENT ON TABLE hunts IS 'Chasses au trésor principales (ex: La Chouette d''Or)';

-- ============================================
-- TABLE: ENIGMAS
-- ============================================
CREATE TABLE enigmas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  hunt_id UUID NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,

  slug TEXT NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  number TEXT NOT NULL,
  title TEXT NOT NULL CHECK (length(title) >= 3 AND length(title) <= 200),
  description TEXT CHECK (length(description) <= 2000),

  content TEXT,
  image_url TEXT,
  solution_hint TEXT,

  order_index INTEGER NOT NULL,
  parent_enigma_id UUID REFERENCES enigmas(id) ON DELETE SET NULL,

  is_active BOOLEAN DEFAULT true,
  is_solved BOOLEAN DEFAULT false,
  solved_at TIMESTAMP,
  solved_by UUID REFERENCES profiles(id) ON DELETE SET NULL,

  threads_count INTEGER DEFAULT 0 CHECK (threads_count >= 0),
  posts_count INTEGER DEFAULT 0 CHECK (posts_count >= 0),
  views INTEGER DEFAULT 0 CHECK (views >= 0),

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  search_vector tsvector,

  UNIQUE(hunt_id, slug),
  UNIQUE(hunt_id, number),
  CHECK (order_index >= 0)
);

CREATE INDEX idx_enigmas_hunt ON enigmas(hunt_id, order_index);
CREATE INDEX idx_enigmas_slug ON enigmas(hunt_id, slug);
CREATE INDEX idx_enigmas_active ON enigmas(hunt_id, is_active) WHERE is_active = true;
CREATE INDEX idx_enigmas_search ON enigmas USING gin(search_vector);

COMMENT ON TABLE enigmas IS 'Énigmes appartenant à une chasse au trésor';

-- ============================================
-- TABLE: THREADS
-- ============================================
CREATE TABLE threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  enigma_id UUID NOT NULL REFERENCES enigmas(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  title TEXT NOT NULL CHECK (length(title) >= 5 AND length(title) <= 200),
  slug TEXT NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),

  is_pinned BOOLEAN DEFAULT false,
  is_locked BOOLEAN DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,
  locked_reason TEXT,
  deleted_reason TEXT,

  views INTEGER DEFAULT 0 CHECK (views >= 0),
  posts_count INTEGER DEFAULT 0 CHECK (posts_count >= 0),
  reactions_count INTEGER DEFAULT 0 CHECK (reactions_count >= 0),

  last_post_at TIMESTAMP DEFAULT NOW(),
  last_post_by UUID REFERENCES profiles(id) ON DELETE SET NULL,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  search_vector tsvector,

  UNIQUE(enigma_id, slug)
);

CREATE INDEX idx_threads_enigma ON threads(enigma_id, is_deleted) WHERE is_deleted = false;
CREATE INDEX idx_threads_author ON threads(author_id);
CREATE INDEX idx_threads_last_post ON threads(enigma_id, is_pinned DESC, last_post_at DESC);
CREATE INDEX idx_threads_search ON threads USING gin(search_vector);

COMMENT ON TABLE threads IS 'Fils de discussion sur les énigmes';

-- ============================================
-- TABLE: POSTS
-- ============================================
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  thread_id UUID NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  parent_post_id UUID REFERENCES posts(id) ON DELETE SET NULL,

  content TEXT NOT NULL CHECK (length(content) >= 1 AND length(content) <= 10000),
  content_html TEXT,

  post_position INTEGER NOT NULL CHECK (post_position >= 1),

  is_deleted BOOLEAN DEFAULT false,
  deleted_reason TEXT,
  is_edited BOOLEAN DEFAULT false,
  edited_at TIMESTAMP,
  edit_reason TEXT,

  reactions_count INTEGER DEFAULT 0 CHECK (reactions_count >= 0),

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  search_vector tsvector,

  UNIQUE(thread_id, post_position)
);

CREATE INDEX idx_posts_thread ON posts(thread_id, post_position);
CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_created ON posts(created_at DESC);
CREATE INDEX idx_posts_parent ON posts(parent_post_id) WHERE parent_post_id IS NOT NULL;
CREATE INDEX idx_posts_search ON posts USING gin(search_vector);

COMMENT ON TABLE posts IS 'Messages dans les threads';

-- ============================================
-- TABLE: POST_EDITS
-- ============================================
CREATE TABLE post_edits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,

  content TEXT NOT NULL,
  content_html TEXT,

  edited_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  edited_at TIMESTAMP DEFAULT NOW(),
  edit_reason TEXT
);

CREATE INDEX idx_post_edits_post ON post_edits(post_id, edited_at DESC);

COMMENT ON TABLE post_edits IS 'Historique des modifications de posts';

-- ============================================
-- TABLE: THREAD_SUBSCRIPTIONS
-- ============================================
CREATE TABLE thread_subscriptions (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  thread_id UUID NOT NULL REFERENCES threads(id) ON DELETE CASCADE,

  subscribed_at TIMESTAMP DEFAULT NOW(),
  last_read_at TIMESTAMP,
  last_read_position INTEGER DEFAULT 0,

  notify_new_posts BOOLEAN DEFAULT true,
  notify_mentions BOOLEAN DEFAULT true,

  PRIMARY KEY (user_id, thread_id)
);

CREATE INDEX idx_subscriptions_user ON thread_subscriptions(user_id, last_read_at);
CREATE INDEX idx_subscriptions_thread ON thread_subscriptions(thread_id);

COMMENT ON TABLE thread_subscriptions IS 'Abonnements aux threads';

-- ============================================
-- TABLE: HUNT_SUBSCRIPTIONS
-- ============================================
CREATE TABLE hunt_subscriptions (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  hunt_id UUID NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,

  subscribed_at TIMESTAMP DEFAULT NOW(),

  PRIMARY KEY (user_id, hunt_id)
);

CREATE INDEX idx_hunt_subscriptions_user ON hunt_subscriptions(user_id);
CREATE INDEX idx_hunt_subscriptions_hunt ON hunt_subscriptions(hunt_id);

-- ============================================
-- TABLE: REPORTS
-- ============================================
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  reported_type report_type NOT NULL,
  reported_id UUID NOT NULL,

  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  reason TEXT NOT NULL CHECK (length(reason) <= 200),
  details TEXT CHECK (length(details) <= 1000),

  status report_status DEFAULT 'pending',
  reviewed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMP,
  review_notes TEXT,

  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_reports_status ON reports(status, created_at DESC);
CREATE INDEX idx_reports_type ON reports(reported_type, reported_id);
CREATE INDEX idx_reports_reporter ON reports(reporter_id);
CREATE INDEX idx_reports_reviewer ON reports(reviewed_by) WHERE reviewed_by IS NOT NULL;

COMMENT ON TABLE reports IS 'Signalements de contenu inapproprié';

-- ============================================
-- TABLE: POST_REACTIONS
-- ============================================
CREATE TABLE post_reactions (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,

  reaction reaction_type NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),

  PRIMARY KEY (user_id, post_id, reaction)
);

CREATE INDEX idx_reactions_post ON post_reactions(post_id, reaction);
CREATE INDEX idx_reactions_user ON post_reactions(user_id);

COMMENT ON TABLE post_reactions IS 'Réactions aux posts';

-- ============================================
-- TABLE: USER_WARNINGS
-- ============================================
CREATE TABLE user_warnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  issued_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  reason TEXT NOT NULL,
  details TEXT,
  severity INTEGER DEFAULT 1 CHECK (severity BETWEEN 1 AND 3),

  expires_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true,

  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_warnings_user ON user_warnings(user_id, is_active) WHERE is_active = true;
CREATE INDEX idx_warnings_issued_by ON user_warnings(issued_by);

COMMENT ON TABLE user_warnings IS 'Avertissements donnés aux utilisateurs';

-- ============================================
-- TABLE: MODERATION_LOG
-- ============================================
CREATE TABLE moderation_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id UUID NOT NULL,

  moderator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details JSONB,

  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_moderation_log_target ON moderation_log(target_type, target_id);
CREATE INDEX idx_moderation_log_moderator ON moderation_log(moderator_id);
CREATE INDEX idx_moderation_log_created ON moderation_log(created_at DESC);

COMMENT ON TABLE moderation_log IS 'Journal de toutes les actions de modération';

-- ============================================
-- TABLE: NOTIFICATIONS
-- ============================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,

  link_type TEXT,
  link_id UUID,

  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,

  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_notifications_actor ON notifications(actor_id);

COMMENT ON TABLE notifications IS 'Notifications pour les utilisateurs';

-- ============================================
-- FONCTIONS UTILITAIRES
-- ============================================

CREATE OR REPLACE FUNCTION generate_unique_slug(
  base_text TEXT,
  table_name TEXT,
  column_name TEXT DEFAULT 'slug'
)
RETURNS TEXT AS $$
DECLARE
  base_slug TEXT;
  candidate TEXT;
  counter INTEGER := 0;
  exists_row BOOLEAN;
  q TEXT;
BEGIN
  base_slug := lower(unaccent(base_text));
  base_slug := regexp_replace(base_slug, '[^a-z0-9\\s-]', '', 'g');
  base_slug := regexp_replace(base_slug, '\\s+', '-', 'g');
  base_slug := regexp_replace(base_slug, '-+', '-', 'g');
  base_slug := trim(both '-' from base_slug);
  base_slug := left(base_slug, 50);

  candidate := base_slug;

  LOOP
    q := format('SELECT EXISTS (SELECT 1 FROM %I WHERE %I = $1)', table_name, column_name);
    EXECUTE q INTO exists_row USING candidate;

    EXIT WHEN exists_row = false;

    counter := counter + 1;
    candidate := base_slug || '-' || counter;
  END LOOP;

  RETURN candidate;
END;
$$ LANGUAGE plpgsql;

-- Fonction pour la prochaine position de post
CREATE OR REPLACE FUNCTION get_next_post_position(p_thread_id UUID)
RETURNS INTEGER AS $$
DECLARE
  nextpos INTEGER;
BEGIN
  SELECT COALESCE(MAX(post_position), 0) + 1 INTO nextpos
  FROM posts
  WHERE thread_id = p_thread_id;
  RETURN nextpos;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_hunts_updated_at
BEFORE UPDATE ON hunts
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_enigmas_updated_at
BEFORE UPDATE ON enigmas
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_threads_updated_at
BEFORE UPDATE ON threads
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_posts_updated_at
BEFORE UPDATE ON posts
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

-- ============================================
-- TRIGGERS Stats threads / posts / réactions
-- ============================================

CREATE OR REPLACE FUNCTION update_thread_on_new_post()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE threads
  SET posts_count = posts_count + 1,
      last_post_at = NEW.created_at,
      last_post_by = NEW.author_id,
      updated_at = NOW()
  WHERE id = NEW.thread_id;

  UPDATE profiles
  SET posts_count = posts_count + 1,
      updated_at = NOW()
  WHERE id = NEW.author_id;

  INSERT INTO thread_subscriptions(user_id, thread_id, last_read_position)
  VALUES (NEW.author_id, NEW.thread_id, NEW.post_position)
  ON CONFLICT (user_id, thread_id)
  DO UPDATE SET last_read_position = NEW.post_position;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_post_created
AFTER INSERT ON posts
FOR EACH ROW
EXECUTE FUNCTION update_thread_on_new_post();

CREATE OR REPLACE FUNCTION update_thread_on_post_deleted()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_deleted = true AND OLD.is_deleted = false THEN
    UPDATE threads SET posts_count = posts_count - 1 WHERE id = NEW.thread_id;
    UPDATE profiles SET posts_count = posts_count - 1 WHERE id = NEW.author_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_post_deleted
AFTER UPDATE ON posts
FOR EACH ROW
EXECUTE FUNCTION update_thread_on_post_deleted();

CREATE OR REPLACE FUNCTION update_enigma_on_new_thread()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE enigmas
  SET threads_count = threads_count + 1
  WHERE id = NEW.enigma_id;

  UPDATE profiles
  SET threads_count = threads_count + 1
  WHERE id = NEW.author_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_thread_created
AFTER INSERT ON threads
FOR EACH ROW
EXECUTE FUNCTION update_enigma_on_new_thread();

CREATE OR REPLACE FUNCTION update_enigma_on_thread_deleted()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_deleted = true AND OLD.is_deleted = false THEN
    UPDATE enigmas
    SET threads_count = threads_count - 1
    WHERE id = NEW.enigma_id;

    UPDATE profiles
    SET threads_count = threads_count - 1
    WHERE id = NEW.author_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_thread_deleted
AFTER UPDATE ON threads
FOR EACH ROW
EXECUTE FUNCTION update_enigma_on_thread_deleted();

CREATE OR REPLACE FUNCTION update_hunt_on_new_enigma()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE hunts
  SET enigmas_count = enigmas_count + 1
  WHERE id = NEW.hunt_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_enigma_created
AFTER INSERT ON enigmas
FOR EACH ROW
EXECUTE FUNCTION update_hunt_on_new_enigma();

CREATE OR REPLACE FUNCTION update_post_on_new_reaction()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE posts
  SET reactions_count = reactions_count + 1
  WHERE id = NEW.post_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_reaction_added
AFTER INSERT ON post_reactions
FOR EACH ROW
EXECUTE FUNCTION update_post_on_new_reaction();

CREATE OR REPLACE FUNCTION update_post_on_reaction_deleted()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE posts
  SET reactions_count = reactions_count - 1
  WHERE id = OLD.post_id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_reaction_deleted
AFTER DELETE ON post_reactions
FOR EACH ROW
EXECUTE FUNCTION update_post_on_reaction_deleted();

-- ============================================
-- TRIGGERS Recherche full-text
-- ============================================

CREATE OR REPLACE FUNCTION update_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'hunts' THEN
    NEW.search_vector :=
      to_tsvector('french', unaccent(coalesce(NEW.name, ''))) ||
      to_tsvector('french', unaccent(coalesce(NEW.description, '')));
  ELSIF TG_TABLE_NAME = 'enigmas' THEN
    NEW.search_vector :=
      to_tsvector('french', unaccent(coalesce(NEW.title, ''))) ||
      to_tsvector('french', unaccent(coalesce(NEW.number, ''))) ||
      to_tsvector('french', unaccent(coalesce(NEW.description, ''))) ||
      to_tsvector('french', unaccent(coalesce(NEW.content, '')));
  ELSIF TG_TABLE_NAME = 'threads' THEN
    NEW.search_vector :=
      to_tsvector('french', unaccent(coalesce(NEW.title, '')));
  ELSIF TG_TABLE_NAME = 'posts' THEN
    NEW.search_vector :=
      to_tsvector('french', unaccent(coalesce(NEW.content, '')));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_hunts_search
BEFORE INSERT OR UPDATE ON hunts
FOR EACH ROW
EXECUTE FUNCTION update_search_vector();

CREATE TRIGGER update_enigmas_search
BEFORE INSERT OR UPDATE ON enigmas
FOR EACH ROW
EXECUTE FUNCTION update_search_vector();

CREATE TRIGGER update_threads_search
BEFORE INSERT OR UPDATE ON threads
FOR EACH ROW
EXECUTE FUNCTION update_search_vector();

CREATE TRIGGER update_posts_search
BEFORE INSERT OR UPDATE ON posts
FOR EACH ROW
EXECUTE FUNCTION update_search_vector();

-- ============================================
-- TRIGGER Historique d’édition
-- ============================================

CREATE OR REPLACE FUNCTION save_post_edit_history()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.content IS DISTINCT FROM OLD.content THEN
    INSERT INTO post_edits(post_id, content, content_html, edited_by, edit_reason)
    VALUES (OLD.id, OLD.content, OLD.content_html, NEW.author_id, NEW.edit_reason);
    NEW.is_edited := true;
    NEW.edited_at := NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_post_edited
BEFORE UPDATE ON posts
FOR EACH ROW
WHEN (OLD.content IS DISTINCT FROM NEW.content)
EXECUTE FUNCTION save_post_edit_history();

-- ============================================
-- TRIGGER Auto-assigner position post
-- ============================================

CREATE OR REPLACE FUNCTION set_post_position()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.post_position IS NULL THEN
    NEW.post_position := get_next_post_position(NEW.thread_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_post_position_trigger
BEFORE INSERT ON posts
FOR EACH ROW
EXECUTE FUNCTION set_post_position();

-- ============================================
-- RLS (à compléter selon besoins)
-- ============================================

-- Exemple : activer RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE hunts ENABLE ROW LEVEL SECURITY;
ALTER TABLE enigmas ENABLE ROW LEVEL SECURITY;
ALTER TABLE threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_edits ENABLE ROW LEVEL SECURITY;
ALTER TABLE thread_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE hunt_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_warnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Tu peux ensuite ajouter tes policies comme dans ton fichier d’origine.

-- ============================================
-- INDEXES ADDITIONNELS
-- ============================================

CREATE INDEX idx_threads_enigma_active_pinned
  ON threads(enigma_id, is_deleted, is_pinned, last_post_at DESC)
  WHERE is_deleted = false;

-- IMPORTANT : pas de NOW() dans les index partiels
CREATE INDEX idx_profiles_premium_active
  ON profiles(id, premium_until)
  WHERE is_premium = true AND premium_until IS NOT NULL;

CREATE INDEX idx_reports_pending
  ON reports(created_at DESC)
  WHERE status = 'pending';

CREATE INDEX idx_posts_thread_not_deleted
  ON posts(thread_id, post_position)
  WHERE is_deleted = false;
