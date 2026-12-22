import type { ReactNode, ComponentType } from 'react';

export type AnyNode = any;

/** `@nativescript/core` Application — the minimal surface `startReactApp` needs. */
export interface NativeScriptApplication {
  run(entry: { create: () => any }): void;
}

export interface StartReactAppOptions {
  /** `@nativescript/core` `Application`. */
  Application: NativeScriptApplication;
  /** dominative `document` (defaults to the shared singleton). */
  document?: AnyNode;
  /** Root React component or element. */
  root: ComponentType<any> | ReactNode;
}

/**
 * Mount a React element (or component) into a dominative host node.
 * Returns a disposer that unmounts the tree.
 */
export function render(element: ReactNode | ComponentType<any>, container: AnyNode): () => void;

/** Boot a NativeScript React app (Application.run + initial mount). */
export function startReactApp(options: StartReactAppOptions): void;

/** The underlying react-reconciler instance (advanced use). */
export const reconciler: any;

export type { NativeScriptEventData, NativeScriptIntrinsicElements, NativeScriptProps, NativeScriptStyle } from './jsx';
