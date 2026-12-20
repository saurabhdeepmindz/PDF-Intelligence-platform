/**
 * @file    backend-probes.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The connection checks of the storage kinds. In plain words: a folder-based storage is checked by writing, reading and removing a small test file; a kind whose connector is not built yet says so clearly; adding a kind means adding one entry here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-02
 */


import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { BackendKind } from '../storage-backend-rules';

export interface ProbeResult { ok: boolean; message: string }
/** One kind of storage: whether its connector is built and how to check a connection. A new kind is added by registering one more probe. */
export interface StorageProbe { kind: BackendKind; available: boolean; check(settings: Record<string, unknown>, secret?: string): Promise<ProbeResult> }

const wordsOf = (e: unknown): string => {
  const code = (e as { code?: string }).code;
  if (code === 'ENOENT') return 'The folder does not exist or is not mounted.';
  if (code === 'EACCES' || code === 'EPERM' || code === 'EROFS') return 'The platform may not write to the folder.';
  return 'The folder could not be used.';
};

/** Local disk and NFS: both are a folder; NFS must already be mounted, the local folder is created when missing. */
export class FolderProbe implements StorageProbe {
  readonly available = true;
  constructor(readonly kind: 'local' | 'nfs', private readonly localFolder: string) {}

  async check(settings: Record<string, unknown>): Promise<ProbeResult> {
    const folder = this.kind === 'local' ? this.localFolder : String(settings.path ?? '');
    if (!folder) return { ok: false, message: 'No folder is set.' };
    const file = join(folder, `.pdfi-probe-${randomUUID()}`);
    const bytes = Buffer.from(randomUUID());
    try {
      if (this.kind === 'local') await mkdir(folder, { recursive: true });
      await writeFile(file, bytes, { flag: 'wx' });
      const same = (await readFile(file)).equals(bytes);
      await rm(file, { force: true });
      return same ? { ok: true, message: 'The folder was written, read and cleaned up.' } : { ok: false, message: 'What was read back is not what was written.' };
    } catch (e) {
      await rm(file, { force: true }).catch(() => undefined);
      return { ok: false, message: wordsOf(e) };
    }
  }
}

/** A kind that can be configured but whose connector is not built in this release. */
export class UnbuiltProbe implements StorageProbe {
  readonly available = false;
  constructor(readonly kind: BackendKind) {}
  async check(): Promise<ProbeResult> {
    return { ok: false, message: 'The connector for this kind of storage is not built in this release; the settings are kept for when it is.' };
  }
}

export function defaultProbes(localFolder: string): StorageProbe[] {
  return [new FolderProbe('local', localFolder), new FolderProbe('nfs', localFolder), new UnbuiltProbe('s3'), new UnbuiltProbe('azure'), new UnbuiltProbe('gcs')];
}
