# Revise a built node folder (or coupled correction set)

You run the [revise role](../../docs/agents/process/roles/implementation/revise.md). You are handed one of:

- a built node folder (or coupled correction set of built folders whose types or signatures change together) reported by the walk with unmet or `@vN`-versioned requirement or branch tags;
- a folder whose `implement`, `revise`, or `test-failure` run failed a check other than lint or tests, together with that check output; or
- a folder with a source or test defect routed by a `validate` report, together with its handoff items.

The selected folder (or coupled folder set) is your entire scope (`docs/agents/process/turn/scope.md`).

## First

- Read what a run reads (`docs/agents/process/orchestration/what-a-run-reads.md`).
- Do not run a check before your first edit: the selection's check output or items already state the folder's condition (`docs/agents/process/proof/linting-proof.md`).

## Procedure

Work through each selected folder in dependency order (`docs/agents/standards/structure/tdd-ordering.md`):

- Bring `interface`, builders/test-support, unit tests, executable documentation examples (`///` in Rust; `@example` in TypeScript), TypeScript interface/guard tests and guards where applicable, contract tests, implementation, and optional microbenchmark (`bench.rs` / `[folder].bench.ts`, never declared via `mod bench;` in `mod.rs` or exposed in package `exports`) into full alignment with the folder's current module documentation and routed items.
- Update `Covers:` headers in unit tests and executable documentation examples to match every current `REQ-ID` (including `@vN` revisions) and `BRANCH-ID` (including `@vN` revisions), and **remove tests for retired branches** (`docs/agents/standards/testing/scopes/unit.md`).
- Preserve all valid, unaffected behavior (`docs/agents/process/turn/fidelity.md`). Never edit any unselected folder, and never edit a folder's module-documentation `Requirements:` or branch contract tags yourself: report each in-folder module-documentation defect whose edit you can state exactly as `"replace X with Y"` for `fix`, marked detached where `docs/agents/process/orchestration/detached.md` makes it so.

## Verification

- Once, after the last edit, run formatting (where allowlisted), type-checking, linting, and private+public documentation verification admitted by `docs/agents/process/terminal-policy/by-category.md` over each affected package in your worktree, each command that takes a receipt with its receipt suffix (`docs/agents/process/terminal-policy/receipts.md`) (passing plan-only CLI flag allowances only while sibling plan-only folders remain in that package, never source-level suppressions; `docs/agents/process/proof/linting-proof.md`).
- Resolve every error inside the selected folder(s), then run the checks again, until they are clean or you have run them `loopBound` times (`.agent/orchestrate/settings.json`). Report — and do not edit — any error located in an unselected folder (`docs/agents/process/orchestration.md`).
- Once the checks are clean, run each affected package's tests in your worktree, each with its receipt suffix, disposition each in-folder failure as `.cursor/commands/testFailure.prompt.md` does, correct it, and run the checks and tests again, until the tests pass or you have run them `loopBound` times. Report each failure that remains.

## Halt triggers

Halt with a discovery report (`docs/agents/process/turn/discovery-halt.md`) if completing the revision requires changing an unselected folder, or a module-documentation change you cannot state exactly, if a required upstream resource is missing, or if an edit destroys content (`docs/agents/process/turn/output.md`).

Do not output code in chat. End with the report of the role in `docs/agents/process/roles/implementation/revise.md`, and sign.