// React renderer for NativeScript (via dominative).
//
// `import './dom.js'` first so dominative's globals + tag aliasing are installed
// before any node is created.
import './dom.js';

import { createElement } from 'react';
import { document } from 'dominative';
import ReconcilerFactory from 'react-reconciler';
import { hostConfig, ConcurrentRoot } from './host-config.js';

// react-reconciler ships CJS; under ESM interop the factory may arrive as the
// default export or as the namespace itself. Resolve defensively.
const Reconciler = ReconcilerFactory.default ?? ReconcilerFactory;

const reconciler = Reconciler(hostConfig);

let devToolsInjected = false;
const injectDevTools = () => {
  if (devToolsInjected) return;
  devToolsInjected = true;
  try {
    reconciler.injectIntoDevTools({
      bundleType: process.env.NODE_ENV !== 'production' ? 1 : 0,
      version: '19',
      rendererPackageName: '@nativescript-community/react',
    });
  } catch (e) {
    // DevTools hook absent on device — non-fatal.
  }
};

const onUncaughtError = (error) => {
  console.error('[ns-react] uncaught render error:', error && (error.stack || error.message || error));
};
const onCaughtError = (error) => {
  console.error('[ns-react] caught render error:', error && (error.stack || error.message || error));
};
const onRecoverableError = (error) => {
  if (process.env.NODE_ENV !== 'production') {
    console.warn('[ns-react] recoverable render error:', error && (error.message || error));
  }
};

/**
 * Mount a React element (or component) into a dominative host node.
 *
 * @param {any} element  A React element (`<App/>`) or a component function.
 * @param {any} container A dominative host node (e.g. `document.body`, a Page).
 * @returns {() => void} A disposer that unmounts the tree from `container`.
 */
export function render(element, container) {
  injectDevTools();

  const root = reconciler.createContainer(
    container,
    ConcurrentRoot,
    null, // hydrationCallbacks
    false, // isStrictMode
    null, // concurrentUpdatesByDefaultOverride
    '', // identifierPrefix
    onUncaughtError,
    onCaughtError,
    onRecoverableError,
    null, // transitionCallbacks
  );

  const el = typeof element === 'function' ? createElement(element) : element;
  // Commit the initial mount SYNCHRONOUSLY. A ConcurrentRoot's async
  // `updateContainer` schedules work via the scheduler, but NativeScript builds a
  // Page's chrome (its <actionbar>) and content at navigation time — and the
  // router does `frame.navigate({ create: () => renderPage(...) })`, displaying
  // the page the moment renderPage returns. If the React commit is still pending
  // then, the Page is shown before its actionBar/content slots are populated and
  // the bar (and occasionally content) never appears — a race. `updateContainerSync`
  // + `flushSyncWork` (react-reconciler 0.32's synchronous-render pair) commit the
  // whole tree into the Page before render() returns, so it's fully built before
  // the Frame displays it. (Subsequent setState updates still schedule normally.)
  reconciler.updateContainerSync(el, root, null, null);
  reconciler.flushSyncWork();

  return () => {
    reconciler.updateContainerSync(null, root, null, null);
    reconciler.flushSyncWork();
  };
}

/**
 * Boot a NativeScript React app.
 *
 * @param {object} options
 * @param {{ run(entry: { create: () => any }): void }} options.Application  `@nativescript/core` Application.
 * @param {any} [options.document]  dominative document (defaults to the shared singleton).
 * @param {any} options.root        Root React component (or element).
 */
export function startReactApp(options) {
  const { Application, document: doc = document, root } = options;

  let dispose;
  const mount = (component) => {
    if (dispose) {
      try {
        dispose();
      } catch (err) {
        console.log('[ns-react] dispose error', err);
      }
      dispose = undefined;
      try {
        const body = doc.body;
        while (body && body.firstChild) body.removeChild(body.firstChild);
      } catch (err) {
        console.log('[ns-react] body clear error', err);
      }
    }
    dispose = render(component, doc.body);
  };

  Application.run({
    create: () => {
      mount(root);
      return doc;
    },
  });
}

export { reconciler };
