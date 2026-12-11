import { defineConfig } from 'vite';
import path from 'path';
import { readFileSync } from 'fs';

const scssDir = path.resolve(import.meta.dirname, 'dev/scss'); // Path to your SCSS directory
const srcDir = path.resolve(import.meta.dirname, 'dev/js/src-lib');
const pkg = JSON.parse(readFileSync(path.resolve(import.meta.dirname, 'package.json'), 'utf8'));

// Entry module per language, equivalent to the former requirejs bundles
// (almond + app/<lang> + default).
const entryId = 'virtual:kalamar-entry';
const bundleEntry = (lang) => ({
  name: 'kalamar-entry',
  // Vite prefixes the entry of the lib mode with the root path
  resolveId (id) {
    if (id.endsWith(entryId))
      return '\0' + entryId;
  },
  load (id) {
    if (id === '\0' + entryId)
      return `import '${srcDir}/app/${lang}.js';\nimport '${srcDir}/default.js';`;
  }
});

// The vendored UMD libraries register their global only if
// "exports" is undefined, which isn't the case when bundled.
const umdPatterns = {
  'highlight/highlight.pack.js': '"undefined"!=typeof exports',
  'lib/intro.js': '"object"==typeof exports&&"undefined"!=typeof module',
  'lib/dagre.js': '"object"==typeof exports&&"undefined"!=typeof module'
};

const globalUMD = {
  name: 'umd-global',
  transform (code, id) {
    for (const file in umdPatterns) {
      if (id.endsWith(file))

        // The replacement keeps the lines, so the sourcemap stays valid
        return { code: code.replace(umdPatterns[file], 'false'), map: null };
    }
  }
};

// Build the JavaScript bundles with
//   vite build --mode en|de|plugin
// (see "npm run build")
const bundles = {
  en: {
    entry: entryId,
    name: 'Kalamar',
    out: `kalamar-${pkg.version}-en`,
    plugins: [bundleEntry('en'), globalUMD]
  },
  de: {
    entry: entryId,
    name: 'Kalamar',
    out: `kalamar-${pkg.version}-de`,
    plugins: [bundleEntry('de'), globalUMD]
  },
  plugin: {
    entry: path.resolve(srcDir, 'plugin/client.js'),
    name: 'KorAPPlugin',
    out: `korap-plugin-${pkg.pluginVersion}`,
    plugins: []
  }
};

export default defineConfig(({ command, mode }) => {
  const bundle = command === 'build' ? bundles[mode] : undefined;

  return {
    plugins: bundle ? bundle.plugins : [],
    publicDir: bundle ? false : undefined,
    css: {
      preprocessorOptions: {
        scss: {
          loadPaths: [scssDir]
        }
      }
    },
    server: {
      port: 3000
    },
    build: bundle ? {
      outDir: 'public/js',
      emptyOutDir: false,
      sourcemap: true,
      lib: {
        entry: bundle.entry,
        name: bundle.name,
        formats: ['iife'],
        fileName: () => bundle.out + '.js'
      }
    } : {}
  };
});
