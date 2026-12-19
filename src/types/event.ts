/*
 * Created on Fri Nov 13 2026
 *
 * Copyright (c) huni-ee. Licensed under the Apache-2.0 License.
 */

import type { Channel } from '../channel/channel.js';
import type {
  DeleteFeedChat,
  EditFeedChat,
  FeedChat,
  HideFeedChat,
  InviteFeedChat,
  JoinFeedChat,
  KickFeedChat,
  LeaveFeedChat,
  MemberTypeChangeFeedChat
} from '../chat/feed.js';
import type { MessageChat } from '../chat/message.js';

/**
 * `error` 이벤트로 전달되는 오류 정보
 */
export type ErrorContext = {
  /**
   * 오류가 난 이벤트 이름. 연결 중 오류는 `connect`
   */
  readonly event: string;
  /**
   * 오류가 난 리스너 함수. 리스너 밖에서 난 오류는 `null`
   */
  readonly func: unknown;
  /**
   * 발생한 오류
   */
  readonly exception: unknown;
  /**
   * 오류가 났을 때 리스너에 전달된 인자
   */
  readonly args: readonly unknown[];
};

/**
 * `open_profile_change` 이벤트의 변경 전후 오픈프로필
 */
export type OpenProfileChangeUser = {
  /**
   * 유저 ID
   */
  readonly id: string;
  /**
   * 프로필 이름
   */
  readonly name: string;
  /**
   * 프로필 이미지 주소. 없으면 `null`
   */
  readonly profileImageUrl: string | null;
};

/**
 * 오픈프로필에서 바뀐 항목. 이름과 이미지가 모두 바뀌면 두 메서드 모두 `true`
 */
export type OpenProfileChange = {
  /**
   * 프로필 이름 변경 여부
   */
  isNickname(): boolean;
  /**
   * 프로필 이미지 주소 변경 여부
   */
  isProfileImage(): boolean;
};

/**
 * 메시지를 받으면 호출
 */
export type MessageListener = (chat: MessageChat, channel: Channel) => void | Promise<void>;

/**
 * 이벤트 처리나 연결 중 오류가 발생하면 호출
 * 오류 리스너가 없거나 리스너 안에서 다시 오류가 나면 콘솔에 출력합니다.
 */
export type ErrorListener = (error: ErrorContext) => void | Promise<void>;

/**
 * 입장, 퇴장, 삭제 등 피드를 받으면 호출
 * 알 수 없는 피드는 `UnknownFeedChat`으로 전달합니다.
 */
export type FeedListener = (chat: FeedChat, channel: Channel) => void | Promise<void>;

/**
 * 삭제된 메시지의 원본을 찾은 경우에만 호출
 */
export type DeleteListener = (chat: DeleteFeedChat, channel: Channel) => void | Promise<void>;

/**
 * 수정 전 메시지를 찾은 경우에만 호출
 */
export type EditListener = (chat: EditFeedChat, channel: Channel) => void | Promise<void>;

/**
 * 방장이나 부방장이 메시지를 가리면 호출
 */
export type HideListener = (chat: HideFeedChat, channel: Channel) => void | Promise<void>;

/**
 * 오픈채팅방에 유저가 입장하면 호출
 *
 * 유저 정보가 없으면 `joinedUser`는 `null`
 */
export type JoinListener = (chat: JoinFeedChat, channel: Channel) => void | Promise<void>;

/**
 * 일반 채팅방에 유저가 초대되면 호출
 */
export type InviteListener = (chat: InviteFeedChat, channel: Channel) => void | Promise<void>;

/**
 * 유저가 채팅방을 나가면 호출
 *
 * 유저 정보가 없으면 `leftUser`는 `null`
 */
export type LeaveListener = (chat: LeaveFeedChat, channel: Channel) => void | Promise<void>;

/**
 * 오픈채팅방에서 유저가 강퇴되면 호출
 *
 * 대상 유저 정보가 없으면 `kickedUser`는 `null`. 팀채팅 강퇴는 `leave`로 전달
 */
export type KickListener = (chat: KickFeedChat, channel: Channel) => void | Promise<void>;

/**
 * 방장 위임 또는 부방장 임명·해제 시 호출
 */
export type MemberTypeChangeListener = (chat: MemberTypeChangeFeedChat, channel: Channel) => void | Promise<void>;

/**
 * 오픈프로필 이름이나 이미지가 바뀌면 호출
 *
 * 리스너가 있는 동안 {@link ArisaClientOptions.openProfileIntervalMs} 간격으로 프로필을 확인합니다.
 * 확인 사이에 여러 번 바뀌면 중간 변경은 놓칠 수 있습니다.
 */
export type OpenProfileChangeListener = (
  beforeUser: OpenProfileChangeUser,
  afterUser: OpenProfileChangeUser,
  channel: Channel,
  change: OpenProfileChange
) => void | Promise<void>;
