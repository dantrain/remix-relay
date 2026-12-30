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

## counter-app

- `counter-app` is not deployed and has no live Supabase project. Upgrade its dependencies with the rest and check lint, typecheck and build, but skip it in the browser checks.

## Local Supabase

- Don't run the `stop` script in `apps/trellix-relay` to clean up. It deletes the local database, and the volumes of another Supabase project called `web`. Use `pnpm exec supabase stop` there instead, which keeps the data.

## Held versions

- `vite` stays on `~8.3`. With 8.4.6, the first page load after a dependency change hangs on the loading fallback in `movie-app` until it is refreshed ("504 Outdated Optimize Dep"). The board page in `trellix-relay` already did this on 8.2. To retest, delete `node_modules/.vite` in the app, start the dev server, and load `/movie/lady_bird` directly.
- `vite-plugin-relay` stays on `~2.1`. 2.2 uses Babel 8, but `vite-plugin-babel` needs Babel 7, and pnpm then installs 8 for both.

## Patches

- The `@apollo/server` patch is keyed to an exact version, so rename the file and its key in `pnpm-workspace.yaml` when updating. Apollo Server 6 supports graphql 17 itself, so that upgrade should remove the patch.

## movie-app

- `worker-configuration.d.ts` was simplified by hand. Don't commit the output of `pnpm typegen` over it.
