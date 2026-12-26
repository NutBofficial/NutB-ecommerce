-- Remove unused tables that are not used by the NUTB storefront or admin panel.
-- Drop dependent foreign keys first so TiDB allows dropping parent tables cleanly.

ALTER TABLE products DROP FOREIGN KEY fk_products_subcategory;
ALTER TABLE shipping_methods DROP FOREIGN KEY fk_shipping_methods_zone;

DROP TABLE IF EXISTS product_attribute_values;
DROP TABLE IF EXISTS product_attributes;
DROP TABLE IF EXISTS otp_verifications;
DROP TABLE IF EXISTS navigation_items;
DROP TABLE IF EXISTS navigation_menus;
DROP TABLE IF EXISTS subcategories;
DROP TABLE IF EXISTS shipping_zones;
