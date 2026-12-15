# author-document

One role's declaration; the common rules of every declaration are in [roles](../../roles.md).

- **Mode:** [Builder](../../modes/builder.md).
- **Selection:** one chain document the document walk reports ready (with its author, and the proposal author it reviews on a review-stage document, when in multi-author mode); in amend mode, a stale chain document with the upstream changes that drive it (never `business-case.md`, `business-case-critique.md`, or `business-case-revised.md` once written on disk, as those are preserved as-is); and, in either mode, each finding a validate-document run held for the document.
- **Sources:** [planning-documents](../../../standards/planning/planning-documents.md); the document's template; the owner records; each earlier chain document the document reads ([chain](../../../standards/planning/planning-documents/chain.md#documents), **Reads**) (in multi-author mode on a review-stage document, the proposal set it reviews); the conclusion and deferred requirements of every concluded research area ([research](../../../standards/planning/research/area.md)); and, in amend mode, the document as it stands and the upstream change.
- **Product:** the document at its output, keeping each section it links out to an entry as it stands ([authoring](../../../standards/planning/planning-documents/authoring.md), "Move and link"); in amend mode, nothing where the driving change alters nothing in the document; **no other file**.
- **Report:** done, or unchanged in amend mode, with each open question, as a question for the owner or an outcome that needs research; and each amendment that would change a linked-out section, as a finding against its entry.
- **Routes:**
  - done → [validate-document](validate-document.md), for the document;
  - unchanged in amend mode → [orchestrate-planning](../orchestrators/orchestrate-planning.md): the document stays done and changes nothing downstream;
  - an amendment that would change a linked-out section → [planning-correction](../planning/planning-correction.md), for the entry, in the document view where the entry is a chain document's, or the owner queue where the build view owns it;
  - an open question → the owner queue.
