/**
 * @file    ai-masking.service.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The masking of data sent to an external AI model. In plain words: before a model that is outside the platform reads a question and the passages of a document, every personal or sensitive value (the types the platform knows and the types the tenant added) is replaced by a placeholder; the answer gets the values back; each request is recorded with numbers only, never a value. A model that runs inside the platform is not masked.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/ai-masking.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-005
 * @ac       AC-RDX-20, AC-RDX-21, AC-RDX-22, AC-RDX-23, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract none
 * @subtask  ST-RDX01-005-BE-01
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { QuestionInput, QuestionModelPort, QuestionReading } from '../insights/question-model';
import { MaskSession, toOriginal } from '../redaction/masking';
import type { MaskSpan } from '../redaction/masking';
import type { RedactionTypesRepository } from '../repositories/redaction-types';

/**
 * AiMaskingService
 * Holds the business rules of the masking of data for AI.
 * In plain words: wraps a question model of the platform so that, when the model is external, it never sees a value that detection knows (nor a type the tenant added); positions in the answer are translated back to the original text so the sources still tie to the document; the audit trail records how many values of each type were masked, never the values.
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-005; contracts none
 * @story    US-RDX01-005
 * @contract none
 * @ac       AC-RDX-20, AC-RDX-21, AC-RDX-22, AC-RDX-23
 * @owasp   A01 AC-SEC-RDX-01
 * @owasp   A02 AC-RDX-20
 * @owasp   A09 AC-SEC-RDX-04
 */
export class AiMaskingService {
  constructor(private readonly types: RedactionTypesRepository, private readonly audit: AuditPort) {}

  /** The model to call for this request: the same model when it runs inside the platform, a masking one when it is external. */
  guard(model: QuestionModelPort, caller: Caller, operation: string): QuestionModelPort {
    if (!model.external) return model;
    const types = this.types;
    const audit = this.audit;
    return {
      id: model.id,
      external: true,
      async answer(input: QuestionInput): Promise<QuestionReading> {
        const own = (await types.list(caller.tenantId)).map((t) => ({ name: t.name, mask: t.mask }));
        const session = new MaskSession(own);
        const question = session.mask(input.question);
        const spansOf = new Map<string, MaskSpan[]>();
        const passages = input.passages.map((p) => { const m = session.mask(p.text); spansOf.set(p.id, m.spans); return { ...p, text: m.text }; });
        const before = session.stats();
        await audit.write({ actorId: caller.userId, action: 'ai.masked', tenantId: caller.tenantId, result: 'success', detail: { operation, model: model.id, passages: passages.length, masked: before.masked, distinct: before.distinct, by_type: before.byType } });
        const r = await model.answer({ ...input, question: question.text, passages });
        const original = new Map(input.passages.map((p) => [p.id, p.text]));
        return {
          ...r,
          answer: session.restore(r.answer),
          evidence: r.evidence.map((e) => {
            const text = original.get(e.passageId);
            if (text === undefined) return { ...e, text: session.restore(e.text) };
            const spans = spansOf.get(e.passageId) ?? [];
            const start = toOriginal(spans, e.start, 'start');
            const end = toOriginal(spans, e.end, 'end');
            return { ...e, start, end, text: text.slice(start, end) };
          }),
        };
      },
    };
  }
}
