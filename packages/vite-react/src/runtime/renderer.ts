import {
  render as renderTree,
  type StartReactAppOptions,
} from '@nativescript-community/react';
import { trackHmrMount } from './reboot.js';

// Under HMR, app imports of `@nativescript-community/react` resolve here.
export * from '@nativescript-community/react';

export function render(
  ...args: Parameters<typeof renderTree>
): ReturnType<typeof renderTree> {
  return trackHmrMount(renderTree(...args));
}

// The package's own startReactApp mounts through its module-local render,
// which can't be tracked from here. DOMiNATIVE registers `document` globally.
export function startReactApp(options: StartReactAppOptions): void {
  const { Application, root } = options;
  const doc = options.document ?? (globalThis as any).document;
  let dispose: (() => void) | undefined;
  Application.run({
    create: () => {
      try {
        dispose?.();
      } catch (error) {
        console.log('[ns-react] dispose error', error);
      }
      dispose = render(root, doc.body);
      return doc;
    },
  });
}
