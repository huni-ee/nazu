/*
 * Created on Sat Dec 19 2026
 *
 * Copyright (c) huni-ee. Licensed under the Apache-2.0 License.
 */

import { JsonUtil } from '../util/json-util.js';
import type { Credential, KakaoResponse, RequestResult } from './types.js';

export function getHeaders(credential: Credential): Record<string, string> {
  return {
    A: 'android/26.11.0/ko',
    Authorization: `${credential.accessToken}-${credential.deviceUuid}`,
    'User-Agent': 'KT/26.11.0 An/14 ko'
  };
}

export function getJson<T extends KakaoResponse>(response: RequestResult): T {
  const data = JsonUtil.parseLossless<T>(response.data);
  if (data.status !== 0) {
    throw new Error(`Kakao API error: ${data.status} body=${response.data}`);
  }
  return data;
}
