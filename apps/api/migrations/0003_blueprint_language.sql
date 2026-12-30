-- Sites made before blueprints had a language were shown as Vietnamese.
UPDATE projects SET blueprint = json_set(blueprint, '$.language', 'vi') WHERE json_extract(blueprint, '$.language') IS NULL;
