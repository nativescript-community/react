import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test, { before } from 'node:test';
import { createElement, startTransition, useState, ViewTransition } from 'react';

export function globalRegister() {}
export function aliasTagName() {}
export const document = {
  createElement: () => ({
    firstChild: null,
    appendChild(child) { this.firstChild = child; },
    removeChild(child) {
      assert.equal(this.firstChild, child);
      this.firstChild = null;
    },
    setAttribute(name, value) { this[name] = value; },
  }),
  createTextNode: (nodeValue) => ({ nodeValue }),
};

let render;
before(async () => {
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      return specifier === 'dominative'
        ? { shortCircuit: true, url: import.meta.url }
        : next(specifier, context);
    },
  });
  ({ render } = await import('../src/index.js'));
  hooks.deregister();
});

for (const wrapped of [false, true]) {
  test(`state updates ${wrapped ? 'with' : 'without'} ViewTransition`, async (t) => {
    let setCount;
    function Counter() {
      const [count, update] = useState(0);
      setCount = update;
      const label = createElement('label', { id: `count-${count}` }, count);
      return wrapped ? createElement(ViewTransition, null, label) : label;
    }

    const root = document.createElement();
    const dispose = render(Counter, root);
    function check(count) {
      assert.equal(root.firstChild.id, `count-${count}`);
      assert.equal(root.firstChild.firstChild.nodeValue, String(count));
    }
    check(0);
    setCount(1);
    await t.waitFor(() => check(1));
    startTransition(() => setCount(2));
    await t.waitFor(() => check(2));
    dispose();
    assert.equal(root.firstChild, null);
  });
}
