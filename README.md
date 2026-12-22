# NativeScript React

### **Custom React renderer for [DOMiNATIVE](https://github.com/SudoMaker/DOMiNATIVE) on [NativeScript](https://nativescript.org/)**

Uses a [`react-reconciler`](https://www.npmjs.com/package/react-reconciler) host config that renders React into a **DOMiNATIVE** DOM, so the same web markup (`<div>`, `<section>`, `<a>`, …) renders natively through [masonkit](https://github.com/triniwiz/nativescript-masonkit)/NativeScript views, rather than a separate
native-element renderer.

---

## Installation

```shell
npm install @nativescript-community/react dominative undom-ng react@^19.3.0
```

The renderer requires `react@^19.3.0` and installs `react-reconciler@^0.34.0` automatically. Your app supplies `@nativescript/core`, `dominative`, `undom-ng`, and `react`.

If `@nativescript/vite` declares `react-reconciler@^0.32.0` as an optional peer, npm can report `ERESOLVE`. In that case, add `react-reconciler@^0.32.0` to the install command for Vite. The renderer still uses its own 0.34.x dependency.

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

### Transitions

`startTransition` schedules state updates. `<ViewTransition>` renders its children without native animations.

### Event handling

NativeScript events are case-sensitive and do not bubble (no delegation). React event props bind directly to the matching native event: `onClick`/`onTap` → `tap`, `onLongPress` → `longPress`, and any other `on<Event>` → the lowercased event name (`onLoaded` → `loaded`).

## Tests

Run `npm install` and `npm test` with Node.js 24 or later. The tests use the real reconciler and a stand-in for DOMiNATIVE.

## License

MIT
