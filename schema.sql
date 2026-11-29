-- Schéma Cloudflare D1 pour Secret Santa 2026
-- À exécuter une seule fois dans Cloudflare Dashboard > D1 > Console

CREATE TABLE IF NOT EXISTS participants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  display_name TEXT NOT NULL,
  normalized_name TEXT NOT NULL UNIQUE,
  pin_salt TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  assigned_to_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (assigned_to_id) REFERENCES participants(id)
);

CREATE TABLE IF NOT EXISTS event_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  draw_completed INTEGER NOT NULL DEFAULT 0,
  drawn_at TEXT
);

INSERT OR IGNORE INTO event_state (id, draw_completed, drawn_at)
VALUES (1, 0, NULL);
