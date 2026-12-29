ALTER TABLE blocks ADD COLUMN name TEXT GENERATED ALWAYS AS (substr(id, 1, instr(id, '@') - 1)) VIRTUAL;
ALTER TABLE blocks ADD COLUMN version INTEGER GENERATED ALWAYS AS (CAST(substr(id, instr(id, '@') + 1) AS INTEGER)) VIRTUAL;
CREATE INDEX blocks_by_name ON blocks (name, version);

CREATE VIRTUAL TABLE block_search USING fts5 (id UNINDEXED, name, description, tokenize = 'porter');
INSERT INTO block_search SELECT id, name, json_extract(manifest, '$.description') FROM blocks;
CREATE TRIGGER blocks_after_insert AFTER INSERT ON blocks BEGIN
  INSERT INTO block_search VALUES (new.id, new.name, json_extract(new.manifest, '$.description'));
END;

CREATE TABLE drafts (
  id TEXT PRIMARY KEY,
  blueprint TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
