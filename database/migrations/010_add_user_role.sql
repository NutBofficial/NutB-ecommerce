-- 010_add_user_role.sql
-- Explicit customer role column on users table for strict role separation from admins

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS role VARCHAR(40) NOT NULL DEFAULT 'customer' AFTER password_hash;
