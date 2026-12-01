ALTER TYPE public.app_role ADD VALUE 'super_admin';

CREATE FUNCTION public.list_platform_users()
RETURNS TABLE(id uuid, email text, display_name text, created_at timestamptz, last_sign_in_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'super_admin') THEN
    RAISE EXCEPTION 'Platform admin access is not authorized' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT u.id, u.email::text, p.display_name, u.created_at, u.last_sign_in_at
    FROM auth.users u
    LEFT JOIN public.profiles p ON p.id = u.id
    ORDER BY u.created_at DESC;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.list_platform_users() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.list_platform_users() TO authenticated;

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'super_admin' FROM auth.users WHERE email = 'amanmahtani10@outlook.com'
ON CONFLICT (user_id, role) DO NOTHING;
