/*
 * Copyright (c) huni-ee. Licensed under the Apache-2.0 License.
 */

import type { FeedMessageHidden, FeedUser, Member } from '../grpc/generated/arisa.pb.js';
import type { User } from './user.js';

export async function loadInvitedUsers(
  users: readonly FeedUser[],
  loadUsers: (userIds: string[]) => Promise<User[]>
): Promise<[User, ...User[]] | null> {
  const result = await loadUsers(users.map((user) => user.id));
  return result.length === 0 ? null : ([...result] as [User, ...User[]]);
}

export async function loadHiddenUsers(
  data: FeedMessageHidden,
  loadUser: (member: Member | undefined) => Promise<User | null>
): Promise<[User | null, ...(User | null)[]] | null> {
  const result = await loadHiddenMessages(data, loadUser);
  return result?.users ?? null;
}

export async function loadHiddenMessages(
  data: FeedMessageHidden,
  loadUser: (member: Member | undefined) => Promise<User | null>
) {
  const messages = data.messageIds.map((logId) => data.previousMessages.find((message) => message.messageId === logId));
  if (messages.some((message) => message === undefined)) return null;
  const users = await Promise.all(messages.map((message) => loadUser(message?.author)));
  return users.length === 0 ? null : { messages, users: [...users] as [User | null, ...(User | null)[]] };
}
