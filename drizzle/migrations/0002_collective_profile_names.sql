CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text CHECK (display_name IS NULL OR char_length(display_name) <= 100)
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE POLICY profiles_update ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));

CREATE FUNCTION public.create_profile_name()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles(id, display_name)
  VALUES (NEW.id, nullif(left(trim(NEW.raw_user_meta_data->>'full_name'), 100), ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.create_profile_name() FROM public, anon, authenticated;
CREATE TRIGGER collective_profile_name_after_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_profile_name();
INSERT INTO public.profiles(id, display_name)
SELECT id, nullif(left(trim(raw_user_meta_data->>'full_name'), 100), '') FROM auth.users
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.verify_member_pass(_outlet_id uuid, _token uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE member_id uuid;
DECLARE member_name text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'employee') OR NOT EXISTS (
    SELECT 1 FROM public.staff_outlets s JOIN public.outlets o ON o.id = s.outlet_id
    WHERE s.user_id = auth.uid() AND s.outlet_id = _outlet_id AND o.active
  ) THEN
    RAISE EXCEPTION 'Outlet access is not authorized' USING ERRCODE = '42501';
  END IF;
  SELECT p.user_id, pr.display_name INTO member_id, member_name
    FROM public.member_passes p JOIN auth.users u ON u.id = p.user_id
    LEFT JOIN public.profiles pr ON pr.id = p.user_id
    WHERE p.token = _token AND p.expires_at > now() AND u.is_anonymous IS NOT TRUE
    AND (u.email_confirmed_at IS NOT NULL OR u.phone_confirmed_at IS NOT NULL);
  IF member_id IS NULL THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  RETURN jsonb_build_object('status', 'verified', 'memberReference', upper(right(member_id::text, 8)), 'memberName', member_name);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.verify_member_pass(uuid, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.verify_member_pass(uuid, uuid) TO authenticated;