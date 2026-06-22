// Install dominative's DOM globally and normalize tag-name lookups.
//
//   • globalRegister(globalThis) — exposes `document`, `window`, and the NS
//     element constructors as globals so app code can touch `document.body`, etc.
//   • aliasTagName(lowercase) — dominative registers elements case-insensitively,
//     so `document.createElement('Page')` / `'Frame'` resolve to the registered
//     native views regardless of casing.
//
// Importing this module for its side effects MUST happen before the first
// `document.createElement(...)` (the renderer entry does so at the top).
import { globalRegister, aliasTagName } from 'dominative';

globalRegister(globalThis);

aliasTagName((tag) => tag.toLowerCase());
