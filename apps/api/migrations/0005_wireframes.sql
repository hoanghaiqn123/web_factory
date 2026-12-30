-- The outline of each site, with the request it was drawn for. Blocks are assembled after a person approves it.
CREATE TABLE wireframes (
  id TEXT PRIMARY KEY,
  prompt TEXT NOT NULL,
  wireframe TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
