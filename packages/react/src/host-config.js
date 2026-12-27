// react-reconciler@0.32 (React 19) host config targeting a dominative DOM.
//
// Mutation mode (supportsMutation:true) — same mode React DOM uses. dominative
// nodes map 1:1 onto NativeScript views (via the masonkit element registrations
// the app installs through `src/native/utils/dom.ts`), so React renders the web
// markup as-is on device.
import { createContext } from 'react';
import { document } from 'dominative';
import { applyInitialProps, updateProps } from './props.js';

// Root tag + event-priority constants, inlined from `react-reconciler/constants`
// for react-reconciler@0.32. These are stable, internal numeric values the
// reconciler compares against directly, so inlining them (rather than importing
// the `react-reconciler/constants` subpath, which has no package `exports` entry
// and so fails strict-ESM / non-bundler resolution) is both correct and robust.
//   ConcurrentRoot = 1, DefaultEventPriority = 32, NoEventPriority = 0
export const ConcurrentRoot = 1;
const DefaultEventPriority = 32;
const NoEventPriority = 0;

// React 19 form-status sentinel + its host transition context. The reconciler
// reads/writes `_currentValue`, pushes it on the context stack, and exposes it
// via useFormStatus, so it must be a real React context whose default is a
// not-pending status object (shape mirrors React DOM's NotPending).
const NotPendingTransition = { pending: false, data: null, method: null, action: null };
const HostTransitionContext = createContext(NotPendingTransition);

const scheduleMicrotask =
  typeof queueMicrotask === 'function'
    ? queueMicrotask
    : (cb) =>
        Promise.resolve()
          .then(cb)
          .catch((err) =>
            setTimeout(() => {
              throw err;
            }),
          );

// ── Update-priority tracking (React 19) ──
// 0.32 replaced `getCurrentEventPriority` with this trio. The reconciler stamps
// the priority of the in-flight update here and reads it back to schedule lanes.
let currentUpdatePriority = NoEventPriority;

// Stable, non-null host context sentinel (see getRootHostContext).
const HOST_CONTEXT = {};

export const hostConfig = {
  supportsMutation: true,
  supportsPersistence: false,
  supportsHydration: false,
  supportsMicrotasks: true,
  isPrimaryRenderer: true,
  warnsIfNotActing: false,

  rendererPackageName: '@nativescript-community/react',
  rendererVersion: '0.1.0',
  extraDevToolsConfig: null,

  // ── Creating nodes ──
  createInstance(type, props) {
    const node = document.createElement(type);
    applyInitialProps(node, props);
    return node;
  },
  createTextInstance(text) {
    return document.createTextNode(text);
  },
  // We always create real text nodes for string children (like the DOM
  // renderer for non-text-only parents), so never let React fold text in.
  shouldSetTextContent() {
    return false;
  },

  // ── Initial tree assembly (before attach) ──
  appendInitialChild(parent, child) {
    parent.appendChild(child);
  },
  finalizeInitialChildren() {
    // Props already applied in createInstance; no commitMount needed.
    return false;
  },

  // ── Host context (unused: no SVG/namespace distinction on native) ──
  // Must be a NON-null value: React treats a null root host context as its
  // internal NO_CONTEXT sentinel and warns "Expected host context to exist".
  getRootHostContext() {
    return HOST_CONTEXT;
  },
  getChildHostContext(parentContext) {
    return parentContext;
  },
  getPublicInstance(instance) {
    return instance;
  },

  // ── Commit bookkeeping ──
  prepareForCommit() {
    return null;
  },
  resetAfterCommit() {},
  preparePortalMount() {},
  resetTextContent() {},
  commitMount() {},
  clearContainer(container) {
    if (!container) return;
    while (container.firstChild) container.removeChild(container.firstChild);
  },

  // ── Mutations ──
  appendChild(parent, child) {
    parent.appendChild(child);
  },
  appendChildToContainer(container, child) {
    container.appendChild(child);
  },
  insertBefore(parent, child, beforeChild) {
    parent.insertBefore(child, beforeChild);
  },
  insertInContainerBefore(container, child, beforeChild) {
    container.insertBefore(child, beforeChild);
  },
  removeChild(parent, child) {
    parent.removeChild(child);
  },
  removeChildFromContainer(container, child) {
    container.removeChild(child);
  },
  commitTextUpdate(textInstance, _prevText, nextText) {
    textInstance.nodeValue = nextText;
  },
  commitUpdate(instance, _type, prevProps, nextProps) {
    updateProps(instance, prevProps || {}, nextProps || {});
  },

  // ── Visibility (Suspense / Offscreen) ──
  hideInstance(instance) {
    try {
      instance.style.visibility = 'collapse';
    } catch (e) {}
  },
  unhideInstance(instance) {
    try {
      instance.style.visibility = 'visible';
    } catch (e) {}
  },
  hideTextInstance(textInstance) {
    textInstance.nodeValue = '';
  },
  unhideTextInstance(textInstance, text) {
    textInstance.nodeValue = text;
  },

  // ── Scheduling / priorities ──
  scheduleTimeout: typeof setTimeout === 'function' ? setTimeout : undefined,
  cancelTimeout: typeof clearTimeout === 'function' ? clearTimeout : undefined,
  noTimeout: -1,
  scheduleMicrotask,
  getCurrentUpdatePriority() {
    return currentUpdatePriority;
  },
  setCurrentUpdatePriority(newPriority) {
    currentUpdatePriority = newPriority;
  },
  resolveUpdatePriority() {
    return currentUpdatePriority !== NoEventPriority ? currentUpdatePriority : DefaultEventPriority;
  },

  // ── React 19 transition / suspense-commit hooks ──
  NotPendingTransition,
  HostTransitionContext,
  resetFormInstance() {},
  requestPostPaintCallback() {},
  shouldAttemptEagerTransition() {
    return false;
  },
  trackSchedulerEvent() {},
  resolveEventType() {
    return null;
  },
  resolveEventTimeStamp() {
    return -1.1;
  },
  maySuspendCommit() {
    return false;
  },
  startSuspendingCommit() {},
  suspendInstance() {},
  waitForCommitToBeReady() {
    return null;
  },
  preloadInstance() {
    // Returning true means "already loaded, do not suspend".
    return true;
  },

  // ── Misc no-ops the reconciler may reference ──
  detachDeletedInstance() {},
  beforeActiveInstanceBlur() {},
  afterActiveInstanceBlur() {},
  prepareScopeUpdate() {},
  getInstanceFromScope() {
    return null;
  },
  getInstanceFromNode() {
    return null;
  },
  setFocusIfFocusable() {
    return false;
  },
  bindToConsole(methodName, args) {
    const fn = typeof console !== 'undefined' ? console[methodName] : null;
    return typeof fn === 'function' ? fn.bind(console, ...args) : () => {};
  },
};
