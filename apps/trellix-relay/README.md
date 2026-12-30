# Trellix Relay

https://trellix-relay.fly.dev/

### Deployment

Merging to `main` deploys to production on Fly through GitHub Actions, when the app, `packages/` or the root dependencies change. It doesn't run Supabase migrations, so apply those first.

To deploy by hand, run `pnpm run deploy`. Add `--build-only` to build the image without releasing it.
