# The chain

Part of [Planning documents](../planning-documents.md).

The chain is the order of the descriptors in `docs/templates/Document descriptors.md`, with these placements:

- The comparison vector, the pairwise syntheses, and the document syntheses run **only** in multi-author mode ([authors](authors.md)): when two or more authors are configured, the comparison vector follows the review-stage documents, `business_case_revised` follows the comparison vector, the pairwise syntheses follow `business_case_revised`, and the document syntheses precede `product_requirements`; in single-author mode they are omitted.
- `business_case_revised` opens the synthesis group. Its author reads `business-case.md` and `business-case-critique.md` and writes, from the business case's own template, a revision that answers each point of the critique.
- `business_case` (`business-case.md`), `business_case_critique` (`business-case-critique.md`), and `business_case_revised` (`business-case-revised.md`) are authored once and **preserved as-is** during all later revision passes.
- `dependency_map` is authored twice: at its descriptor position as the presumptive map, and again after `milestone_schema` as the regenerated map that [refine](../../../process/roles/planning/refine.md) expands. Both write the same output, `dependency-map.md` with its subgroup files.

## The revision loop

The chain runs one way, with one back-edge:

- The **revision loop** is the run of chain documents from the presumptive `dependency_map` through `milestone_schema`, closed by the regenerated `dependency_map`. Its preserved documents (`business_case_revised`) are outside it.
- The regenerated `dependency_map` is the loop's only back-edge: it feeds the presumptive position, so the loop documents that read the dependency map are revised by it as planning develops. That feedback is intentional.
- No other document revises an earlier one. A document before the loop is changed only by its own amendment on an upstream change.
- The [document walk](document-walk.md) runs the loop in passes and stops it when it settles.

## Documents

Each chain document has one template, under `docs/templates/`, and one output:

| Document | Template | Output |
| --- | --- | --- |
| `business_case` | `proposal/thesis_business_case.md` | `business-case.md` |
| `feature_spec` | `proposal/thesis_feature_spec.md` | `feature-spec.md` |
| `success_metrics` | `proposal/thesis_success_metrics.md` | `success-metrics.md` |
| `technical_approach` | `proposal/thesis_technical_approach.md` | `technical-approach.md` |
| `business_case_critique` | `review/antithesis_business_case_critique.md` | `business-case-critique.md` |
| `dependency_map`, presumptive | `review/antithesis_dependency_map.md` | `dependency-map.md` and the subgroup files `docs/planning/dependency-map/README.md` declares |
| `non_functional_requirements` | `review/antithesis_non_functional_requirements.md` | `non-functional-requirements.md` |
| `risk_register` | `review/antithesis_risk_register.md` | `risk-register.md` |
| `technical_feasibility_assessment` | `review/antithesis_feasibility_assessment.md` | `technical-feasibility.md` |
| comparison vector *(multi-author only)* | `review/antithesis_comparison_vector.json` | `comparison-vector.json` |
| `business_case_revised` | `proposal/thesis_business_case.md` | `business-case-revised.md` |
| pairwise synthesis, per proposal document *(multi-author only)* | `refinement/synthesis_pairwise_<document>.json` | `synthesis-pairwise-<output stem>.json` |
| document synthesis, per proposal document *(multi-author only)* | `refinement/synthesis_document_<document>.json` | `synthesis/<output stem>.json` |
| `product_requirements` | `refinement/synthesis_product_requirements.md` | `product-requirements.md` |
| `system_architecture` | `refinement/synthesis_system_architecture.md` | `system-architecture.md` |
| `tech_stack` | `refinement/synthesis_tech_stack.md` | `tech-stack.md` |
| `technical_requirements` | `planning/parenthesis_technical_requirements.md` | `technical-requirements.md` and the entries `docs/planning/technical-requirements/README.md` declares |
| `master_plan` | `planning/parenthesis_master_plan.md` | `master-plan.md` |
| `milestone_schema` | `planning/parenthesis_milestone_schema.md` | `milestones.md` and the entries `docs/planning/milestones/README.md` declares |
| `dependency_map`, regenerated | `review/antithesis_dependency_map.md` | `dependency-map.md` and the subgroup files `docs/planning/dependency-map/README.md` declares |

A sibling folder (`dependency-map/`, `technical-requirements/`, `milestones/`) holds the entries its parent document links to, as [authoring](authoring.md) ("Move and link") states.
