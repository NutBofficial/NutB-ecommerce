-- 012_seed_all_site_sections.sql
-- Seed all dynamic storefront sections (Hero Desktop/Mobile, Founder, Inside the Jar, Gift Box, Sweet Details, Original Jar)

INSERT IGNORE INTO website_settings (setting_key, setting_value, setting_group, is_public) VALUES
  -- Hero Banner
  ('hero_heading_1', 'Go nuts.', 'hero', 1),
  ('hero_heading_2', 'Stay golden.', 'hero', 1),
  ('hero_description', 'Premium nuts and seeds drenched in golden honey. Big crunch, real ingredients, and a little sweetness in every spoonful.', 'hero', 1),
  ('hero_cta_label', 'Shop the crunch', 'hero', 1),
  ('hero_cta_url', '/shop', 'hero', 1),
  ('hero_image_desktop', '/images/honey-hero.webp', 'hero', 1),
  ('hero_image_mobile', '/images/honey-hero.webp', 'hero', 1),
  ('hero_bg_image_url', '', 'hero', 1),

  -- Inside the Jar (3 Steps)
  ('process_eyebrow', 'Inside the jar', 'process', 1),
  ('process_heading', 'How it’s made.', 'process', 1),
  ('process_subtitle', 'Whole nuts, crunchy seeds, and the golden pour that brings them together.', 'process', 1),
  ('process_step_1_title', 'Start with the crunch.', 'process', 1),
  ('process_step_1_desc', 'Whole nuts and seeds bring the bite, from creamy cashews to crisp pumpkin seeds.', 'process', 1),
  ('process_step_1_image', '/images/whole-nuts.webp', 'process', 1),
  ('process_step_2_title', 'Pour on the gold.', 'process', 1),
  ('process_step_2_desc', 'Golden honey coats the mix, adding a mellow sweetness to every spoonful.', 'process', 1),
  ('process_step_2_image', '/images/golden-honey.webp', 'process', 1),
  ('process_step_3_title', 'Seal it in a jar.', 'process', 1),
  ('process_step_3_desc', 'Ready to spoon over breakfast, tuck into a gift, or snack on straight from the jar.', 'process', 1),
  ('process_step_3_image', '/images/jar-finish.webp', 'process', 1),

  -- The Mini Boost Gift Box
  ('gift_eyebrow', 'The Mini Boost Gift Box', 'gift', 1),
  ('gift_heading', 'Give a little gold.', 'process', 1),
  ('gift_description', 'Our signature jar, boxed in cobalt and gold for the friend who always shares their snacks.', 'gift', 1),
  ('gift_image_url', '/images/packaging.webp', 'gift', 1),

  -- The Sweet Details (FAQ)
  ('faq_eyebrow', 'The sweet details', 'faq', 1),
  ('faq_heading', 'Good to know.', 'faq', 1),

  -- The Original NUTB Jar (Story page)
  ('mix_eyebrow', 'The original NUTB jar', 'mix', 1),
  ('mix_heading', 'Meet the mix.', 'mix', 1),
  ('mix_cta_label', 'Explore the original', 'mix', 1),
  ('mix_image_url', '/images/campaign.webp', 'mix', 1);
