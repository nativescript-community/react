import alias from '@rollup/plugin-alias';
import { fileURLToPath } from 'node:url';
import { mergeConfig, type UserConfig } from 'vite';
import {
  applyDependencyConfigs,
  baseConfig,
  getTypeCheckPlugins,
  registerFrameworkFlavor,
  type BaseConfigOptions,
  type TypeCheckControlOptions,
} from '@nativescript/vite/framework';
import { rendererWrapperPlugin } from './renderer-wrapper.js';

const PACKAGE_NAME = '@nativescript-community/vite-react';

registerFrameworkFlavor({
  flavor: 'react',
  server: {
    flavor: 'react',
    entryBoundary: {
      module: `${PACKAGE_NAME}/runtime`,
      dispose: 'prepareHmrReboot',
      settled: 'whenHmrRebootSettled',
    },
  },
  // The app entry loads `./runtime` and the renderer wrapper records mounts in
  // it. Pre-bundling one of the two would give each its own list of mounts.
  servedPackages: () => [PACKAGE_NAME],
});

const jsxRuntimePath = fileURLToPath(
  new URL('./runtime/jsx-runtime.js', import.meta.url),
);

export interface ReactConfigOptions extends TypeCheckControlOptions {
  /** Options every `@nativescript/vite` flavor config takes, such as `offlineFallback`. */
  baseConfig?: BaseConfigOptions;
}

/**
 * Vite config for React apps rendered through DOMiNATIVE by
 * `@nativescript-community/react`.
 */
export const reactConfig = (
  { mode }: { mode: string },
  options: ReactConfigOptions = {},
): UserConfig => {
  const config = mergeConfig(
    baseConfig({
      ...options.baseConfig,
      mode,
      flavor: 'react',
      dependencyConfigs: 'last',
    }),
    {
      resolve: {
        dedupe: [
          '@tanstack/react-router',
          '@tanstack/router-core',
          '@tanstack/history',
        ],
      },
      plugins: [
        ...getTypeCheckPlugins('typescript', options.typeCheck),
        rendererWrapperPlugin(
          '@nativescript-community/react',
          `${PACKAGE_NAME}/renderer`,
        ),
        {
          ...alias({
            entries: {
              'react/jsx-runtime': jsxRuntimePath,
              'react/jsx-dev-runtime': jsxRuntimePath,
            },
          }),
          enforce: 'pre' as const,
        },
      ],
      optimizeDeps: {
        // CommonJS packages: pre-bundled so the device gets ESM named exports.
        // Every importer resolves an included package to its one pre-bundle,
        // so `react` stays a single instance (two would split the hooks
        // dispatcher).
        include: ['react', 'react-reconciler'],
      },
    },
  );
  return applyDependencyConfigs(config, {
    mode,
    flavor: 'react',
    dependencyConfigs: options.baseConfig?.dependencyConfigs,
  });
};
