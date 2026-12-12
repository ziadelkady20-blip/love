CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS love_site_config (
  id smallint PRIMARY KEY CHECK (id = 1),
  sender_name text NOT NULL,
  recipient_name text NOT NULL,
  nickname text NOT NULL,
  password_hash text NOT NULL,
  message text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS unlock_attempts (
  ip_hash text PRIMARY KEY,
  attempts integer NOT NULL DEFAULT 0,
  window_started_at timestamptz NOT NULL DEFAULT now()
);