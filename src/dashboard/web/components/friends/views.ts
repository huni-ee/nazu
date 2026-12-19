/*
 * Created on Fri Nov 13 2026
 *
 * Copyright (c) huni-ee. Licensed under the Apache-2.0 License.
 */

import { clearView, renderView, type View } from '../view.js';
import FriendList from './FriendList.svelte';
import FriendDetail from './FriendDetail.svelte';

export function createFriendViews() {
  let list: View | null = null;
  let detail: View | null = null;
  return {
    renderList(target: Element, snapshot: unknown) {
      list = renderView(list, target, FriendList, snapshot, 'list');
    },
    renderDetail(target: Element, snapshot: unknown, key: string) {
      detail = renderView(detail, target, FriendDetail, snapshot, key);
    },
    clearList() {
      clearView(list);
      list = null;
    },
    clearDetail() {
      clearView(detail);
      detail = null;
    }
  };
}
