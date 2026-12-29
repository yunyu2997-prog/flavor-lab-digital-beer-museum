-- 在同一个事务内由 server/database.mjs 执行，并在成功后写入 user_version。
-- 所有 at / expires 字段使用 UTC 毫秒。品鉴日另按用户本地日期保存。
CREATE TABLE schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at INTEGER NOT NULL
) STRICT;

CREATE TABLE beers (
  id TEXT PRIMARY KEY, position INTEGER NOT NULL,
  name TEXT NOT NULL, body TEXT NOT NULL CHECK(json_valid(body))
) STRICT;
CREATE TABLE brands (
  id TEXT PRIMARY KEY, beer_id TEXT NOT NULL REFERENCES beers(id),
  position INTEGER NOT NULL, name TEXT NOT NULL,
  benchmark TEXT NOT NULL CHECK(json_array_length(benchmark)=4),
  body TEXT NOT NULL CHECK(json_valid(body)),
  UNIQUE (id, beer_id)
) STRICT;
CREATE TABLE questions (
  id TEXT PRIMARY KEY, position INTEGER NOT NULL,
  axis INTEGER NOT NULL CHECK(axis BETWEEN 0 AND 3),
  body TEXT NOT NULL CHECK(json_valid(body))
) STRICT;
CREATE TABLE personalities (
  code TEXT PRIMARY KEY, position INTEGER NOT NULL, title TEXT NOT NULL,
  body TEXT NOT NULL CHECK(json_valid(body))
) STRICT;
CREATE TABLE brew_regions (id TEXT PRIMARY KEY, body TEXT NOT NULL CHECK(json_valid(body))) STRICT;
CREATE TABLE brew_styles (id TEXT PRIMARY KEY, body TEXT NOT NULL CHECK(json_valid(body))) STRICT;

-- 只保留恢复码、会话令牌的摘要。访客的浏览器记录不在这些表里。
CREATE TABLE archives (
  id TEXT PRIMARY KEY,
  key_hash TEXT NOT NULL UNIQUE CHECK(length(key_hash)=64),
  revision INTEGER NOT NULL CHECK(revision>=1),
  entered INTEGER NOT NULL DEFAULT 0 CHECK(entered IN (0,1)),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
) STRICT;
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY CHECK(length(token_hash)=64),
  archive_id TEXT NOT NULL REFERENCES archives(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
) STRICT;
CREATE INDEX sessions_by_user ON sessions(archive_id,created_at);
CREATE INDEX sessions_expiry ON sessions(expires_at);

CREATE TABLE quiz_results (
  archive_id TEXT PRIMARY KEY REFERENCES archives(id) ON DELETE CASCADE,
  code TEXT NOT NULL REFERENCES personalities(code),
  question_ids TEXT NOT NULL CHECK(json_array_length(question_ids)=12),
  answers TEXT NOT NULL CHECK(json_array_length(answers)=12),
  totals TEXT NOT NULL CHECK(json_array_length(totals)=4),
  percentages TEXT NOT NULL CHECK(json_array_length(percentages)=4),
  fingerprint TEXT NOT NULL CHECK(json_valid(fingerprint))
) STRICT;
CREATE TABLE cellar_entries (
  archive_id TEXT NOT NULL REFERENCES archives(id) ON DELETE CASCADE,
  brand_id TEXT NOT NULL REFERENCES brands(id),
  position INTEGER NOT NULL, status INTEGER NOT NULL CHECK(status BETWEEN 0 AND 3),
  rating INTEGER CHECK(rating BETWEEN 1 AND 5),
  note TEXT CHECK(length(note)<=88),
  scene TEXT CHECK(scene IN ('便利店','烧烤局','精酿吧','在家独酌')),
  tasting_date TEXT CHECK(length(tasting_date)=10),
  PRIMARY KEY (archive_id,brand_id)
) STRICT;
CREATE TABLE milestones (
  archive_id TEXT NOT NULL REFERENCES archives(id) ON DELETE CASCADE,
  award TEXT NOT NULL, position INTEGER NOT NULL,
  PRIMARY KEY(archive_id,award)
) STRICT;
CREATE TABLE brew_logs (
  archive_id TEXT PRIMARY KEY REFERENCES archives(id) ON DELETE CASCADE,
  batch_count INTEGER NOT NULL CHECK(batch_count>=0),
  body TEXT NOT NULL CHECK(json_valid(body))
) STRICT;
CREATE TABLE style_counts (
  archive_id TEXT NOT NULL REFERENCES archives(id) ON DELETE CASCADE,
  beer_id TEXT NOT NULL REFERENCES beers(id),
  votes INTEGER NOT NULL CHECK(votes>0),
  PRIMARY KEY(archive_id,beer_id)
) STRICT;
CREATE TABLE brand_counts (
  archive_id TEXT NOT NULL REFERENCES archives(id) ON DELETE CASCADE,
  brand_id TEXT NOT NULL REFERENCES brands(id),
  votes INTEGER NOT NULL CHECK(votes>0),
  PRIMARY KEY(archive_id,brand_id)
) STRICT;

-- 全站投票与私人护照分开。一个幂等请求号只能投一次，不保存 IP、存档或设备标识。
CREATE TABLE vote_events (
  event_id TEXT PRIMARY KEY,
  beer_id TEXT NOT NULL REFERENCES beers(id),
  brand_id TEXT,
  created_at INTEGER NOT NULL,
  FOREIGN KEY(brand_id,beer_id) REFERENCES brands(id,beer_id)
) STRICT;
CREATE TABLE vote_totals (
  scope TEXT NOT NULL CHECK(scope IN ('styles','brands')),
  item_id TEXT NOT NULL, total INTEGER NOT NULL CHECK(total>=0),
  PRIMARY KEY (scope,item_id)
) STRICT;
CREATE TRIGGER count_new_vote AFTER INSERT ON vote_events BEGIN
  INSERT INTO vote_totals(scope,item_id,total) VALUES ('styles', NEW.beer_id,1)
    ON CONFLICT(scope,item_id) DO UPDATE SET total=total+1;
  INSERT INTO vote_totals(scope,item_id,total)
    SELECT 'brands',NEW.brand_id,1 WHERE NEW.brand_id IS NOT NULL
    ON CONFLICT(scope,item_id) DO UPDATE SET total=total+1;
END;
