/* eslint-disable turbo/no-undeclared-env-vars */
// Builds the app and deploys it to Fly. Arguments are passed on to `flyctl deploy`.
import os from "node:os";
import { $, fs, path, YAML } from "zx";

process.env.FORCE_COLOR = "1";
$.stdio = "inherit";

const appDir = path.join(import.meta.dirname, "..");
const rootDir = path.join(appDir, "../..");
const appId = path.relative(rootDir, appDir);

const readRootYaml = async (name) =>
  YAML.parse(await fs.readFile(path.join(rootDir, name), "utf8"));

await $({ cwd: rootDir })`pnpm exec turbo build --filter=trellix-relay`;

// The image is built from a standalone copy of the app, outside the workspace.
// The workspace packages are already bundled into the build, so they're removed
// from package.json and the lockfile.
const contextDir = await fs.mkdtemp(path.join(os.tmpdir(), "trellix-relay-"));

try {
  for (const name of ["build", "Dockerfile", "fly.toml"]) {
    await fs.copy(path.join(appDir, name), path.join(contextDir, name));
  }

  const patchesDir = path.join(rootDir, "patches");

  // The folder only exists while a dependency is patched.
  if (await fs.pathExists(patchesDir)) {
    await fs.copy(patchesDir, path.join(contextDir, "patches"));
  }

  const manifest = await fs.readJson(path.join(appDir, "package.json"));
  const lockfile = await readRootYaml("pnpm-lock.yaml");
  const importer = lockfile.importers[appId];

  for (const field of ["dependencies", "devDependencies"]) {
    for (const [name, specifier] of Object.entries(manifest[field])) {
      if (specifier.startsWith("workspace:")) {
        delete manifest[field][name];
        delete importer[field][name];
      }
    }
  }

  lockfile.importers = { ".": importer };

  const { packages: _, ...settings } = await readRootYaml(
    "pnpm-workspace.yaml",
  );

  await fs.writeJson(path.join(contextDir, "package.json"), manifest, {
    spaces: 2,
  });

  await fs.writeFile(
    path.join(contextDir, "pnpm-lock.yaml"),
    YAML.stringify(lockfile),
  );

  await fs.writeFile(
    path.join(contextDir, "pnpm-workspace.yaml"),
    YAML.stringify(settings),
  );

  await $`flyctl deploy ${contextDir} --remote-only ${process.argv.slice(2)}`;
} finally {
  await fs.remove(contextDir);
}
