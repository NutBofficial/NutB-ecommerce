-- ============================================================================
-- 9. SEED DATA (Idempotent)
-- ============================================================================

INSERT IGNORE INTO admin_roles (id, name, slug, description, is_system) VALUES
  (1, 'Super Admin', 'super-admin', 'Full unrestricted access to all NUTB admin modules', 1),
  (2, 'Store Manager', 'store-manager', 'Manage products, categories, orders, inventory, coupons, and content', 1),
  (3, 'Order & Inventory Staff', 'staff', 'Manage order fulfillment, shipments, and stock quantities', 1);

INSERT IGNORE INTO permissions (code, name, module, description) VALUES
  ('dashboard.view', 'View Dashboard', 'dashboard', 'View analytics and KPIs'),
  ('products.manage', 'Manage Products', 'products', 'Create, update, and delete products'),
  ('categories.manage', 'Manage Categories', 'categories', 'Create, update, and delete categories'),
  ('orders.manage', 'Manage Orders', 'orders', 'View and update orders, shipments, and refunds'),
  ('customers.manage', 'Manage Customers', 'customers', 'View and manage customer accounts'),
  ('inventory.manage', 'Manage Inventory', 'inventory', 'Update stock levels and thresholds'),
  ('coupons.manage', 'Manage Coupons', 'coupons', 'Create and manage discount coupons'),
  ('content.manage', 'Manage Website Content', 'content', 'Manage banners, pages, and reviews'),
  ('payments.manage', 'Manage Payments', 'payments', 'View payments and process refunds'),
  ('communications.manage', 'Manage Email & WhatsApp', 'communications', 'Manage email templates and WhatsApp logs'),
  ('settings.manage', 'Manage Settings', 'settings', 'Update website and integration settings'),
  ('users.manage', 'Manage Admin Users & Roles', 'admin', 'Manage admin users, roles, and audit logs');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions;

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions WHERE code != 'users.manage';

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions WHERE code IN ('dashboard.view', 'orders.manage', 'inventory.manage');

INSERT IGNORE INTO categories (id, name, slug, description, image_url, display_order, is_active, seo_title, seo_description) VALUES
  (1, 'Singles', 'singles', 'Signature single jars of NUTB honey-infused whole nuts and crunchy seeds.', '/images/jar.webp', 1, 1, 'Singles | NUTB Honey-Infused Nuts & Seeds', 'Shop single jars of NUTB honey-infused nuts and seeds crafted in Kerala.'),
  (2, 'Bundles', 'bundles', 'Double the crunch with our curated NUTB jar bundles.', '/images/jar.webp', 2, 1, 'Bundles | NUTB Honey-Infused Nuts & Seeds', 'Save on NUTB honey-infused nuts and seeds bundles.'),
  (3, 'Gift Boxes', 'gift-boxes', 'Signature cobalt-and-gold NUTB gift boxes made for sharing.', '/images/packaging.webp', 3, 1, 'Gift Boxes | NUTB Honey-Infused Nuts & Seeds', 'Gift a little gold with NUTB Mini Boost Gift Boxes.');

INSERT IGNORE INTO products (
  id, category_id, name, slug, sku, badge_tag, card_bg_color, short_size_label,
  short_description, description, price, compare_at_price, is_featured, is_published,
  seo_title, seo_description
) VALUES
  (
    1, 1, 'Honey Infused Nuts & Seeds', 'honey-infused-nuts-and-seeds', 'NUTB-ORIG-290',
    'THE ORIGINAL', '#ffe8a6', '290 g Â· 1 jar',
    'A spoonful of golden honey, whole nuts and crunchy seeds.',
    'A spoonful of golden honey, whole nuts and crunchy seeds. Try it straight from the jar, over yogurt, or on a warm slice of toast.',
    299.00, 349.00, 1, 1,
    'Honey Infused Nuts & Seeds (290g) | NUTB',
    'Our original 290g jar of whole nuts and crunchy seeds drenched in golden honey, crafted in Kerala.'
  ),
  (
    2, 2, 'The Golden Duo', 'the-golden-duo', 'NUTB-DUO-580',
    'DOUBLE THE CRUNCH', '#dfe5ff', '290 g Ã— 2 jars',
    'Two jars of our original honey-infused mix.',
    'Two jars of our original honey-infused mix. Keep one in the pantry and share the otherâ€”if you can bear to part with it.',
    549.00, 698.00, 1, 1,
    'The Golden Duo (2 Ã— 290g) | NUTB',
    'Two jars of NUTB original honey-infused nuts and seeds. Double the crunch, crafted in Kerala.'
  ),
  (
    3, 3, 'Mini Boost Gift Box', 'mini-boost-gift-box', 'NUTB-GIFT-290',
    'MADE FOR SHARING', '#fde0bd', '290 g jar Â· Gift box',
    'Our original honey-infused nuts and seeds in a signature cobalt-and-gold box.',
    'Our original honey-infused nuts and seeds in a signature cobalt-and-gold box. A little something for the person who always shares their snacks.',
    399.00, 449.00, 1, 1,
    'Mini Boost Gift Box | NUTB',
    'Our signature 290g jar in a cobalt-and-gold NUTB gift box. Made for sharing.'
  );

