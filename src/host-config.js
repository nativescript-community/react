import { createContext } from 'react';
import { document } from 'dominative';
import { applyInitialProps, updateProps } from './props.js';

// Strict ESM cannot resolve the extensionless `react-reconciler/constants` subpath.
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
  maySuspendCommitOnUpdate() {
    return false;
  },
  maySuspendCommitInSyncRender() {
    return false;
  },
  startSuspendingCommit() {},
  suspendInstance() {},
  suspendOnActiveViewTransition() {},
  waitForCommitToBeReady() {
    return null;
  },
  preloadInstance() {
    // Returning true means "already loaded, do not suspend".
    return true;
  },

  measureInstance() {
    return null;
  },
  wasInstanceInViewport() {
    return false;
  },
  applyViewTransitionName() {},
  restoreViewTransitionName() {},
  createViewTransitionInstance(name) {
    return { name };
  },
  // React delegates the commit to the host even when there is no native animation.
  startViewTransition(
    _state,
    _container,
    _types,
    flushMutationEffects,
    flushLayoutEffects,
    _flushAfterMutationEffects,
    flushSpawnedWork,
    _flushPassiveEffects,
    _onError,
    _onBlocked,
    onFinish,
  ) {
    flushMutationEffects();
    flushLayoutEffects();
    onFinish?.();
    flushSpawnedWork();
    return null;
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
