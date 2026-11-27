-- Connect to log_intelligence_db.
-- Register your account through the application first.
-- Replace the example email with your registered email.
-- Execute only as an authorized database administrator.

UPDATE public.users
SET role = 'ADMIN'
WHERE email = 'your-email@example.com'
AND role = 'USER';

-- Log out and log in again to obtain an updated JWT.
