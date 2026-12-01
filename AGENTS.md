<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

As of December 2026, Lovable is scoped to the frontend only, because of
security concerns with Lovable's generated backend. Backend ownership
(database, migrations, server functions, roles/auth logic) has moved to
this repo and is edited here directly, not through Lovable. The pieces
below are still Lovable's:

- **UI and client-side code.** Components, routes' presentation, styling —
  the frontend Lovable's editor generates and syncs.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **Secrets.** Lovable manages secrets for whatever it still touches
  (its AI gateway, its connectors). Do not put secret values in the repo.

Backend work happens directly in this repo instead of being routed to
Lovable:

- **Database.** `supabase/migrations/` and `drizzle/migrations/` are edited
  here. Write the SQL migration, commit it, and tell the user to run it
  against their Supabase project (SQL editor or `psql`) — this repo cannot
  apply it to the live database itself.
- **Server functions and auth/role logic.** `src/lib/*.functions.ts`,
  `src/integrations/supabase/`, and related middleware are edited here too.
- **AI gateway / connectors.** Only relevant if a feature still needs
  Lovable's native connectors; keep `LOVABLE_API_KEY` out of browser code
  if so.
<!-- LOVABLE:END -->

## App architecture
- Use a public discovery shell with distinct home, restaurants, rewards, and profile routes; members can browse before signing in.
- Store saved brands in Cloud with owner-only access; dining bill records are read-only to guests so rewards cannot be self-awarded.
- Keep reward calculations in a pure module with rule tests, and mark unconfirmed policies as provisional rather than operational.
- Use generated food imagery as illustrative photography, not claimed photographs of actual venues.

- Store restaurant logo assets on the shared restaurant catalog and render them through BrandLogo so discovery and reward journeys stay consistent.
- Keep employee roles separate from owner-only name profiles, with trusted outlet assignments; registration must never grant scanning access.
- Verify short-lived member passes through authenticated server functions and a narrowly authorized database function, never through public guest lookups or client-only permissions.
- Use a protected staff route, the existing single session subscriber and ordered query-cache teardown on sign-out to prevent stale employee access.
- Keep the dedicated /admin sign-in entry unlisted in guest UI; its Admin label does not confer additional permissions beyond existing server-verified outlet assignments.
