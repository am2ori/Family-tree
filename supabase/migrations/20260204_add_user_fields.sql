-- Migration: Add phone and email to app_users
-- Date: 2026-02-04
-- Purpose: Support User Management requirements (Name, Phone, Email, Password, Role)

ALTER TABLE app_users 
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS email TEXT;

COMMENT ON COLUMN app_users.phone IS 'Contact number for the system user';
COMMENT ON COLUMN app_users.email IS 'Mirrored email from auth.users for easier display';
