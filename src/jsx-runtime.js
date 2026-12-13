// NativeScript-safe automatic-JSX runtime shim for React.
//
// Reimplements jsx/jsxs/jsxDEV/Fragment on top of React.createElement so the
// real CJS runtimes never reach the device and any element-factory wrapping
// applied to `react` also covers automatic JSX.
import { createElement, Fragment as ReactFragment } from 'react';

export const Fragment = ReactFragment;

// The automatic runtime passes `key` separately from `config` (which carries
// the remaining props, including `children`). Bridge to React.createElement,
// which expects `key` inside props and `children` as trailing positional args
// so static multi-child JSX does not trigger spurious list-key warnings.
function jsxImpl(type, config, maybeKey) {
  const props = {};
  let children;
  let hasChildren = false;

  if (config) {
    for (const k in config) {
      if (k === 'children') {
        children = config.children;
        hasChildren = true;
      } else {
        props[k] = config[k];
      }
    }
  }

  if (maybeKey !== undefined) {
    props.key = maybeKey;
  }

  if (!hasChildren) {
    return createElement(type, props);
  }
  if (Array.isArray(children)) {
    return createElement(type, props, ...children);
  }
  return createElement(type, props, children);
}

export function jsx(type, config, maybeKey) {
  return jsxImpl(type, config, maybeKey);
}

export function jsxs(type, config, maybeKey) {
  return jsxImpl(type, config, maybeKey);
}

export function jsxDEV(type, config, maybeKey) {
  return jsxImpl(type, config, maybeKey);
}
