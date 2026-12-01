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

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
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
- Platform-wide account listing goes through the super_admin-gated list_platform_users() database function; outlet scanning still requires the employee role plus an outlet assignment, so super_admin alone never grants scanning.
- Device push tokens live in owner-only public.push_tokens; send notifications from trusted server code only.
