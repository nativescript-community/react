// Prop translation: React element props -> dominative DOM node operations.
//
// React feeds host components plain props (className, style, onClick, href, …).
// dominative nodes are driven exactly like the DOM (setAttribute / style /
// addEventListener). This layer is a thin React→DOM adapter:
//   • className  -> `class`   (NS resolves classes against the app stylesheet)
//   • htmlFor    -> `for`
//   • style      -> Object.assign(node.style, obj)  (string -> the `style` attr)
//   • on<Event>  -> addEventListener(<nsEvent>, fn)  (NS has no synthetic events,
//                   no delegation — handlers bind directly)
//   • everything else -> setAttribute / removeAttribute
//
// There is intentionally NO React-DOM event system here. `onClick` is mapped to
// the NativeScript `tap` gesture; any other `on<Event>` maps to the lowercased
// event name (`onTap`->`tap`, `onLoaded`->`loaded`), matching NS's case-sensitive,
// non-bubbling event model.

const EVENT_RE = /^on[A-Z]/;

// React event-prop name -> NativeScript event name. Anything not listed falls
// back to lowercasing the first letter after `on` (onTap -> tap).
const EVENT_ALIASES = {
  onClick: 'tap',
  onPress: 'tap',
  onTap: 'tap',
  onDoubleTap: 'doubleTap',
  onLongPress: 'longPress',
  onChange: 'textChange',
  onSubmit: 'returnPress',
  onFocus: 'focus',
  onBlur: 'blur',
};

const isEventProp = (name) => EVENT_RE.test(name);

const eventNameFor = (propName) => {
  if (EVENT_ALIASES[propName]) return EVENT_ALIASES[propName];
  // strip leading "on" and lowercase the first remaining char
  const raw = propName.slice(2);
  return raw.charAt(0).toLowerCase() + raw.slice(1);
};

// Props React handles itself / that must never reach the host node.
const isReservedProp = (name) =>
  name === 'children' ||
  name === 'key' ||
  name === 'ref' ||
  name === 'suppressHydrationWarning' ||
  name === 'suppressContentEditableWarning' ||
  name === 'dangerouslySetInnerHTML';

const setStyle = (node, value) => {
  if (value == null) return;
  if (typeof value === 'string') {
    node.setAttribute('style', value);
    return;
  }
  if (typeof value === 'object') {
    try {
      // NS view style props are camelCase, matching React's style keys, so a
      // direct assign works.
      Object.assign(node.style, value);
    } catch (e) {
      // Some style keys may be unsupported on a given native view; ignore.
    }
  }
};

// Apply a single attribute (non-event, non-style) to a node.
const setAttr = (node, name, value) => {
  if (value == null) {
    node.removeAttribute(name);
    return;
  }
  node.setAttribute(name, value);
};

// Bind / rebind an event handler. Returns nothing; the host config does not need
// to track listeners because React always pairs an add with the matching remove
// (it calls applyProp with both prev and next when a handler changes).
const setEvent = (node, propName, value, prev) => {
  const eventName = eventNameFor(propName);
  if (prev) node.removeEventListener(eventName, prev);
  if (value) node.addEventListener(eventName, value);
};

/**
 * Apply one prop (create or update). `prev` is the previous value (undefined on
 * initial create). When `value` is undefined the prop is treated as removed.
 */
export function applyProp(node, name, value, prev) {
  if (isReservedProp(name)) return;
  if (value === prev) return;

  if (name === 'className') {
    setAttr(node, 'class', value);
    return;
  }
  if (name === 'htmlFor') {
    setAttr(node, 'for', value);
    return;
  }
  if (name === 'style') {
    if (typeof value === 'string' || value == null) {
      if (value == null) node.removeAttribute('style');
      else node.setAttribute('style', value);
    } else {
      setStyle(node, value);
    }
    return;
  }
  if (isEventProp(name)) {
    setEvent(node, name, value, prev);
    return;
  }
  setAttr(node, name, value);
}

/** Apply every prop of a freshly created instance. */
export function applyInitialProps(node, props) {
  for (const name in props) {
    if (isReservedProp(name)) continue;
    const value = props[name];
    if (value === undefined) continue;
    applyProp(node, name, value, undefined);
  }
}

/** Diff prevProps -> nextProps and apply the changes (mutation-mode commitUpdate). */
export function updateProps(node, prevProps, nextProps) {
  // Removed props.
  for (const name in prevProps) {
    if (isReservedProp(name)) continue;
    const prev = prevProps[name];
    const next = nextProps[name];
    if (next === undefined && prev !== undefined) {
      if (isEventProp(name)) setEvent(node, name, undefined, prev);
      else applyProp(node, name, undefined, prev);
    }
  }
  // Added / changed props.
  for (const name in nextProps) {
    if (isReservedProp(name)) continue;
    const next = nextProps[name];
    const prev = prevProps[name];
    if (next !== prev) applyProp(node, name, next, prev);
  }
}
