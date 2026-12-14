CREATE TABLE IF NOT EXISTS library (
  user_email TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('history', 'later', 'liked', 'playlist')),
  video_id TEXT NOT NULL,
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_email, kind, video_id)
);
CREATE INDEX IF NOT EXISTS idx_library_user_kind ON library(user_email, kind);