-- Supabase SQL for creating the 'matches' table

CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  title TEXT NOT NULL,
  team_home TEXT NOT NULL,
  team_away TEXT NOT NULL,
  kick_off_datetime TIMESTAMPTZ NOT NULL,
  competition TEXT,
  embed_url_1 TEXT NOT NULL,
  embed_url_2 TEXT,
  replay_url TEXT,
  thumbnail_url TEXT,
  is_live BOOLEAN DEFAULT FALSE,
  is_finished BOOLEAN DEFAULT FALSE
);

-- Enable Row Level Security (RLS) for the matches table
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows public read access to all matches
CREATE POLICY "Allow public read access" ON matches
FOR SELECT USING (true);

-- Create a policy that allows authenticated users to insert, update, and delete matches
-- This assumes you will handle authentication for the admin panel.
-- For simplicity in this initial setup, we might rely on the ADMIN_PASS for API route protection.
-- A more robust solution would use Supabase Auth.
CREATE POLICY "Allow admin operations for authenticated users" ON matches
FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- Note: For the admin panel to work without full Supabase user authentication immediately,
-- you might need a simpler policy or handle authorization at the API route level
-- using the ADMIN_PASS. The policy above is a standard secure starting point.
-- If you want to allow all operations for now (less secure, for easier initial admin setup):
-- DROP POLICY "Allow admin operations for authenticated users" ON matches;
-- CREATE POLICY "Allow all operations for anon key (temporary for admin setup)" ON matches
-- FOR ALL USING (true) WITH CHECK (true);
-- REMEMBER TO SECURE THIS LATER if you use the less secure option.


-- Create a function to move finished matches to replay status (simplified)
CREATE OR REPLACE FUNCTION move_finished_to_replays() RETURNS VOID AS $$
BEGIN
  UPDATE matches
  SET is_live = FALSE, is_finished = TRUE
  WHERE kick_off_datetime < (now() - INTERVAL '2 hours') AND is_live = TRUE;
END;
$$ LANGUAGE plpgsql;

-- You can call this function using:
-- SELECT move_finished_to_replays();

-- Or schedule it using Supabase's cron jobs (pg_cron extension needed and enabled on Supabase)
-- Example: Run every hour
-- SELECT cron.schedule('hourly-match-cleanup', '0 * * * *', 'SELECT move_finished_to_replays();');


-- Sample data (optional, for testing)
-- INSERT INTO matches (title, team_home, team_away, kick_off_datetime, competition, embed_url_1, thumbnail_url, is_live)
-- VALUES 
--   ('Champions League Final', 'Real Madrid', 'Liverpool', now() + interval '1 hour', 'Champions League', 'https://player.example.com/live1', 'https://image.example.com/thumb1.jpg', FALSE),
--   ('Premier League Clash', 'Man City', 'Chelsea', now() - interval '30 minutes', 'Premier League', 'https://player.example.com/live2', 'https://image.example.com/thumb2.jpg', TRUE);
