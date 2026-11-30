CREATE TYPE public.app_role AS ENUM ('employee');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY roles_read ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.outlets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  brand_id text NOT NULL CHECK (brand_id IN ('hard-rock', 'shiro', 'yoichi', 'bbb', 'asilo')),
  active boolean NOT NULL DEFAULT true,
  UNIQUE (brand_id, name)
);
GRANT SELECT ON public.outlets TO authenticated;
GRANT ALL ON public.outlets TO service_role;
ALTER TABLE public.outlets ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.staff_outlets (
  user_id uuid NOT NULL,
  outlet_id uuid NOT NULL REFERENCES public.outlets(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, outlet_id)
);
GRANT SELECT ON public.staff_outlets TO authenticated;
GRANT ALL ON public.staff_outlets TO service_role;
ALTER TABLE public.staff_outlets ENABLE ROW LEVEL SECURITY;
CREATE POLICY assignments_read ON public.staff_outlets FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX staff_outlets_outlet_id_idx ON public.staff_outlets(outlet_id);
CREATE POLICY outlets_read ON public.outlets FOR SELECT TO authenticated USING (
  active AND (select public.has_role((select auth.uid()), 'employee'))
  AND id IN (SELECT outlet_id FROM public.staff_outlets WHERE user_id = (select auth.uid()))
);

CREATE TABLE public.member_passes (
  user_id uuid PRIMARY KEY,
  token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '5 minutes')
);
GRANT SELECT ON public.member_passes TO authenticated;
GRANT ALL ON public.member_passes TO service_role;
ALTER TABLE public.member_passes ENABLE ROW LEVEL SECURITY;
CREATE POLICY passes_read ON public.member_passes FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE FUNCTION public.refresh_member_pass()
RETURNS TABLE(token uuid, expires_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE member_id uuid := auth.uid();
BEGIN
  IF member_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM auth.users WHERE id = member_id AND is_anonymous IS NOT TRUE
    AND (email_confirmed_at IS NOT NULL OR phone_confirmed_at IS NOT NULL)
  ) THEN
    RAISE EXCEPTION 'A confirmed membership account is required' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY INSERT INTO public.member_passes AS p (user_id, token, expires_at)
    VALUES (member_id, gen_random_uuid(), now() + interval '5 minutes')
    ON CONFLICT (user_id) DO UPDATE SET token = gen_random_uuid(), expires_at = now() + interval '5 minutes'
    RETURNING p.token, p.expires_at;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.refresh_member_pass() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.refresh_member_pass() TO authenticated;

CREATE FUNCTION public.verify_member_pass(_outlet_id uuid, _token uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE member_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'employee') OR NOT EXISTS (
    SELECT 1 FROM public.staff_outlets s JOIN public.outlets o ON o.id = s.outlet_id
    WHERE s.user_id = auth.uid() AND s.outlet_id = _outlet_id AND o.active
  ) THEN
    RAISE EXCEPTION 'Outlet access is not authorized' USING ERRCODE = '42501';
  END IF;
  SELECT p.user_id INTO member_id FROM public.member_passes p JOIN auth.users u ON u.id = p.user_id
    WHERE p.token = _token AND p.expires_at > now() AND u.is_anonymous IS NOT TRUE
    AND (u.email_confirmed_at IS NOT NULL OR u.phone_confirmed_at IS NOT NULL);
  IF member_id IS NULL THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  RETURN jsonb_build_object('status', 'verified', 'memberReference', upper(right(member_id::text, 8)));
END;
$$;
REVOKE EXECUTE ON FUNCTION public.verify_member_pass(uuid, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.verify_member_pass(uuid, uuid) TO authenticated;