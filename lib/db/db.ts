/**
 * db.ts — shared libsql client
 *
 * Priority:
 *   1. TURSO_DATABASE_URL env var (cloud Turso instance)
 *   2. Local file-based SQLite  (file:./data/local.db)
 *
 * The local fallback means community tunes, saved tunes, and all DB-backed
 * features work out of the box in development with zero external services.
 */

import { createClient, type Client } from '@libsql/client'
import fs from 'fs'
import path from 'path'

function makeClient(): Client {
  const url = process.env.TURSO_DATABASE_URL
  const token = process.env.TURSO_AUTH_TOKEN || ''

  if (url && url !== 'your_turso_database_url_here' && url !== 'your_turso_database_url') {
    // Cloud Turso (or any remote libsql server)
    return createClient({ url, authToken: token })
  }

  // Local SQLite fallback — ensure the data directory exists
  try {
    const dataDir = path.join(process.cwd(), 'data')
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
    return createClient({ url: 'file:./data/local.db' })
  } catch (error) {
    return createClient({ url: 'file::memory:?cache=shared' })
  }
}

// Module-level singleton so the file handle is reused across requests
let _client: Client | null = null

export function getDb(): Client {
  if (!_client) _client = makeClient()
  return _client
}

// ─── Auto-migration ───────────────────────────────────────────────────────────
// Called once by any route on first use. Creates tables if they don't exist.
// Safe to call multiple times (all statements use IF NOT EXISTS).

let _migrated = false

