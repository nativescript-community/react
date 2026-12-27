import fs from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@nativescript/vite/framework', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@nativescript/vite/framework')>()),
  // baseConfig resolves @nativescript/core from disk; only the flavor's own layer is under test
  baseConfig: vi.fn(() => ({})),
  applyDependencyConfigs: (config: unknown) => config,
}));

import { baseConfig, getFrameworkFlavor } from '@nativescript/vite/framework';
import { reactConfig } from './index.js';

describe('reactConfig', () => {
  it('passes its baseConfig option on to baseConfig, applying the dependency configs itself', () => {
    reactConfig(
      { mode: 'development' },
      {
        baseConfig: {
          offlineFallback: 'build',
          dependencyConfigs: { exclude: ['some-plugin'] },
        },
      },
    );
    expect(baseConfig).toHaveBeenCalledWith({
      mode: 'development',
      flavor: 'react',
      offlineFallback: 'build',
      dependencyConfigs: 'last',
    });
  });

  it('serves this package, so its runtime modules share one state', () => {
    expect(
      getFrameworkFlavor('react')?.servedPackages?.({
        projectRoot: '/nonexistent',
        platform: 'ios',
        dependencies: [],
      }),
    ).toEqual(['@nativescript-community/vite-react']);
  });

  it('names device modules the package exports', () => {
    const { exports: exportsMap } = JSON.parse(
      fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
    );
    const module = getFrameworkFlavor('react')?.server?.entryBoundary?.module;
    expect(module).toBe('@nativescript-community/vite-react/runtime');
    for (const subpath of ['./runtime', './renderer']) {
      const source = exportsMap[subpath].default
        .replace('./dist/', './src/')
        .replace(/\.js$/, '.ts');
      expect(fs.existsSync(new URL(`../${source}`, import.meta.url))).toBe(
        true,
      );
    }
  });

  it('pre-bundles the CommonJS React packages and nothing else', () => {
    const config = reactConfig({ mode: 'development' });
    expect(config.optimizeDeps?.include).toEqual(['react', 'react-reconciler']);
    expect(config.optimizeDeps?.exclude).toBeUndefined();
  });
});
