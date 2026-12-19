/*
 * Created on Fri Nov 13 2026
 *
 * Copyright (c) huni-ee. Licensed under the Apache-2.0 License.
 */

const maxLong = 9223372036854775807n;

/**
 * 양의 64비트 정수 문자열인지 확인한다.
 */
export function isLongId(value: unknown): value is string {
  return typeof value === 'string' && /^[1-9]\d{0,18}$/.test(value) && BigInt(value) <= maxLong;
}