INSERT IGNORE INTO product_images (id, product_id, image_url, alt_text, display_order, is_primary) VALUES
  (1, 1, '/images/jar.webp', 'NUTB Honey Infused Nuts & Seeds 290g jar', 1, 1),
  (2, 1, '/images/honey-pour.webp', 'Golden honey poured over cashews, almonds and pumpkin seeds', 2, 0),
  (3, 2, '/images/jar.webp', 'NUTB The Golden Duo two jars', 1, 1),
  (4, 2, '/images/whole-nuts.webp', 'Whole nuts and seeds in a blue bowl', 2, 0),
  (5, 3, '/images/packaging.webp', 'NUTB Mini Boost Gift Box and jar', 1, 1),
  (6, 3, '/images/jar-finish.webp', 'NUTB jar sealed with gold lid', 2, 0);

INSERT IGNORE INTO product_variants (id, product_id, name, sku, weight_label, price, compare_at_price, is_default, is_active) VALUES
  (1, 1, '290 g Â· 1 jar', 'NUTB-ORIG-290-V1', '290 g', 299.00, 349.00, 1, 1),
  (2, 2, '290 g Ã— 2 jars', 'NUTB-DUO-580-V1', '580 g', 549.00, 698.00, 1, 1),
  (3, 3, '290 g jar Â· Gift box', 'NUTB-GIFT-290-V1', '290 g', 399.00, 449.00, 1, 1);

INSERT IGNORE INTO inventory (id, product_id, variant_id, stock_quantity, reserved_quantity, low_stock_threshold, allow_backorder) VALUES
  (1, 1, 1, 120, 0, 15, 0),
  (2, 2, 2, 80, 0, 10, 0),
  (3, 3, 3, 60, 0, 10, 0);

INSERT IGNORE INTO shipping_methods (id, name, code, description, flat_rate, free_shipping_threshold, estimated_days, is_active) VALUES
  (1, 'Standard Delivery', 'standard', 'Free delivery on orders over â‚¹699', 49.00, 699.00, '3-5 business days', 1);

INSERT IGNORE INTO coupons (id, code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, is_active) VALUES
  (1, 'GOLDEN10', '10% off on orders above â‚¹500', 'percentage', 10.00, 500.00, 150.00, 1000, 1);

INSERT IGNORE INTO banners (id, placement, eyebrow, title, subtitle, cta_label, cta_url, image_url, display_order, is_active) VALUES
  (1, 'hero', 'A little wild. A little sweet.', 'Go nuts. Stay golden.', 'Premium nuts and seeds drenched in golden honey. Big crunch, real ingredients, and a little sweetness in every spoonful.', 'Shop the crunch', '/shop', '/images/honey-hero.webp', 1, 1);

