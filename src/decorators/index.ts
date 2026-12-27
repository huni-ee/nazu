/*
 * Created on Fri Nov 13 2026
 *
 * Copyright (c) huni-ee. Licensed under the Apache-2.0 License.
 */

import type { Channel } from '../channel/channel.js';
import type { MessageChat } from '../chat/message.js';
import { getDatabase } from '../util/database.js';
import type { User } from '../user/user.js';

type MessageMethod<This, Args extends unknown[] = [], Result extends void | Promise<void> = void | Promise<void>> = (
  this: This,
  chat: MessageChat,
  channel: Channel,
  ...args: Args
) => Result;

type MessageHandler<Args extends unknown[] = [], Result extends void | Promise<void> = void | Promise<void>> = (
  chat: MessageChat,
  channel: Channel,
  ...args: Args
) => Result;

type MessageCheck = (chat: MessageChat, channel: Channel) => boolean | Promise<boolean>;

type MessageDecorator = {
  <This, Args extends unknown[], Result extends void | Promise<void>>(
    listener: MessageMethod<This, Args, Result>,
    context: ClassMethodDecoratorContext<This, MessageMethod<This, Args, Result>>
  ): MessageMethod<This, Args, Result>;
  <Args extends unknown[], Result extends void | Promise<void>>(
    listener: MessageHandler<Args, Result>
  ): MessageHandler<Args, Result>;
};

function decorate(check: MessageCheck): MessageDecorator {
  return function <This, Args extends unknown[], Result extends void | Promise<void>>(
    listener: MessageMethod<This, Args, Result>,
    _context?: ClassMethodDecoratorContext<This, MessageMethod<This, Args, Result>>
  ): MessageMethod<This, Args, Result> {
    return async function (this: This, chat, channel, ...args: Args): Promise<void> {
      if (!(await check(chat, channel))) return;

      await listener.call(this, chat, channel, ...args);
    } as MessageMethod<This, Args, Result>;
  };
}

/**
 * 답장이나 스레드 메시지일 때만 함수를 실행합니다. 아니면 답장으로 다시 요청하라는 안내를 채팅방에 보냅니다.
 *
 * 메시지 핸들러를 감싸거나 클래스 메서드 데코레이터로 씁니다.
 *
 * @example
 * ```ts
 * client.on('message', isReply(async (chat, channel) => {
 *   const source = await chat.getSource();
 *   await channel.send(source.text);
 * }));
 * ```
 */
export const isReply = decorate(async (chat, channel) => {
  if (chat.isReply()) return true;

  await channel.send('메시지에 답장하여 요청하세요.');
  return false;
});

/**
 * 메시지에 파라미터가 있을 때만 함수를 실행합니다. 공백을 기준으로 두 단어 이상인지 확인합니다.
 */
export const hasParam = decorate((chat) => chat.hasParam());

/**
 * 보낸 유저가 방장일 때만 함수를 실행합니다.
 */
export const isHost = decorate((chat) => chat.user?.isHost() ?? false);

/**
 * 보낸 유저가 부방장일 때만 함수를 실행합니다.
 */
export const isModerator = decorate((chat) => chat.user?.isModerator() ?? false);

/**
 * 보낸 유저가 방장 또는 부방장일 때만 함수를 실행합니다.
 */
export const isChannelAdmin = decorate((chat) => channelAdminCheck(chat.user));

/**
 * 보낸 유저가 대시보드에 등록된 봇 관리자일 때만 함수를 실행합니다.
 */
export const isAdmin = decorate((chat) => adminCheck(chat.user));

/**
 * 보낸 유저가 봇 관리자, 방장, 부방장 중 하나 이상에 해당할 때만 함수를 실행합니다.
 */
export const isAnyAdmin = decorate((chat) => anyAdminCheck(chat.user));

/**
 * 보낸 유저가 밴 목록에 없을 때만 함수를 실행합니다. 유저 정보가 없거나 데이터베이스가 준비되지 않았어도 실행합니다.
 */
export const isNotBanned = decorate((chat) => !banCheck(chat.user));

/**
 * 방장 또는 부방장 여부 확인. 유저가 `null`이면 `false`를 돌려줍니다.
 */
export function channelAdminCheck(user: User | null): boolean {
  return (user?.isHost() || user?.isModerator()) ?? false;
}

/**
 * 봇 관리자 등록 여부 확인
 *
 * 관리자와 밴 목록은 실행 폴더의 `data/arisa.db`에 저장됩니다. 유저가 `null`이거나 데이터베이스가 아직 준비되지 않았으면 `false`를 돌려줍니다.
 */
export function adminCheck(user: User | null): boolean {
  if (user === null) return false;

  const database = getDatabase();
  if (database === null) return false;
  const admin = database.prepare<[string]>('SELECT 1 FROM admin WHERE user_id = ?').get(user.id);

  if (admin !== undefined) return true;

  const hasAdmin = database.prepare('SELECT 1 FROM admin LIMIT 1').get() !== undefined;
  if (!hasAdmin) {
    console.log('관리자 목록이 비어있는 상태에서 admin 체크가 실행되고 있습니다.');
  }

  return false;
}

/**
 * 봇 관리자, 방장, 부방장 중 하나 이상에 해당하는지 확인합니다. 유저가 `null`이면 `false`를 돌려줍니다.
 */
export function anyAdminCheck(user: User | null): boolean {
  return channelAdminCheck(user) || adminCheck(user);
}

/**
 * 밴 등록 여부 확인
 *
 * 관리자와 밴 목록은 실행 폴더의 `data/arisa.db`에 저장됩니다. 유저가 `null`이거나 데이터베이스가 아직 준비되지 않았으면 `false`를 돌려줍니다.
 */
export function banCheck(user: User | null): boolean {
  if (user === null) return false;

  const database = getDatabase();
  if (database === null) return false;

  const banned = database.prepare<[string]>('SELECT 1 FROM ban WHERE user_id = ?').get(user.id);

  return banned !== undefined;
}

/**
 * 유저를 밴 목록에 추가합니다. 새로 추가했으면 `true`를 돌려줍니다. 이미 등록됐거나 유저 정보 또는 데이터베이스가 없으면 `false`를 돌려줍니다.
 */
export function addBan(user: User | null): boolean {
  if (user === null) return false;

  const database = getDatabase();
  if (database === null) return false;

  const result = database.prepare<[string]>('INSERT OR IGNORE INTO ban (user_id) VALUES (?)').run(user.id);
  return result.changes > 0;
}

/**
 * 유저를 밴 목록에서 제거합니다. 제거했으면 `true`를 돌려줍니다. 목록에 없거나 유저 정보 또는 데이터베이스가 없으면 `false`를 돌려줍니다.
 */
export function removeBan(user: User | null): boolean {
  if (user === null) return false;

  const database = getDatabase();
  if (database === null) return false;

  const result = database.prepare<[string]>('DELETE FROM ban WHERE user_id = ?').run(user.id);
  return result.changes > 0;
}
