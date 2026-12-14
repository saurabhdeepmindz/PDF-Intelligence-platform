/**
 * @file    request-context.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The network address of the request being served. In plain words: the front door notes the caller address once and later checks read it, so no controller has to pass it along.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-IDN01-014
 * @ac       AC-IDN-21, AC-IDN-22
 * @contract none
 * @subtask  ST-IDN01-014-BE-02
 */

import { AsyncLocalStorage } from 'node:async_hooks';

const store = new AsyncLocalStorage<{ address?: string }>();

/** Run `work` with the caller's network address noted for the whole request. */
export const runWithAddress = <T>(address: string | undefined, work: () => T): T => store.run({ address }, work);
/** The caller's network address, when a request is being served. */
export const currentAddress = (): string | undefined => store.getStore()?.address;