INSERT IGNORE INTO website_settings (setting_key, setting_value, setting_group, is_public) VALUES
  ('site_name', 'NUTB', 'general', 1),
  ('site_tagline', 'Go nuts. Stay golden.', 'general', 1),
  ('logo_url', '/images/logo/NUTB-logo.png', 'general', 1),
  ('currency_code', 'INR', 'commerce', 1),
  ('currency_symbol', 'â‚¹', 'commerce', 1),
  ('free_shipping_threshold', '699', 'shipping', 1),
  ('standard_shipping_rate', '49', 'shipping', 1),
  ('tax_rate_percent', '0', 'tax', 1),
  ('contact_email', 'hello@nutb.in', 'contact', 1),
  ('contact_phone', '+91 90000 00000', 'contact', 1),
  ('whatsapp_business_number', '919000000000', 'whatsapp', 1),
  ('business_address', 'Kochi, Kerala, India', 'contact', 1),
  ('announcement_text', 'Free delivery on orders over â‚¹699', 'general', 1),
  ('default_seo_title', 'NUTB | Go Nuts. Stay Golden.', 'seo', 1),
  ('default_seo_description', 'Premium honey-infused nuts and seeds crafted in Kerala since 2023.', 'seo', 1),
  ('home_showcase_eyebrow', 'Why NUTB', 'cms', 1),
  ('home_showcase_heading', 'From Kerala, with honey.', 'cms', 1),
  ('home_showcase_1_tab', 'Real Honey', 'cms', 1),
  ('home_showcase_1_title', 'Golden honey, never rushed.', 'cms', 1),
  ('home_showcase_1_desc', 'Pure golden honey coats every nut and seed in small batches so each spoonful stays glossy and naturally sweet.', 'cms', 1),
  ('home_showcase_1_image', '/images/honey-pour.webp', 'cms', 1),
  ('home_showcase_2_tab', 'Big Crunch', 'cms', 1),
  ('home_showcase_2_title', 'Whole nuts & crisp seeds.', 'cms', 1),
  ('home_showcase_2_desc', 'Creamy cashews, roasted almonds, and crunchy pumpkin seeds bring real texture in every single bite.', 'cms', 1),
  ('home_showcase_2_image', '/images/whole-nuts.webp', 'cms', 1),
  ('home_showcase_3_tab', 'Kerala Crafted', 'cms', 1),
  ('home_showcase_3_title', 'Small-batch jarred fresh.', 'cms', 1),
  ('home_showcase_3_desc', 'Crafted in Kochi since 2023 and sealed fresh for breakfast bowls, warm toast, or gifting.', 'cms', 1),
  ('home_showcase_3_image', '/images/jar-finish.webp', 'cms', 1),
  ('founder_eyebrow', 'Meet the founder', 'founder', 1),
  ('founder_heading', 'Crafted with heart in Kerala.', 'founder', 1),
  ('founder_name', 'NUTB Founder', 'founder', 1),
  ('founder_role', 'Founder Â· Kerala, Est. 2023', 'founder', 1),
  ('founder_bio', 'NUTB started in Kerala in 2023 with a simple idea: whole nuts and seeds taste even better with golden honey. Every jar is small-batch crafted with real ingredients.', 'founder', 1),
  ('founder_image_url', '/images/honey-pour.webp', 'founder', 1),
  ('hero_heading_1', 'Go nuts.', 'hero', 1),
  ('hero_heading_2', 'Stay golden.', 'hero', 1),
  ('hero_description', 'Premium nuts and seeds drenched in golden honey. Big crunch, real ingredients, and a little sweetness in every spoonful.', 'hero', 1),
  ('hero_cta_label', 'Shop the crunch', 'hero', 1),
  ('hero_cta_url', '/shop', 'hero', 1),
  ('hero_image_desktop', '/images/honey-hero.webp', 'hero', 1),
  ('hero_image_mobile', '/images/honey-hero.webp', 'hero', 1),
  ('hero_bg_image_url', '', 'hero', 1),
  ('process_eyebrow', 'Inside the jar', 'process', 1),
  ('process_heading', 'How itâ€™s made.', 'process', 1),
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
  ('gift_eyebrow', 'The Mini Boost Gift Box', 'gift', 1),
  ('gift_heading', 'Give a little gold.', 'gift', 1),
  ('gift_description', 'Our signature jar, boxed in cobalt and gold for the friend who always shares their snacks.', 'gift', 1),
  ('gift_image_url', '/images/packaging.webp', 'gift', 1),
  ('faq_eyebrow', 'The sweet details', 'faq', 1),
  ('faq_heading', 'Good to know.', 'faq', 1),
  ('mix_eyebrow', 'The original NUTB jar', 'mix', 1),
  ('mix_heading', 'Meet the mix.', 'mix', 1),
  ('mix_cta_label', 'Explore the original', 'mix', 1),
  ('mix_image_url', '/images/campaign.webp', 'mix', 1),
  ('serving_eyebrow', 'Serving ideas', 'serving', 1),
  ('serving_heading', 'Beyond the jar.', 'serving', 1),
  ('serving_subtitle', 'Watch how our community spoons, drizzles, and crunches NUTB every day.', 'serving', 1);

INSERT IGNORE INTO testimonials (id, author_name, author_location, rating, quote, is_featured_home, is_active, display_order) VALUES
  (1, 'Ananya Nair', 'Kochi, Kerala', 5, 'The crunch of cashews and pumpkin seeds in real golden honey is unreal. My morning yogurt bowl is incomplete without a spoonful of NUTB.', 1, 1, 1),
  (2, 'Rahul Menon', 'Bengaluru', 5, 'Bought The Golden Duo for home and ended up ordering the Mini Boost Gift Box for my sister. Super fresh and zero artificial aftertaste.', 1, 1, 2),
  (3, 'Meera Krishnan', 'Thiruvananthapuram', 5, 'Finally a snack jar that feels indulgent yet wholesome. My kids love it on warm toast before school.', 1, 1, 3);

