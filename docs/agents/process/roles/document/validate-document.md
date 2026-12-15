# validate-document

One role's declaration; the common rules of every declaration are in [roles](../../roles.md).

- **Mode:** [Reviewer](../../modes/reviewer.md), applying its own in-document items.
- **Selection:** one chain document that is written and not validated clean.
- **Sources:** [planning-documents](../../../standards/planning/planning-documents.md); the document; its template; the owner records; each earlier chain document it reads ([chain](../../../standards/planning/planning-documents/chain.md#documents), **Reads**) (in multi-author mode on a review-stage document, the proposal set it reviews); the conclusion and deferred requirements of every concluded research area ([research](../../../standards/planning/research/area.md)); and each finding held for the document from an earlier run.
- **Product:** each finding against the document under review whose edit it can state exactly, applied to that document as `"replace X with Y"` with `X` quoted verbatim; **no other file**. It never edits `business-case.md`, `business-case-critique.md`, or `business-case-revised.md`, or a section the document links out to an entry ([authoring](../../../standards/planning/planning-documents/authoring.md), "Move and link").
- **Report:** that the document is complete, correct, and compliant with no edit; or each edit it applied; and each other finding with its route — a section missing, an element no source supports, a conflict with an owner record, an earlier chain document, or a research conclusion, or a requirement omitted (routing no finding to `business-case.md`, `business-case-critique.md`, or `business-case-revised.md`, which are preserved as-is even when superseded by later owner records, research conclusions, or rules) — with the handoff: one item per routed document, each edit stated as `"replace X with Y"` with `X` quoted verbatim from that document.
- **Routes:**
  - complete, correct, and compliant with no edit → [orchestrate-planning](../orchestrators/orchestrate-planning.md), toward the document commit;
  - edits applied to the document → [validate-document](validate-document.md), for the document;
  - a finding against the document whose edit it cannot state exactly → [planning-correction](../planning/planning-correction.md), for the document;
  - a finding against a later chain document → held, and handed to that document's next [author-document](author-document.md) run as part of its driving change;
  - a finding against an earlier chain document in the [revision loop](../../../standards/planning/planning-documents/chain.md#the-revision-loop) → held for the next loop pass, and handed to that document's amendment in it;
  - a finding against an earlier chain document before the revision loop, an owner record, or a rules topic → the owner queue;
  - a finding against a research conclusion → [research-walk](research/research-walk.md), for its area.
