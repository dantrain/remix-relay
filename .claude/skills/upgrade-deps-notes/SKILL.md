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
