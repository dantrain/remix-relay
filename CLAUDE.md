# remix-relay

A library connecting React Router to the Relay GraphQL client, with SSR streaming through `@defer`. `packages/react` and `packages/server` are published to npm. The apps are examples.

- Run the dev servers with `pnpm exec turbo dev --ui=stream` from the root, without filtering to one app. This also regenerates the GraphQL schemas and Relay types as you edit.
- Without the dev servers, after a schema or query change run `pnpm write-graphql-schema`, then `pnpm exec relay-compiler`, in the app's directory. Commit the `__generated__` output.
- There are no tests. Verify with `pnpm lint`, `pnpm typecheck` and `pnpm build`, then in the example apps.
- `counter-app` is not deployed and its Supabase project is retired. Don't add deployment config back or treat it being offline as a bug. Keep it passing lint, typecheck and build, but check behaviour in `movie-app` and `trellix-relay` instead.
- Merging to `main` deploys `movie-app` to production through Cloudflare Workers Builds, which is configured in the Cloudflare dashboard (settings are in its README). It doesn't run D1 migrations. Apply them by hand with `pnpm migrate:prod` in `apps/movie-app`, before merging code that needs them.
- Merging to `main` deploys `trellix-relay` to production on Fly through `.github/workflows/deploy-trellix-relay.yml`. It doesn't run Supabase migrations. Apply them by hand before merging code that needs them.
- Name the prop that carries a Relay fragment reference `dataRef`.
- Changes to the published packages need a changeset (`pnpm changeset`). Merging to `main` runs the release workflow.

## Dev server ports

- movie-app: 4000
- counter-app: 3000. When running alongside other projects, set `PORT=3100` in `apps/counter-app/.env` (in a worktree, change only the worktree's copy).
- trellix-relay: 8000 and 8001. It starts a local Supabase on ports 54320-54329, which Polloi also uses, so only one of them can run at a time.
