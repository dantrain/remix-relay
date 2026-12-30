# Movie App

https://dans-movie-app.dantrain.workers.dev/

Example content app using Cloudflare Workers.

### Getting started

- Set up local DB schema: `pnpm migrate:local`
- Seed local DB: `pnpm seed:local`
- Run dev server: `pnpm dev`

### Deployment

Merging to `main` deploys to production through Cloudflare Workers Builds, when the app, `packages/` or the root dependencies change. It doesn't run D1 migrations, so apply those first with `pnpm migrate:prod`.

The build is configured in the Cloudflare dashboard, under the Worker's Settings > Builds:

- Root directory: `apps/movie-app`
- Build command: `pnpm -w exec turbo build --filter=movie-app`
- Deploy command: `pnpm exec wrangler deploy`
- Build watch paths: `apps/movie-app/*`, `packages/*`, `patches/*`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `turbo.json`
