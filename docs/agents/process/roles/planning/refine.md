# refine

One role's declaration; the common rules of every declaration are in [roles](../../roles.md).

- **Mode:** [Builder](../../modes/builder.md).
- **Selection:** a milestone with no entry `docs/planning/milestones/<milestone>.md`, every folder of whose Entry milestones has committed module documentation, and, where the milestone consumes measured runtime evidence, every folder producing that evidence is done.
- **Sources:** [families](../../../standards/families.md); [boundaries](../../../standards/structure/boundaries.md); [workplan-structure](../../../standards/structure/workplan-structure.md); `docs/planning/dependency-map/README.md`; the milestone's section in `docs/planning/milestones.md`, the subgroup files that map its clusters, `docs/planning/milestones/README.md` and `docs/planning/technical-requirements/README.md` where they exist, and every document those cite for the milestone's scope; the module documentation of the Entry milestones' folders; and, for downstream milestones consuming prior measurements (such as production plan selection), the measured runtime evidence the dependency map's Runtime sequence produces — every application family, concrete, and plan that a measurement harness drives precedes that harness in milestone dependency order.
- **Product:**
  - the entry `docs/planning/technical-requirements/<milestone>.md`: the file tree of the milestone's scope, with an identifier for each requirement; its line in `docs/planning/technical-requirements/README.md`; and, in `docs/planning/technical-requirements.md`, each section it refines replaced by a link to the entry ([authoring](../../../standards/planning/planning-documents/authoring.md), "Move and link");
  - the subgroup files that map the milestone's clusters, refined in place: source-unit rows, each naming its folder's module path, `Import:` and `Export:` ports, peers' matching ports, Mermaid graphs, and splits by `docs/planning/dependency-map/README.md`;
  - in `docs/planning/dependency-map.md`, the Components rows, the condensation graph, and the Sequencing text;
  - the entry `docs/planning/milestones/<milestone>.md`: the milestone's Scope, naming each source unit by its folder module path; its line in `docs/planning/milestones/README.md`; and, in `docs/planning/milestones.md`, the milestone's section replaced by a link to the entry.
- **Report:** done, or the discovery report.
- **Routes:**
  - done → [frame](frame.md), for each package the milestone's source units need, with the milestone; and the owner queue, one item recording the dependency-map change as a pending [revision-loop](../../../standards/planning/planning-documents/chain.md#the-revision-loop) pass for [orchestrate-planning](../orchestrators/orchestrate-planning.md), which holds no path of the build;
  - a source unit needing a value or requirement that a built folder's declaration or contract lacks → [correction](correction.md), naming that folder and the change;
  - a requirement absent from every source, or two sources in conflict → the owner queue.
