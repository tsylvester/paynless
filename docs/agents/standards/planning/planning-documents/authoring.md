# Authoring

Part of [Planning documents](../planning-documents.md).

A chain document reads the owner records, the earlier chain documents its row of the [chain table](chain.md#documents) lists under **Reads** and no others, and the conclusion and deferred requirements of every concluded research area. In multi-author mode a review-stage document reads the listed proposal documents from the proposal set it reviews ([authors](authors.md)). It fills every section of its template from those sources and states each element's source. An element no source supports is an open question: either a question for the owner or an outcome that needs research.

Amending a document changes only what the driving change alters and leaves the rest as it stands. Once written on disk, `business-case.md`, `business-case-critique.md`, and `business-case-revised.md` are preserved as-is and are never amended during later revision passes; where a later owner record, research conclusion, or rule update supersedes a statement in a preserved business-case document, downstream chain documents follow the current owner records, research conclusions, and rules without editing the business-case documents.

`business_case_revised` reads `business-case.md` and `business-case-critique.md` (in multi-author mode, its author's own business case and every reviewer's critique of it), and is written from `proposal/thesis_business_case.md`: the revision answers each point of the critique.

## Move and link

A document a later stage expands keeps its sibling entries together, the way `dependency-map.md` keeps its subgroup files:

- **Move.** Refined content moves to an entry in the parent document's sibling folder, named for the parent's stem: `dependency-map.md` → `dependency-map/<subgroup>.md`, `milestones.md` → `milestones/<milestone>.md`, `technical-requirements.md` → `technical-requirements/<milestone>.md`. Each sibling folder holds a `README.md` that declares its entries.
- **Link.** The parent's refined section is removed and replaced by a link to its entry, in each document the refinement touches.
- **Ownership.** A linked-out section belongs to its entry. Amend mode and [validate-document](../../../process/roles/document/validate-document.md) keep the link as it stands and treat it as filling its section. An amendment that would change a linked-out section changes nothing in the parent; it is stated as a finding against the entry, for [planning-correction](../../../process/roles/planning/planning-correction.md) in the view that owns the entry.
- **Readers follow the link.** A role whose source is a parent's section reads the entry the section links to.
