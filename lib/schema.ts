// Keep in sync with db/schema.sql
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS staff (
  id               TEXT PRIMARY KEY,           -- '01' .. '28'
  name             TEXT NOT NULL,
  category         TEXT NOT NULL,              -- PPP / AKP / SWASTA & KAFA
  email            TEXT,                       -- Google account (lowercase), set by admin
  active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS attendance (
  id              SERIAL PRIMARY KEY,
  staff_id        TEXT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  day             DATE NOT NULL,               -- Malaysia date
  in_at           TIMESTAMPTZ,
  in_lat          DOUBLE PRECISION,
  in_lng          DOUBLE PRECISION,
  in_accuracy_m   DOUBLE PRECISION,
  in_distance_m   DOUBLE PRECISION,
  in_device       TEXT,                        -- phone that checked in
  in_late         BOOLEAN,                     -- late by the rule in force at check-in
  absent_reason   TEXT,                        -- set when the teacher reports absence
  absent_type     TEXT,                        -- CUTI TANPA REKOD / CUTI SAKIT / MC / LAIN-LAIN
  absent_place    TEXT,                        -- optional
  absent_time     TEXT,                        -- optional
  absent_at       TIMESTAMPTZ,
  out_at          TIMESTAMPTZ,
  out_lat         DOUBLE PRECISION,
  out_lng         DOUBLE PRECISION,
  out_accuracy_m  DOUBLE PRECISION,
  out_distance_m  DOUBLE PRECISION,
  out_early_reason TEXT,                       -- reason for leaving before going-home time
  out_face_dist   DOUBLE PRECISION,
  UNIQUE (staff_id, day)
);
CREATE INDEX IF NOT EXISTS attendance_day_idx ON attendance (day);

-- Upgrades for databases created by earlier versions
ALTER TABLE staff ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE staff DROP COLUMN IF EXISTS pw_hash;
ALTER TABLE staff DROP COLUMN IF EXISTS failed_logins;
ALTER TABLE staff DROP COLUMN IF EXISTS locked_until;
ALTER TABLE staff DROP COLUMN IF EXISTS face_descriptors;
ALTER TABLE attendance DROP COLUMN IF EXISTS in_face_dist;
ALTER TABLE attendance DROP COLUMN IF EXISTS out_face_dist;
ALTER TABLE attendance DROP COLUMN IF EXISTS in_photo;
ALTER TABLE attendance DROP COLUMN IF EXISTS out_photo;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS in_device TEXT;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS absent_reason TEXT;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS absent_at TIMESTAMPTZ;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS out_early_reason TEXT;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS in_late BOOLEAN;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS absent_type TEXT;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS absent_place TEXT;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS absent_time TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS staff_email_key ON staff (email);
-- One check-in per phone per day
CREATE UNIQUE INDEX IF NOT EXISTS attendance_day_device_key ON attendance (day, in_device);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value JSONB NOT NULL
);
INSERT INTO settings (key, value) VALUES
  ('school', '{"name":"SK Temai","lat":3.542205,"lng":103.224966,"radiusM":500,"lateFrom":"07:26","goHome":{"1":"13:35","2":"13:35","3":"13:05","4":"13:35","5":"11:35"}}')
ON CONFLICT (key) DO NOTHING;

-- One-time change (requested 30 Dec 2026): check-in distance 1000 m -> 500 m.
-- Runs once; later changes made in Tetapan are kept.
UPDATE settings SET value = jsonb_set(value, '{radiusM}', '500')
  WHERE key = 'school' AND NOT EXISTS (SELECT 1 FROM settings WHERE key = 'migration_radius_500');
INSERT INTO settings (key, value) VALUES ('migration_radius_500', 'true') ON CONFLICT (key) DO NOTHING;
`;
