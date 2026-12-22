import type * as NS from '@nativescript/core';
import type { JSX as ReactJSX, Key, ReactNode, Ref } from 'react';

type IsFunction<T> = T extends (...args: any[]) => any ? true : false;

/** Public, non-method members of `T`; every one also accepts a string, as an XML attribute would. */
type Attributes<T> = {
  [K in keyof T as K extends `_${string}` ? never : IsFunction<T[K]> extends true ? never : K]?: T[K] | string;
};

/** Event names a view class declares as static `<name>Event` members, e.g. `Button.tapEvent` -> `tap`. */
type DeclaredEventNames<C> = {
  [K in keyof C]: K extends `${infer Name}Event` ? (C[K] extends string ? Name : never) : never;
}[keyof C];

export type NativeScriptEventData = NS.EventData & { [key: string]: any };

type EventHandler<Args = NativeScriptEventData> = (args: Args) => void;

type DeclaredEventHandlers<C> = {
  [N in DeclaredEventNames<C> & string as `on${Capitalize<N>}`]?: EventHandler;
};

/** Gestures every view can listen to, plus the React-style aliases the renderer maps onto native events. */
interface CommonEventHandlers {
  onTap?: EventHandler<NS.TapGestureEventData>;
  onDoubleTap?: EventHandler<NS.TapGestureEventData>;
  onLongPress?: EventHandler<NS.GestureEventData>;
  onSwipe?: EventHandler<NS.SwipeGestureEventData>;
  onPan?: EventHandler<NS.PanGestureEventData>;
  onPinch?: EventHandler<NS.PinchGestureEventData>;
  onRotation?: EventHandler<NS.RotationGestureEventData>;
  onTouch?: EventHandler<NS.TouchGestureEventData>;
  /** Alias of `onTap`. */
  onClick?: EventHandler<NS.TapGestureEventData>;
  /** Alias of `onTap`. */
  onPress?: EventHandler<NS.TapGestureEventData>;
  /** Maps to the native `textChange` event. */
  onChange?: EventHandler<NS.PropertyChangeData>;
  /** Maps to the native `returnPress` event. */
  onSubmit?: EventHandler;
  onFocus?: EventHandler;
  onBlur?: EventHandler;
  /** Any other native event, e.g. `onCheckedChange` -> `checkedChange`. */
  [event: `on${string}`]: EventHandler<any> | undefined;
}

export type NativeScriptStyle = {
  [K in keyof NS.Style as K extends `_${string}` | `${string}Internal` | 'view' ? never : IsFunction<NS.Style[K]> extends true ? never : K]?:
    | NS.Style[K]
    | string
    | number;
} & {
  [variable: `--${string}`]: string | number | undefined;
};

type OwnProps = 'key' | 'ref' | 'children' | 'className' | 'class' | 'style';

export type NativeScriptProps<C extends abstract new (...args: any) => any> = Omit<Attributes<InstanceType<C>>, OwnProps> &
  DeclaredEventHandlers<C> &
  CommonEventHandlers & {
    key?: Key | null;
    ref?: Ref<InstanceType<C>>;
    children?: ReactNode;
    className?: string;
    class?: string;
    style?: string | NativeScriptStyle;
    /** Platform-scoped attributes, e.g. `ios:visibility` or `android:padding`. */
    [platformAttribute: `${'ios' | 'android'}:${string}`]: unknown;
  };

/** Elements DOMiNATIVE registers that hold configuration instead of being views themselves. */
type VirtualElementProps = {
  key?: Key | null;
  children?: ReactNode;
  [attribute: string]: unknown;
};

export interface NativeScriptIntrinsicElements {
  absolutelayout: NativeScriptProps<typeof NS.AbsoluteLayout>;
  actionbar: NativeScriptProps<typeof NS.ActionBar>;
  actionitem: NativeScriptProps<typeof NS.ActionItem>;
  activityindicator: NativeScriptProps<typeof NS.ActivityIndicator>;
  button: NativeScriptProps<typeof NS.Button>;
  contentview: NativeScriptProps<typeof NS.ContentView>;
  datepicker: NativeScriptProps<typeof NS.DatePicker>;
  docklayout: NativeScriptProps<typeof NS.DockLayout>;
  flexboxlayout: NativeScriptProps<typeof NS.FlexboxLayout>;
  formattedstring: NativeScriptProps<typeof NS.FormattedString>;
  frame: NativeScriptProps<typeof NS.Frame>;
  gridlayout: NativeScriptProps<typeof NS.GridLayout>;
  htmlview: NativeScriptProps<typeof NS.HtmlView>;
  image: NativeScriptProps<typeof NS.Image>;
  label: NativeScriptProps<typeof NS.Label>;
  listpicker: NativeScriptProps<typeof NS.ListPicker>;
  listview: NativeScriptProps<typeof NS.ListView>;
  navigationbutton: NativeScriptProps<typeof NS.NavigationButton>;
  page: NativeScriptProps<typeof NS.Page>;
  placeholder: NativeScriptProps<typeof NS.Placeholder>;
  progress: NativeScriptProps<typeof NS.Progress>;
  proxyviewcontainer: NativeScriptProps<typeof NS.ProxyViewContainer>;
  rootlayout: NativeScriptProps<typeof NS.RootLayout>;
  scrollview: NativeScriptProps<typeof NS.ScrollView>;
  searchbar: NativeScriptProps<typeof NS.SearchBar>;
  segmentedbar: NativeScriptProps<typeof NS.SegmentedBar>;
  segmentedbaritem: NativeScriptProps<typeof NS.SegmentedBarItem>;
  slider: NativeScriptProps<typeof NS.Slider>;
  span: NativeScriptProps<typeof NS.Span>;
  stacklayout: NativeScriptProps<typeof NS.StackLayout>;
  switch: NativeScriptProps<typeof NS.Switch>;
  tabview: NativeScriptProps<typeof NS.TabView>;
  tabviewitem: NativeScriptProps<typeof NS.TabViewItem>;
  textfield: NativeScriptProps<typeof NS.TextField>;
  textview: NativeScriptProps<typeof NS.TextView>;
  timepicker: NativeScriptProps<typeof NS.TimePicker>;
  webview: NativeScriptProps<typeof NS.WebView>;
  wraplayout: NativeScriptProps<typeof NS.WrapLayout>;

  prop: VirtualElementProps;
  keyprop: VirtualElementProps;
  arrayprop: VirtualElementProps;
  itemtemplate: VirtualElementProps;
}

/**
 * React's JSX namespace with only NativeScript elements intrinsic: HTML tags such as `<div>` are not views here.
 * Register more tags (plugins, custom elements) by augmenting `NativeScriptIntrinsicElements`
 * in `@nativescript-community/react/jsx`.
 */
export namespace JSX {
  type ElementType = ReactJSX.ElementType;
  interface Element extends ReactJSX.Element {}
  interface ElementClass extends ReactJSX.ElementClass {}
  interface ElementAttributesProperty extends ReactJSX.ElementAttributesProperty {}
  interface ElementChildrenAttribute extends ReactJSX.ElementChildrenAttribute {}
  type LibraryManagedAttributes<C, P> = ReactJSX.LibraryManagedAttributes<C, P>;
  interface IntrinsicAttributes extends ReactJSX.IntrinsicAttributes {}
  interface IntrinsicClassAttributes<T> extends ReactJSX.IntrinsicClassAttributes<T> {}
  interface IntrinsicElements extends NativeScriptIntrinsicElements {}
}