export async function ensureTables(): Promise<void> {
  if (_migrated) return
  _migrated = true
  const db = getDb()

  // Gracefully handle schema drift for existing local databases before creating indices
  // These ALTER TABLE statements are idempotent - errors are expected if columns already exist
  try { await db.execute('ALTER TABLE community_tunes ADD COLUMN ip_address TEXT') } catch (e) { if (process.env.NODE_ENV === 'development') console.debug('Schema drift handled:', e) }
  try { await db.execute('ALTER TABLE user_favorites ADD COLUMN ip_address TEXT') } catch (e) { if (process.env.NODE_ENV === 'development') console.debug('Schema drift handled:', e) }
  try { await db.execute('ALTER TABLE favorites_analytics ADD COLUMN ip_address TEXT') } catch (e) { if (process.env.NODE_ENV === 'development') console.debug('Schema drift handled:', e) }
  try { await db.execute('ALTER TABLE palettes ADD COLUMN rating_avg REAL DEFAULT 0.0') } catch (e) { if (process.env.NODE_ENV === 'development') console.debug('Schema drift handled:', e) }
  try { await db.execute('ALTER TABLE palettes ADD COLUMN rating_count INTEGER DEFAULT 0') } catch (e) { if (process.env.NODE_ENV === 'development') console.debug('Schema drift handled:', e) }

  await db.batch([
    `CREATE TABLE IF NOT EXISTS users (
      id           TEXT    PRIMARY KEY,
      name         TEXT,
      email        TEXT    UNIQUE,
      image        TEXT,
      password     TEXT,
      discord_id   TEXT,
      discord_username TEXT,
      xbox_id      TEXT,
      xbox_gamertag TEXT,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS user_connections (
      id           TEXT    PRIMARY KEY,
      user_id      TEXT    NOT NULL,
      provider     TEXT    NOT NULL,
      provider_id  TEXT    NOT NULL,
      username     TEXT,
      email        TEXT,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, provider),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE INDEX IF NOT EXISTS idx_connections_user ON user_connections (user_id)`,
    `CREATE INDEX IF NOT EXISTS idx_connections_provider ON user_connections (provider, provider_id)`,
    `CREATE TABLE IF NOT EXISTS tunes (
      id           TEXT    PRIMARY KEY,
      name         TEXT    NOT NULL,
      car_make     TEXT    NOT NULL,
      car_model    TEXT    NOT NULL,
      tune_data    TEXT    NOT NULL,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS community_tunes (
      id           TEXT    PRIMARY KEY,
      car_make     TEXT    NOT NULL,
      car_model    TEXT    NOT NULL,
      tune_name    TEXT    NOT NULL,
      tuner_name   TEXT    NOT NULL DEFAULT 'Anonymous',
      share_code   TEXT,
      discipline   TEXT    NOT NULL DEFAULT 'General',
      pi_class     TEXT,
      pi_value     INTEGER,
      tune_data    TEXT    NOT NULL,
      votes        INTEGER NOT NULL DEFAULT 0,
      ip_address   TEXT,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_community_tunes_car   ON community_tunes (car_make, car_model)`,
    `CREATE INDEX IF NOT EXISTS idx_community_tunes_votes ON community_tunes (votes DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_community_tunes_ip    ON community_tunes (ip_address)`,
    `CREATE TABLE IF NOT EXISTS favorites (
      id           TEXT    PRIMARY KEY,
      car_id       TEXT    NOT NULL,
      userId       TEXT,
      sessionId    TEXT,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS user_favorites (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      sessionId    TEXT    NOT NULL,
      userId       TEXT,
      favorites    TEXT    NOT NULL,
      lastSynced   DATETIME DEFAULT CURRENT_TIMESTAMP,
      ip_address   TEXT,
      UNIQUE(sessionId)
    )`,
    `CREATE INDEX IF NOT EXISTS idx_user_favorites_session ON user_favorites(sessionId)`,
    `CREATE INDEX IF NOT EXISTS idx_user_favorites_ip ON user_favorites(ip_address)`,
    `CREATE TABLE IF NOT EXISTS favorites_analytics (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      colorId      TEXT    NOT NULL,
      colorName    TEXT    NOT NULL,
      make         TEXT    NOT NULL,
      model        TEXT,
      colorType    TEXT,
      userId       TEXT,
      sessionId    TEXT    NOT NULL,
      action       TEXT    NOT NULL CHECK(action IN ('add', 'remove')),
      ip_address   TEXT,
      createdAt    DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_favorites_color ON favorites_analytics(colorId)`,
    `CREATE INDEX IF NOT EXISTS idx_favorites_created ON favorites_analytics(createdAt DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_favorites_action ON favorites_analytics(action)`,
    `CREATE TABLE IF NOT EXISTS favorites_ranking (
      colorId      TEXT    PRIMARY KEY,
      colorName    TEXT    NOT NULL,
      make         TEXT    NOT NULL,
      model        TEXT,
      colorType    TEXT,
      totalFavorites INTEGER DEFAULT 0,
      currentFavorites INTEGER DEFAULT 0,
      lastUpdated  DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_ranking_total ON favorites_ranking(totalFavorites DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_ranking_current ON favorites_ranking(currentFavorites DESC)`,
    `CREATE TABLE IF NOT EXISTS map_progress (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      sessionId    TEXT    NOT NULL,
      userId       TEXT,
      visitedLocations TEXT NOT NULL,
      favoriteLocations TEXT NOT NULL,
      activeFilters TEXT NOT NULL,
      lastViewedLocation TEXT,
      zoomLevel    REAL DEFAULT 1,
      lastUpdated  DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(sessionId)
    )`,
    `CREATE INDEX IF NOT EXISTS idx_progress_session ON map_progress(sessionId)`,
    `CREATE INDEX IF NOT EXISTS idx_progress_user ON map_progress(userId)`,
    `CREATE TABLE IF NOT EXISTS color_analytics (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      color_id     TEXT    NOT NULL,
      action       TEXT    NOT NULL,
      user_id      TEXT,
      ip_hash      TEXT,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS aggregated_stats (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      type         TEXT    NOT NULL,
      data         TEXT    NOT NULL,
      updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS daily_color_stats (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      date_string  TEXT    NOT NULL,
      color_id     TEXT    NOT NULL,
      views        INTEGER DEFAULT 0,
      favorites    INTEGER DEFAULT 0,
      copies       INTEGER DEFAULT 0,
      shares       INTEGER DEFAULT 0,
      UNIQUE(date_string, color_id)
    )`,
    `CREATE INDEX IF NOT EXISTS idx_daily_color_stats_date ON daily_color_stats(date_string DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_daily_color_stats_color ON daily_color_stats(color_id)`,
    `CREATE TABLE IF NOT EXISTS daily_usage_stats (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      date_string  TEXT    NOT NULL UNIQUE,
      active_users INTEGER DEFAULT 0,
      total_actions INTEGER DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS community_posts (
      id           TEXT    PRIMARY KEY,
      user_id      TEXT    NOT NULL,
      username     TEXT    NOT NULL,
      image_url    TEXT    NOT NULL,
      caption      TEXT,
      car_name     TEXT,
      tune_code    TEXT,
      likes        INTEGER DEFAULT 0,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS post_likes (
      post_id      TEXT    NOT NULL,
      user_id      TEXT    NOT NULL,
      PRIMARY KEY (post_id, user_id),
      FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS forum_topics (
      id           TEXT    PRIMARY KEY,
      title        TEXT    NOT NULL,
      content      TEXT    NOT NULL,
      category     TEXT    NOT NULL DEFAULT 'General',
      user_id      TEXT    NOT NULL,
      username     TEXT    NOT NULL,
      image_url    TEXT,
      likes        INTEGER DEFAULT 0,
      replies_count INTEGER DEFAULT 0,
      view_count   INTEGER DEFAULT 0,
      is_pinned    BOOLEAN DEFAULT 0,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS forum_replies (
      id           TEXT    PRIMARY KEY,
      topic_id     TEXT    NOT NULL,
      user_id      TEXT    NOT NULL,
      username     TEXT    NOT NULL,
      content      TEXT    NOT NULL,
      image_url    TEXT,
      likes        INTEGER DEFAULT 0,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (topic_id) REFERENCES forum_topics(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS forum_likes (
      topic_id     TEXT    NOT NULL,
      user_id      TEXT    NOT NULL,
      PRIMARY KEY (topic_id, user_id),
      FOREIGN KEY (topic_id) REFERENCES forum_topics(id) ON DELETE CASCADE
    )`,
    `CREATE INDEX IF NOT EXISTS idx_forum_topics_category ON forum_topics(category, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_forum_topics_created ON forum_topics(created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_forum_topics_pinned ON forum_topics(is_pinned DESC, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_forum_replies_topic ON forum_replies(topic_id, created_at ASC)`,
    `CREATE INDEX IF NOT EXISTS idx_forum_likes_topic ON forum_likes(topic_id)`,
    `CREATE TABLE IF NOT EXISTS palettes (
      id           TEXT    PRIMARY KEY,
      name         TEXT    NOT NULL,
      description  TEXT,
      tags         TEXT,
      colors       TEXT    NOT NULL,
      authorId     TEXT,
      likes        INTEGER DEFAULT 0,
      isPublic     BOOLEAN DEFAULT 1,
      rating_avg   REAL DEFAULT 0.0,
      rating_count INTEGER DEFAULT 0,
      createdAt    DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS palette_likes (
      paletteId    TEXT    NOT NULL,
      sessionId    TEXT    NOT NULL,
      PRIMARY KEY (paletteId, sessionId),
      FOREIGN KEY (paletteId) REFERENCES palettes(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS palette_ratings (
      paletteId    TEXT    NOT NULL,
      sessionId    TEXT    NOT NULL,
      rating       INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (paletteId, sessionId),
      FOREIGN KEY (paletteId) REFERENCES palettes(id) ON DELETE CASCADE
    )`,
    `CREATE INDEX IF NOT EXISTS idx_palettes_created ON palettes(createdAt DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_palettes_likes ON palettes(likes DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_palettes_rating ON palettes(rating_avg DESC)`,
    `CREATE TABLE IF NOT EXISTS user_garage (
      id               TEXT    PRIMARY KEY,
      user_id          TEXT    NOT NULL,
      car_make         TEXT    NOT NULL,
      car_model        TEXT    NOT NULL,
      applied_color_id TEXT,
      applied_tune_id  TEXT,
      created_at       DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_garage_user ON user_garage(user_id)`,
    `CREATE TABLE IF NOT EXISTS scan_history (
      id                 TEXT    PRIMARY KEY,
      user_id            TEXT    NOT NULL,
      image_url          TEXT,
      extracted_hex      TEXT    NOT NULL,
      matched_forza_hsb  TEXT    NOT NULL,
      created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_scan_history_user ON scan_history(user_id)`,
    `CREATE TABLE IF NOT EXISTS user_follows (
      follower_id  TEXT NOT NULL,
      following_id TEXT NOT NULL,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (follower_id, following_id)
    )`,
    `CREATE INDEX IF NOT EXISTS idx_follows_following ON user_follows(following_id)`,
    `CREATE TABLE IF NOT EXISTS user_achievements (
      id             TEXT    PRIMARY KEY,
      user_id        TEXT    NOT NULL,
      achievement_id TEXT    NOT NULL,
      unlocked_at    DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_achievements_user ON user_achievements(user_id)`,
    `CREATE TABLE IF NOT EXISTS color_requests (
      id             TEXT    PRIMARY KEY,
      user_id        TEXT    NOT NULL,
      image_url      TEXT    NOT NULL,
      car_reference  TEXT,
      description    TEXT,
      status         TEXT    NOT NULL DEFAULT 'open',
      votes          INTEGER DEFAULT 0,
      created_at     DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_requests_status ON color_requests(status)`,
    `CREATE TABLE IF NOT EXISTS color_submissions (
      id                TEXT    PRIMARY KEY,
      request_id        TEXT    NOT NULL,
      user_id           TEXT    NOT NULL,
      proposed_color_id TEXT    NOT NULL,
      votes             INTEGER DEFAULT 0,
      created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_submissions_request ON color_submissions(request_id)`,
    `CREATE TABLE IF NOT EXISTS comments (
      id          TEXT    PRIMARY KEY,
      user_id     TEXT    NOT NULL,
      entity_type TEXT    NOT NULL,
      entity_id   TEXT    NOT NULL,
      content     TEXT    NOT NULL,
      likes       INTEGER DEFAULT 0,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_comments_entity ON comments(entity_type, entity_id)`,
    `CREATE TABLE IF NOT EXISTS challenges (
      id          TEXT    PRIMARY KEY,
      title       TEXT    NOT NULL,
      description TEXT,
      start_date  DATETIME NOT NULL,
      end_date    DATETIME NOT NULL,
      status      TEXT    NOT NULL DEFAULT 'active'
    )`,
    `CREATE TABLE IF NOT EXISTS challenge_entries (
      id           TEXT    PRIMARY KEY,
      challenge_id TEXT    NOT NULL,
      user_id      TEXT    NOT NULL,
      palette_id   TEXT    NOT NULL,
      votes        INTEGER DEFAULT 0,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_entries_challenge ON challenge_entries(challenge_id)`,
    `CREATE TABLE IF NOT EXISTS color_previews (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      color_id         TEXT    NOT NULL,
      user_id          TEXT,
      session_id       TEXT    NOT NULL,
      duration_seconds INTEGER NOT NULL,
      created_at       DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_color_previews_color ON color_previews(color_id)`,
    `CREATE INDEX IF NOT EXISTS idx_color_previews_user ON color_previews(user_id)`,
    `CREATE TABLE IF NOT EXISTS user_likes (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      color_id   TEXT    NOT NULL,
      user_id    TEXT,
      session_id TEXT    NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(color_id, user_id, session_id)
    )`,
    `CREATE INDEX IF NOT EXISTS idx_user_likes_color ON user_likes(color_id)`,
    `CREATE INDEX IF NOT EXISTS idx_user_likes_user ON user_likes(user_id)`,
    `CREATE TABLE IF NOT EXISTS transition_votes (
      id            TEXT    PRIMARY KEY,
      transition_id TEXT    NOT NULL,
      user_id       TEXT    NOT NULL,
      ip_address    TEXT,
      created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(transition_id, user_id)
    )`,
    `CREATE INDEX IF NOT EXISTS idx_transition_votes_transition ON transition_votes(transition_id)`,
    `CREATE INDEX IF NOT EXISTS idx_transition_votes_user ON transition_votes(user_id)`
  ], 'deferred')

  // Upgrade existing users table with OAuth columns if they don't exist
  try {
    await db.execute('ALTER TABLE users ADD COLUMN discord_id TEXT')
  } catch (e) { if (process.env.NODE_ENV === 'development') console.debug('Schema drift handled:', e) }
  try {
    await db.execute('ALTER TABLE users ADD COLUMN discord_username TEXT')
  } catch (e) { if (process.env.NODE_ENV === 'development') console.debug('Schema drift handled:', e) }
  try {
    await db.execute('ALTER TABLE users ADD COLUMN xbox_id TEXT')
  } catch (e) { if (process.env.NODE_ENV === 'development') console.debug('Schema drift handled:', e) }
  try {
    await db.execute('ALTER TABLE users ADD COLUMN xbox_gamertag TEXT')
  } catch (e) { if (process.env.NODE_ENV === 'development') console.debug('Schema drift handled:', e) }
}
