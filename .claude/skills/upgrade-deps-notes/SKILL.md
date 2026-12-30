---
name: upgrade-deps-notes
description: Notes specific to remix-relay for the upgrade-deps skill. Load together with upgrade-deps when upgrading dependencies here, not on its own.
user-invocable: false
---

# remix-relay upgrade notes

The general process is in the `upgrade-deps` skill. These are the extra steps for this repo.

## trellix-relay image

- `trellix-relay` installs its production dependencies again in its Docker image, from a lockfile, patches and pnpm settings that `scripts/deploy.mjs` generates from the root ones. Nothing in lint/typecheck/build covers that. Check it with `pnpm run deploy --build-only` in `apps/trellix-relay`, which builds the image on Fly without releasing it.
- Keep `NODE_VERSION` in its `Dockerfile` within the root `engines` range.

## trellix-relay live updates

Check that edits in one browser tab reach another through the GraphQL subscription. Lint, typecheck and build don't cover it.

- Run the normal dev servers, and use a throwaway user in the local Supabase rather than GitHub sign-in. Create it with supabase-js `auth.admin.createUser` (`email_confirm: true`) and the local secret key. Sign in with `signInWithPassword` on a `createServerClient` from `@supabase/ssr`, and set the cookies it returns on `localhost`. Use the app's `SUPABASE_URL`, because the cookie name comes from it.
- Don't use a separate scratch database. Realtime only watches the main one, so no events arrive.
- Open the same board in two tabs. In one, add a column and a card, move the card to another column, rename a column, and delete a card and a column. Each should appear in the other without a reload. Then make an edit the other way.
- In the receiving tab, check that no `/graphql` request was sent, so the change can only have come from the subscription.
- Afterwards, delete only the throwaway user and its rows. The local database may hold other data.

## counter-app

- `counter-app` is not deployed and has no live Supabase project. Upgrade its dependencies with the rest and check lint, typecheck and build, but skip it in the browser checks.

## Local Supabase

- To clean up after the dev servers, run `pnpm run stop` in `apps/trellix-relay`. It stops the local Supabase and keeps its data.

## Held versions

- `vite-plugin-relay` stays on `~2.1`. 2.2 uses Babel 8, but `vite-plugin-babel` needs Babel 7, and pnpm then installs 8 for both.

## movie-app

- `worker-configuration.d.ts` was simplified by hand. Don't commit the output of `pnpm typegen` over it.
