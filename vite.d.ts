import type { UserConfig } from 'vite';
import type { TypeCheckControlOptions } from '@nativescript/vite/framework';

export interface ReactConfigOptions extends TypeCheckControlOptions {}

export declare function reactConfig(
  env: { mode: string },
  options?: ReactConfigOptions,
): UserConfig;
