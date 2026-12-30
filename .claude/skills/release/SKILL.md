---
name: release
description: Releases @remix-relay/react and @remix-relay/server to npm. Works out what has changed since the last release, writes the changeset, merges the version PR and checks what was published. Use when asked to release, publish or cut a new version of the packages.
---

# Release the packages

Publishing happens in CI. When a push to `main` includes changesets, `.github/workflows/release.yml` opens or updates a PR called "chore: version packages" from `changeset-release/main`. Merging that PR publishes to npm, then creates the git tags and GitHub releases.

Never run `pnpm release`, `changeset publish` or `npm publish` locally. CI publishes with npm trusted publishing and provenance, which a local publish would skip.

## 1. See what is unreleased

```sh
git fetch origin --tags
gh pr list --head changeset-release/main --state open
git ls-tree --name-only origin/main .changeset/
last="@remix-relay/react@$(npm view @remix-relay/react version)"
git log --oneline "$last..origin/main" -- packages/react packages/server
git diff "$last..origin/main" -- packages/react packages/server
```

- Only changes that reach users need a release: `src`, build config that alters `dist`, and `package.json` fields other than `devDependencies`. If there are none, say so and stop, unless I still want a release.
- Compare the changes with the changesets already on `main`. If they are all covered, go to step 3.

## 2. Write the missing changesets

Work on a branch from `origin/main`. Write the file by hand, because `pnpm changeset` is interactive. Name it after the change, e.g. `.changeset/react-router-8.md`:

```md
---
"@remix-relay/react": minor
---

Add `someOption` to `loaderQuery`.
```

- List only the packages the change affects. The two are `fixed` together in the changesets config, so both are published at the same version, set by the highest bump. The unlisted one gets a changelog heading with nothing under it.
- **major**: anything that can break an app on upgrade, including removed or renamed exports, dropping a supported peer or Node version, and dropping a module format. **minor**: new features and wider peer ranges. **patch**: fixes.
- Write for people using the packages. For a major, add `### Breaking changes` and `### Migration` sections with diffs, as in the 5.0.0 entry of `packages/react/CHANGELOG.md`.
- Check that `README.md` and `docs/` match the new behaviour, and update them in the same PR.

Check the version with `pnpm changeset status --verbose`. Then run `pnpm lint`, `pnpm typecheck` and `pnpm build`, as nothing runs them on PRs. If `src` or peer dependencies changed, also check `movie-app` and `trellix-relay` in the browser, unless that was done when the change was made.

Commit, push and open a PR.

## 3. Ask before merging

Show me the new version, the changelog text and the PRs to be merged, then ask for approval. A published version can't be replaced, and merging to `main` can also deploy `movie-app` and `trellix-relay` to production. Mention any unapplied migrations that need to go first (see `CLAUDE.md`).

One approval covers both the changeset PR and the version PR. Ask again if the version PR turns out different from what I approved.

## 4. Merge

Merge the changeset PR, if there is one, with `gh pr merge <number> --squash`. Wait for its Release run:

```sh
sha=$(gh pr view <number> --json mergeCommit --jq .mergeCommit.oid)
gh run list --workflow=release.yml --commit "$sha"
gh run watch <run-id> --exit-status
```

The run can take a few seconds to appear. Then read the version PR:

```sh
gh pr list --head changeset-release/main --state open
gh pr diff <number>
```

It should only delete changesets and update the version and `CHANGELOG.md` of the two packages. To change something, fix the changeset on `main` and let the workflow update the PR. Don't edit its branch, because the workflow overwrites it.

Squash merge it and wait for its Release run in the same way.

## 5. Check the release

A green run isn't proof, because it also passes when there was nothing to publish.

```sh
npm view @remix-relay/react@<version> version dist.attestations.url
npm view @remix-relay/server@<version> version dist.attestations.url
gh release list --limit 2
gh run list --commit <version-pr-merge-sha>
```

Both packages should be on npm with an attestation, both should have a GitHub release, and the `trellix-relay` deploy should pass. npm can take a minute to show a new version.

If publishing failed partway, fix the cause and run `gh run rerun <run-id> --failed`. Versions already on npm are skipped. If npm rejected the authentication, the trusted publisher settings for each package on npmjs.com need checking, which I have to do.

Finish with the version and links to the npm pages and GitHub releases.
