# NativeScript React

### **Custom React renderer for [DOMiNATIVE](https://github.com/SudoMaker/DOMiNATIVE) on [NativeScript](https://nativescript.org/)**

Uses a [`react-reconciler`](https://www.npmjs.com/package/react-reconciler) host config that renders React into a **DOMiNATIVE** DOM, so the same web markup (`<div>`, `<section>`, `<a>`, …) renders natively through [masonkit](https://github.com/triniwiz/nativescript-masonkit)/NativeScript views, rather than a separate
native-element renderer.

---

## Installation

```shell
npm install @nativescript-community/react dominative undom-ng react react-reconciler
```

**Note:** `dominative`, `undom-ng`, and `react` are peer dependencies. Install them yourself so they can be upgraded directly from upstream.

Requires **React 19+** and **react-reconciler 0.32+**.

To build with Vite, add [`@nativescript-community/vite-react`](../vite-react).

---

## Usage

```jsx
import { Application } from '@nativescript/core';
import { startReactApp } from '@nativescript-community/react';

function App() {
  return (
    <gridlayout rows="auto,*">
      <label class="text-lg">Hello, React on NativeScript!</label>
    </gridlayout>
  );
}

startReactApp({ Application, root: App });
```

Or mount manually:

```jsx
import { render } from '@nativescript-community/react';
import { document } from 'dominative';

const dispose = render(<App />, document.body);
// later: dispose();
```

---

## TypeScript

Point the JSX transform at this package so NativeScript views are the intrinsic elements, typed from `@nativescript/core`:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@nativescript-community/react"
  }
}
```

`@nativescript-community/react/jsx-runtime` re-exports React's own runtime, so this works with any bundler. To type elements registered by plugins, augment `NativeScriptIntrinsicElements`:

```ts
import type { NativeScriptProps } from '@nativescript-community/react';
import type { MyView } from 'my-plugin';

declare module '@nativescript-community/react/jsx' {
  interface NativeScriptIntrinsicElements {
    myview: NativeScriptProps<typeof MyView>;
  }
}
```

---

## Caveats

### Event handling

NativeScript events are case-sensitive and do not bubble (no delegation). React event props bind directly to the matching native event: `onClick`/`onTap` → `tap`, `onLongPress` → `longPress`, and any other `on<Event>` → the lowercased event name (`onLoaded` → `loaded`).

## License

MIT
