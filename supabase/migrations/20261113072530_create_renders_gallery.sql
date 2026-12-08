/*
# Create renders table for the Faithle3D gallery

1. New Tables
- `renders`
  - `id` (uuid, primary key)
  - `title` (text, required, up to 120 characters)
  - `prompt` (text, required, up to 1000 characters) - the motion prompt used for the render
  - `preset` (text, required) - one of the studio style presets
  - `image_url` (text, optional) - a small compressed preview of the source photo as a data URL
  - `created_at` (timestamptz) - when the render was saved

2. Security
- Enable RLS on `renders`.
- The app has no sign-in, so anonymous visitors can read and add renders (`anon` and `authenticated`).
- No UPDATE or DELETE access is granted, so saved renders cannot be altered or removed through the app.

3. Notes
- Renders are shared in a public gallery by design.
*/

CREATE TABLE IF NOT EXISTS renders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  prompt text NOT NULL CHECK (char_length(prompt) BETWEEN 1 AND 1000),
  preset text NOT NULL CHECK (preset IN ('cinematic-3d', 'cyberpunk-drift', 'liquid-chrome', 'anime-vfx')),
  image_url text CHECK (image_url IS NULL OR char_length(image_url) <= 400000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS renders_created_at_idx ON renders (created_at DESC);

ALTER TABLE renders ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON renders TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_renders" ON renders;
CREATE POLICY "anon_select_renders" ON renders FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_renders" ON renders;
CREATE POLICY "anon_insert_renders" ON renders FOR INSERT
  TO anon, authenticated WITH CHECK (true);
