import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import babel from "vite-plugin-babel";
import { cjsInterop } from "vite-plugin-cjs-interop";
import relay from "vite-plugin-relay";

export default defineConfig(({ command }) => ({
  plugins: [
    cjsInterop({
      dependencies: ["react-relay"],
    }),
    tailwindcss(),
    relay,
    reactRouter(),
    babel({
      include: /\.tsx?$/,
      babelConfig: {
        presets: ["@babel/preset-typescript"],
        plugins: [["babel-plugin-react-compiler"]],
      },
    }),
  ],
  resolve: { tsconfigPaths: true },
  // Find the dependencies of every route when the dev server starts. If they're
  // found during the first page load instead, it can hang until refreshed.
  optimizeDeps: {
    entries: ["app/root.tsx", "app/{routes,layouts}/*.tsx"],
  },
  ssr: command === "build" ? { noExternal: /relay/ } : {},
}));
