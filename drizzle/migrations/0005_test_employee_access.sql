-- Test-only grant: lets amanmahtani10@outlook.com (already super_admin) also act as an
-- employee across every outlet, to exercise the scanner UI. Remove this once real outlet
-- employee accounts are onboarded with their own emails.
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'employee' FROM auth.users WHERE email = 'amanmahtani10@outlook.com'
ON CONFLICT (user_id, role) DO NOTHING;

INSERT INTO public.staff_outlets (user_id, outlet_id)
SELECT u.id, o.id
FROM auth.users u
CROSS JOIN public.outlets o
WHERE u.email = 'amanmahtani10@outlook.com'
ON CONFLICT DO NOTHING;
