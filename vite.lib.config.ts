import { readdirSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Every bundled theme also ships alone, as dist/themes/<name>.css, for an app
// that wears one theme over core.css.
const themes = Object.fromEntries(
  readdirSync('src/themes')
    .filter((file) => file.endsWith('.css'))
    .map((file) => [`themes/${file.slice(0, -'.css'.length)}`, `src/themes/${file}`]),
);

// The library build: one ES module per source file, stylesheets per entry,
// dependencies external.
//
// One module per file, not one per entry, lets an app's bundler put each
// component in the chunk that uses it. A bundler never splits a module between
// chunks, so a single index.js lands whole in the app's startup chunk, with
// every component any page uses and the Base UI parts behind them.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: false,
    lib: {
      entry: {
        index: 'src/index.ts',
        motion: 'src/motion/index.ts',
        scenery: 'src/scenery/index.ts',
        styles: 'src/styles.css',
        core: 'src/core.css',
        ...themes,
      },
      formats: ['es'],
    },
    cssCodeSplit: true,
    rolldownOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^@base-ui\//, /^zustand($|\/)/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        // A shader imported `?raw` would otherwise be written as
        // `aurora.glsl?raw.js`, which an app's bundler reads as a query.
        entryFileNames: ({ name }) => `${name.replace(/\?.*$/, '')}.js`,
      },
    },
  },
});