INSERT IGNORE INTO pages (id, title, slug, content, seo_title, seo_description, is_published) VALUES
  (1, 'About Us', 'about', 'NUTB started in Kerala in 2023 with a simple idea: whole nuts and seeds taste even better with golden honey.', 'About NUTB | Crafted in Kerala', 'Learn about NUTB honey-infused nuts and seeds crafted in Kerala since 2023.', 1),
  (2, 'Contact Us', 'contact', 'Have a question about your NUTB order, wholesale gifting, or ingredients? Reach out to our team in Kochi, Kerala.', 'Contact Us | NUTB', 'Get in touch with the NUTB team in Kerala.', 1),
  (3, 'Privacy Policy', 'privacy-policy', 'We respect your privacy and protect your personal information used to fulfill your NUTB orders.', 'Privacy Policy | NUTB', 'NUTB privacy policy and data protection practices.', 1),
  (4, 'Terms and Conditions', 'terms-and-conditions', 'By ordering from NUTB, you agree to our standard terms of service, pricing, and delivery guidelines.', 'Terms and Conditions | NUTB', 'Terms and conditions for shopping on NUTB.', 1),
  (5, 'Shipping Policy', 'shipping-policy', 'Orders are dispatched from Kerala within 1-2 business days. Free delivery on orders over â‚¹699.', 'Shipping Policy | NUTB', 'NUTB shipping rates, delivery timelines, and free shipping threshold.', 1),
  (6, 'Return and Refund Policy', 'return-refund-policy', 'If your jar arrives damaged or tampered with, contact us within 48 hours of delivery for a replacement or refund.', 'Return & Refund Policy | NUTB', 'NUTB return, replacement, and refund policy.', 1);

INSERT IGNORE INTO email_templates (template_key, name, subject, html_body, is_active) VALUES
  ('welcome', 'Customer Welcome', 'Welcome to NUTB â€” Go nuts. Stay golden.', '<h1>Welcome to NUTB, {{name}}!</h1><p>Thanks for joining the NUTB pantry. Explore our honey-infused nuts and seeds crafted in Kerala.</p>', 1),
  ('email_verification', 'Email Verification', 'Verify your NUTB email address', '<h1>Verify your email</h1><p>Use this link to verify your NUTB account: <a href="{{verifyUrl}}">Verify Email</a></p>', 1),
  ('forgot_password', 'Forgot Password', 'Reset your NUTB password', '<h1>Password Reset</h1><p>Click the link below to reset your NUTB password (expires in 1 hour):</p><p><a href="{{resetUrl}}">Reset Password</a></p>', 1),
  ('password_reset_confirmation', 'Password Reset Confirmation', 'Your NUTB password has been updated', '<h1>Password Updated</h1><p>Your NUTB account password was successfully changed.</p>', 1),
  ('order_confirmation', 'Order Confirmation', 'Order Confirmed: {{orderReference}} | NUTB', '<h1>Thank you for your order, {{customerName}}!</h1><p>Order Reference: <strong>{{orderReference}}</strong></p>{{itemsHtml}}<p>Total: <strong>{{grandTotal}}</strong></p>', 1),
  ('payment_successful', 'Payment Successful', 'Payment Received for Order {{orderReference}} | NUTB', '<h1>Payment Successful</h1><p>We received your payment of {{grandTotal}} for order {{orderReference}}.</p>', 1),
  ('payment_failed', 'Payment Failed', 'Payment Failed for Order {{orderReference}} | NUTB', '<h1>Payment Unsuccessful</h1><p>Your payment for order {{orderReference}} could not be completed. You can retry checkout anytime.</p>', 1),
  ('whatsapp_order_confirmation', 'WhatsApp Order Confirmation', 'WhatsApp Order Received: {{orderReference}} | NUTB', '<h1>WhatsApp Order Received</h1><p>We recorded your WhatsApp order {{orderReference}} for {{grandTotal}}. Our team will confirm shortly.</p>', 1),
  ('order_shipped', 'Order Shipped', 'Your NUTB Order {{orderReference}} Has Shipped!', '<h1>On the way!</h1><p>Order {{orderReference}} has been shipped via {{carrier}}. Tracking: {{trackingNumber}}</p>', 1),
  ('order_delivered', 'Order Delivered', 'Delivered: NUTB Order {{orderReference}}', '<h1>Order Delivered</h1><p>Your NUTB order {{orderReference}} has been delivered. Enjoy the crunch!</p>', 1),
  ('order_cancelled', 'Order Cancelled', 'Order Cancelled: {{orderReference}} | NUTB', '<h1>Order Cancelled</h1><p>Your NUTB order {{orderReference}} has been cancelled.</p>', 1),
  ('refund_confirmation', 'Refund Confirmation', 'Refund Processed for Order {{orderReference}} | NUTB', '<h1>Refund Processed</h1><p>A refund of {{refundAmount}} for order {{orderReference}} has been initiated.</p>', 1);

