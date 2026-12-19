/*
 * Created on Fri Nov 13 2026
 *
 * Copyright (c) huni-ee. Licensed under the Apache-2.0 License.
 */

import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import Database from 'better-sqlite3';

let database: Database.Database | null = null;

/**
 * 데이터베이스 초기화
 */
export function initDatabase(): Database.Database {
  if (database !== null) return database;

  const directory = join(process.cwd(), 'data');
  mkdirSync(directory, { recursive: true });

  const openedDatabase = new Database(join(directory, 'arisa.db'));
  try {
    openedDatabase.transaction(() => {
      openedDatabase.exec(`
        CREATE TABLE IF NOT EXISTS account (
          user_id TEXT NOT NULL PRIMARY KEY,
          data TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS admin (
          user_id TEXT NOT NULL PRIMARY KEY
        );

        CREATE TABLE IF NOT EXISTS ban (
          user_id TEXT NOT NULL PRIMARY KEY
        );
      `);
    })();
  } catch (error) {
    openedDatabase.close();
    throw error;
  }

  database = openedDatabase;
  return openedDatabase;
}

/**
 * 초기화한 데이터베이스를 돌려준다. 초기화 전이면 `null`이다.
 */
export function getDatabase(): Database.Database | null {
  return database;
}
