/*
 * Created on Fri Nov 13 2026
 *
 * Copyright (c) huni-ee. Licensed under the Apache-2.0 License.
 */

import { clearView, renderView, type View } from '../view.js';
import RoomList from './RoomList.svelte';
import RoomDetail from './RoomDetail.svelte';

export function createRoomViews() {
  let list: View | null = null;
  let detail: View | null = null;
  return {
    renderList(target: Element, snapshot: unknown) {
      list = renderView(list, target, RoomList, snapshot, 'list');
    },
    renderDetail(target: Element, snapshot: unknown) {
      detail = renderView(detail, target, RoomDetail, snapshot, 'detail');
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
