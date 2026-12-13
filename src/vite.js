import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeConfig } from 'vite';
import {
  baseConfig,
  getTypeCheckPlugins,
  isBuiltInFlavor,
  registerFrameworkFlavor,
} from '@nativescript/vite/framework';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jsxRuntimeShimPath = path.resolve(__dirname, 'jsx-runtime.js');

// Register the React flavor when @nativescript/vite no longer treats it as built-in.
if (!isBuiltInFlavor('react')) {
  registerFrameworkFlavor({
    flavor: 'react',
    server: {
      flavor: 'react',
      entryBoundary: {
        module: '@nativescript/vite/hmr/frameworks/dominative/client/reboot.js',
        dispose: 'prepareHmrReboot',
        settled: 'whenHmrRebootSettled',
      },
    },
  });
}

// Resolve device imports of `@nativescript-community/react` in dev to the HMR
// wrapper so mounts are tracked for soft reboots.
function rendererWrapperPlugin(rendererPackage, wrapperSpecifier) {
  let root = process.cwd();
  return {
    name: `nativescript-renderer-wrapper:${rendererPackage}`,
    apply: 'serve',
    enforce: 'pre',
    configResolved(config) {
      root = config.root;
    },
    async resolveId(id, importer, options) {
      if (id !== rendererPackage || options.scan || this.environment?.name !== 'client') {
        return null;
      }
      const wrapper = await this.resolve(wrapperSpecifier, path.join(root, 'index.html'), {
        ...options,
        skipSelf: true,
      });
      if (!wrapper || wrapper.external) {
        return null;
      }
      const wrapperId = wrapper.id.split('?', 1)[0];
      if (importer?.split('?', 1)[0] === wrapperId) {
        return null;
      }
      return wrapperId;
    },
  };
}

export function reactConfig({ mode }, options = {}) {
  return mergeConfig(baseConfig({ mode, flavor: 'react' }), {
    // Use resolve.alias (not a resolveId plugin) so Vite's dependency optimizer
    // resolves react/jsx-runtime and react/jsx-dev-runtime to the shim as well.
    resolve: {
      alias: [{ find: /^react\/jsx(-dev)?-runtime$/, replacement: jsxRuntimeShimPath }],
    },
    plugins: [
      ...getTypeCheckPlugins('typescript', options.typeCheck),
      rendererWrapperPlugin(
        '@nativescript-community/react',
        '@nativescript/vite/hmr/frameworks/react/client/renderer.js',
      ),
    ],
    optimizeDeps: {
      // Pre-bundle CommonJS React packages so dev serves ESM named exports and
      // keeps `react` a single instance (avoiding a split hooks dispatcher).
      include: ['react', 'react-reconciler', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
    },
  });
}
