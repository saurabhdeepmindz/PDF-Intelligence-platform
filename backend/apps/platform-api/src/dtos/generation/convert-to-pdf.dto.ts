/**
 * @file    convert-to-pdf.dto.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The shapes of the conversion to PDF. In plain words: the multipart parts become an upload input (the same fields as an upload); the answer is the upload answer plus the original name, the format and the pages.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/apps/platform-api/src/dtos/generation/convert-to-pdf.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-04
 */


import type { ConvertAnswer, UploadInput } from '@pdf/documents';
import type { MultipartPart } from '../../http/multipart';
import { SingleFileUploadDto } from '../documents/single-file-upload.dto';

export class ConvertToPdfDto {
  static fromParts(parts: MultipartPart[]): UploadInput { return SingleFileUploadDto.fromParts(parts); }

  static toAccepted(a: ConvertAnswer): Record<string, unknown> {
    return { ...SingleFileUploadDto.toAccepted(a.result), converted_from: a.convertedFrom, source_format: a.format, pages: a.pages };
  }
}
