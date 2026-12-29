CREATE TABLE blocks (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  js TEXT NOT NULL,
  -- StyleX rules as JSON. A page merges the rules of all its blocks into one style sheet.
  css_rules TEXT NOT NULL
);
