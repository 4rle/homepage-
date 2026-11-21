CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  school TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  festival_date TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS applications_created_at ON applications(created_at);
