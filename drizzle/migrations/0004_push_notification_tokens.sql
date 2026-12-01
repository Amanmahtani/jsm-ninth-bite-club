CREATE TABLE public.push_tokens (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token text PRIMARY KEY,
  platform text NOT NULL CHECK (platform IN ('ios', 'android')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.push_tokens TO authenticated;
GRANT ALL ON public.push_tokens TO service_role;
ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY push_tokens_read ON public.push_tokens FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY push_tokens_insert ON public.push_tokens FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY push_tokens_update ON public.push_tokens FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY push_tokens_delete ON public.push_tokens FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX push_tokens_user_id_idx ON public.push_tokens(user_id);
