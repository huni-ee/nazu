/*
 * Created on Fri Nov 13 2026
 *
 * Copyright (c) huni-ee. Licensed under the Apache-2.0 License.
 */

import { flushSync, mount, unmount } from 'svelte';
import { writable, type Writable } from 'svelte/store';
import type { Component } from 'svelte';
export type View = {
  target: Element;
  anchor: Comment;
  store: Writable<unknown>;
  instance: Record<string, unknown>;
  key: string;
};

export function clearView(view: View | null) {
  if (view) flushSync(() => void unmount(view.instance));
}

export function renderView(
  view: View | null,
  target: Element,
  component: Component<{ snapshot: Writable<unknown> }>,
  snapshot: unknown,
  key: string
): View {
  if (view && view.target === target && view.key === key && target.contains(view.anchor)) {
    flushSync(() => view.store.set(snapshot));
    return view;
  }
  clearView(view);
  target.replaceChildren();
  const anchor = document.createComment('dashboard-view');
  target.append(anchor);
  const store = writable(snapshot);
  let instance!: Record<string, unknown>;
  flushSync(() => {
    instance = mount(component, { target, anchor, props: { snapshot: store } });
  });
  return { target, anchor, store, instance, key };
}
