---
name: upgrade-deps-notes
description: Notes specific to remix-relay for the upgrade-deps skill. Load together with upgrade-deps when upgrading dependencies here, not on its own.
user-invocable: false
---

# remix-relay upgrade notes

The general process is in the `upgrade-deps` skill. These are the extra steps for this repo.

## Dockerfile lockfile

- `trellix-relay` has its own committed `pnpm-lock.yaml` and `patches/` for its Dockerfile build, which nothing in lint/typecheck/build covers -- it only fails at `fly deploy`. Once the root dependencies are settled, sync any changed or deleted patches from `patches/`, match the `patchedDependencies` block in its `Dockerfile` to the root `pnpm-workspace.yaml`, then run `pnpm run make-dedicated-lockfile` in `apps/trellix-relay` (it exits non-zero on the private workspace packages, which is expected, and still writes the lockfile).
- Don't verify that with a local `docker build` -- heredocs need BuildKit, buildx isn't installed, and the legacy builder writes an empty `pnpm-workspace.yaml` that hides the errors you're looking for. Instead copy the app's `package.json` (minus `workspace:` lines), `pnpm-lock.yaml` and `patches/` to a temp dir with the Dockerfile's `pnpm-workspace.yaml`, run `pnpm install --prod --frozen-lockfile`, and grep the installed package to confirm each patch applied.

## counter-app

- `counter-app` is not deployed and has no live Supabase project. Upgrade its dependencies with the rest and check lint, typecheck and build, but skip it in the browser checks.
