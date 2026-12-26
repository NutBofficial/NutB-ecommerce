-- 013_seed_serving_videos_text.sql
-- Seed Serving Ideas / Videos section eyebrow, heading, and subtitle

INSERT IGNORE INTO website_settings (setting_key, setting_value, setting_group, is_public) VALUES
  ('serving_eyebrow', 'Serving ideas', 'serving', 1),
  ('serving_heading', 'Beyond the jar.', 'serving', 1),
  ('serving_subtitle', 'Watch how our community spoons, drizzles, and crunches NUTB every day.', 'serving', 1);
