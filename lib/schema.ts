// Keep in sync with db/schema.sql
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS staff (
  id               TEXT PRIMARY KEY,           -- '01' .. '28'
  name             TEXT NOT NULL,
  category         TEXT NOT NULL,              -- PPP / AKP / SWASTA & KAFA
  pw_hash          TEXT NOT NULL,              -- bcrypt of last 4 IC digits
  face_descriptors JSONB,                      -- array of 128-number arrays
  active           BOOLEAN NOT NULL DEFAULT TRUE,
  failed_logins    INT NOT NULL DEFAULT 0,
  locked_until     TIMESTAMPTZ,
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
  in_face_dist    DOUBLE PRECISION,
  in_photo        TEXT,                        -- small JPEG data URL
  out_at          TIMESTAMPTZ,
  out_lat         DOUBLE PRECISION,
  out_lng         DOUBLE PRECISION,
  out_accuracy_m  DOUBLE PRECISION,
  out_distance_m  DOUBLE PRECISION,
  out_face_dist   DOUBLE PRECISION,
  out_photo       TEXT,
  UNIQUE (staff_id, day)
);
CREATE INDEX IF NOT EXISTS attendance_day_idx ON attendance (day);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value JSONB NOT NULL
);
INSERT INTO settings (key, value) VALUES
  ('school', '{"name":"SK Temai","lat":3.542205,"lng":103.224966,"radiusM":1000,"lateAfter":"07:30"}')
ON CONFLICT (key) DO NOTHING;
`;
