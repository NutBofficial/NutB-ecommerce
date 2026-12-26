-- 011_create_founder_videos_testimonials.sql
-- Serving idea videos, customer testimonials, and founder settings

CREATE TABLE IF NOT EXISTS serving_videos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  video_url VARCHAR(500) NOT NULL,
  thumbnail_url VARCHAR(500) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_serving_videos_active_order (is_active, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS testimonials (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  author_name VARCHAR(120) NOT NULL,
  author_location VARCHAR(120) NULL,
  rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
  quote TEXT NOT NULL,
  is_featured_home TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_testimonials_home (is_active, is_featured_home, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO website_settings (setting_key, setting_value, setting_group, is_public) VALUES
  ('founder_eyebrow', 'Meet the founder', 'founder', 1),
  ('founder_heading', 'Crafted with heart in Kerala.', 'founder', 1),
  ('founder_name', 'NUTB Founder', 'founder', 1),
  ('founder_role', 'Founder · Kerala, Est. 2023', 'founder', 1),
  ('founder_bio', 'NUTB started in Kerala in 2023 with a simple idea: whole nuts and seeds taste even better with golden honey. Every jar is small-batch crafted with real ingredients.', 'founder', 1),
  ('founder_image_url', '/images/honey-pour.webp', 'founder', 1);

INSERT IGNORE INTO testimonials (id, author_name, author_location, rating, quote, is_featured_home, is_active, display_order) VALUES
  (1, 'Ananya Nair', 'Kochi, Kerala', 5, 'The crunch of cashews and pumpkin seeds in real golden honey is unreal. My morning yogurt bowl is incomplete without a spoonful of NUTB.', 1, 1, 1),
  (2, 'Rahul Menon', 'Bengaluru', 5, 'Bought The Golden Duo for home and ended up ordering the Mini Boost Gift Box for my sister. Super fresh and zero artificial aftertaste.', 1, 1, 2),
  (3, 'Meera Krishnan', 'Thiruvananthapuram', 5, 'Finally a snack jar that feels indulgent yet wholesome. My kids love it on warm toast before school.', 1, 1, 3);
