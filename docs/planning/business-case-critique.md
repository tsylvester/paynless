<!-- Template: antithesis_business_case_critique.md -->
# Executive Summary

`business-case.md` matches the owner's plan in `concept.md` closely. It accurately describes shipping Paynless as one npm package named `paynless` with `npx paynless` commands to install, install locally, update, check, and remove Paynless without losing user files or leaking internal notes (`concept.md`, Concept, `REQ-1` through `REQ-10`; `business-case.md`, Executive Summary, Differentiation & Value Proposition).

The document has no factual errors. However, the owner has now answered all four open questions (`OQ-1` through `OQ-4`) in `concept.md` (`Answers to Document Questions`). The revised business case needs to replace those four open questions with the owner's "Yes" answers and add a few small details from `concept.md`, including naming `US-1` as the main story and citing the existing repo scripts (`concept.md`, Main Story, Constraints, References).

# Fit to Original User Request

`business-case.md` fits the owner's request well and adds no extra features (`concept.md`, Constraints; `business-case.md`).

- **Right users and problems:** It covers both outside developers (in owned and borrowed repos) and the Paynless owner publishing from `main` (`concept.md`, Users and Problem; `business-case.md`, Market Opportunity, User Problem Validation).
- **Full scope coverage:** It accounts for `UC-1` through `UC-6`, `US-1` through `US-6`, `REQ-1` through `REQ-10`, `PREF-1`, and `NG-1` through `NG-5` (`concept.md`; `business-case.md`).
- **Right tone and size:** It keeps the writing short, clear, and simple, matching the `business_case` rule in `Document descriptors.md`.
- **Small framing gap:** It lists `US-1` alongside the other stories without stating that `US-1` (`npx paynless install`) is the owner's main story (`concept.md`, Main Story; `business-case.md`, Executive Summary).

# Strengths

- **Honest about missing facts:** `business-case.md` did not make up market sizes, user quotes, competitor lists, or npm account details. Instead, it asked clear open questions (`OQ-1` through `OQ-4`) that the owner has now answered (`business-case.md`, Market Opportunity, User Problem Validation, Competitive Analysis, Risks & Mitigation; `concept.md`, Answers to Document Questions).
- **Clear file-safety rules:** It clearly explains that shared or edited user files are never overwritten or deleted, clashes go to `docs/owner-queue/`, and `--local` hides all Paynless paths in `.git/info/exclude` (`concept.md`, `REQ-5`, `REQ-6`, `REQ-7`, `REQ-9`; `business-case.md`, Differentiation & Value Proposition, Risks & Mitigation).
- **Respects the bare-minimum build:** It keeps the plan small: one package, Node `22.18+` built-in tools, zero outside runtime packages, no build step, and all existing scripts shipped unchanged (`concept.md`, `REQ-1`, `REQ-2`, Constraints, `NG-5`; `business-case.md`, Executive Summary, SWOT).

# Weaknesses

- **Leaves answered questions open:** `business-case.md` still treats `OQ-1` through `OQ-4` as open, though the owner answered all four in `concept.md` (`business-case.md`, `OQ-1` through `OQ-4`, Next Steps; `concept.md`, Answers to Document Questions).
- **Leaves out how stories connect:** It does not name `US-1` as the main story or show that `US-6` must publish the package first, and that `US-1` or `US-2` leaves behind the local receipt file needed by `US-3`, `US-4`, and `US-5` (`concept.md`, Main Story, User Stories; `business-case.md`, Executive Summary).
- **Built-in product limits:** Users must resolve clashing files by hand via `docs/owner-queue/` (`NG-1`), read plain text output with no menu (`NG-2`), and run git and Node `22.18+` (`concept.md`, `US-1`, Constraints, `NG-1`, `NG-2`; `business-case.md`, SWOT > Weaknesses).

# Opportunities

- **Easy adoption and updates:** Anyone with git and Node `22.18+` can install, update, check, and remove Paynless with `npx paynless` instead of copying or forking the repo (`concept.md`, Concept, `UC-1`, `UC-3`, `UC-4`, `UC-5`, Constraints; `business-case.md`, SWOT > Opportunities).
- **Clean local use on borrowed repos:** `npx paynless install --local` opens Paynless use on repos a developer does not own without dirtying git history (`concept.md`, `UC-2`, `REQ-6`; `business-case.md`, SWOT > Opportunities).
- **Reusing existing repo pieces:** Paynless already includes drop-in setup, skills sync, and owner-queue rules (`.agent/drop-in/install.mts`, `.agent/skills-sync/sync.mts`, `docs/agents/process/orchestration/owner-queue.md`), which the revised business case can cite to show how little new work is needed (`concept.md`, Constraints, References).

# Threats

- **Leaking internal notes on publish:** Building and releasing from the same `main` branch risks shipping Paynless's own notes in `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, or `.agent/worktrees/` unless pack allowlists and checks enforce empty folders (`concept.md`, Users and Problem, `UC-6`, `REQ-3`, `REQ-10`; `business-case.md`, SWOT > Threats).
- **Clashes with shared repo files:** User repos may already have shared agent files with different text, creating manual review items in `docs/owner-queue/` (`concept.md`, `UC-1`, `UC-3`, `REQ-5`, `NG-1`; `business-case.md`, SWOT > Threats).
- **Resolved npm name risk:** `business-case.md` flagged access to the `paynless` npm name (`OQ-4`) as a threat, and the owner has now confirmed ownership of `paynless` on npm (`concept.md`, Answers to Document Questions, `OQ-4`; `business-case.md`, SWOT > Threats).

# Problems

`business-case.md` has no blocking business or scope problems. Its only active document problem is stale question state:

- **Settled owner decisions still appear as open questions:** `business-case.md` asks `OQ-1` through `OQ-4` across `Market Opportunity`, `User Problem Validation`, `Competitive Analysis`, `Risks & Mitigation`, `SWOT > Threats`, and `Next Steps` Step 1, even though `concept.md` (`Answers to Document Questions`) now records the owner's "Yes" answers to all four.

# Obstacles

- **Packing from an active repo (`UC-6`, `REQ-3`, `REQ-10`):** The Paynless repo uses the six working folders (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`) on `main`, yet published packages must create those six folders empty and strip all internal notes (`concept.md`, Users and Problem, `REQ-3`, `REQ-10`; `business-case.md`, User Problem Validation, Risks & Mitigation).
- **Keeping `--local` invisible to git (`UC-2`, `REQ-6`, `REQ-7`, `REQ-9`):** Every managed file, empty folder, receipt file, staged copy, and `docs/owner-queue/` clash entry in `--local` mode must be covered by the managed `.git/info/exclude` block across install, update, and uninstall so zero items show up in git changes (`concept.md`, `US-2`, `REQ-6`, `REQ-7`, `REQ-9`; `business-case.md`, Risks & Mitigation).
- **Tool requirements on user machines (`US-1`, `US-2`, Constraints):** Users need a git repo and Node `22.18+` to run `npx paynless` (`concept.md`, `US-1`, `US-2`, Constraints; `business-case.md`, Market Opportunity, SWOT > Weaknesses).

# Errors

None. `business-case.md` makes no false claims and matches every package name, command, folder name, Node `22.18+` rule, requirement (`REQ-1` through `REQ-10`), preference (`PREF-1`), and non-goal (`NG-1` through `NG-5`) in `concept.md` (`concept.md`; `business-case.md`).

# Omissions

`business-case.md` leaves out a few helpful details from `concept.md`:

- **Main story callout:** Does not state that `US-1` (`npx paynless install`) is the owner's main story (`concept.md`, Main Story; `business-case.md`, Executive Summary).
- **Local receipt and release file list:** Mentions the receipt file only on uninstall, omitting that `install` (`US-1`, `US-2`) creates it, `update` (`US-3`) updates it, and `publish` (`US-6`, `REQ-10`) builds the check-code (`SHA-256`) file list and empty folder list via `prepack` and `postpack` (`concept.md`, `US-1`, `US-2`, `US-3`, `US-6`, `REQ-10`; `business-case.md`, Differentiation & Value Proposition, Risks & Mitigation).
- **Small `verify` and `uninstall` report details:** Leaves out that `verify` reports clean and clashed files alongside changed and missing files (`concept.md`, `UC-4`, `US-4`), and that `uninstall` leaves user content in `docs/` untouched and reports what was kept (`concept.md`, `UC-5`, `US-5`, `REQ-9`; `business-case.md`, Risks & Mitigation).
- **Keep-it-simple build constraint and existing repo links:** Does not mention avoiding multi-package splits or extra code layers (`concept.md`, Constraints), and omits the three existing repo references in `concept.md` (`.agent/drop-in/install.mts`, `.agent/skills-sync/sync.mts`, `docs/agents/process/orchestration/owner-queue.md`) (`concept.md`, References; `business-case.md`, References).

# Discrepancies

- **Open questions vs settled owner answers (`OQ-1` through `OQ-4`):** `business-case.md` lists `OQ-1` through `OQ-4` as open and treats `paynless` npm name ownership as unconfirmed (`business-case.md`, Market Opportunity, User Problem Validation, Competitive Analysis, Risks & Mitigation, SWOT > Threats, Next Steps). `concept.md` (`Answers to Document Questions`) now records "Yes" answers from the owner closing all four questions.
- **"Zero outside packages" vs "zero outside runtime packages":** `Executive Summary` in `business-case.md` says "zero outside packages", while `Differentiation & Value Proposition` and `SWOT > Strengths` say "zero outside runtime packages" (`business-case.md`). `concept.md` (`Constraints`) specifies zero outside *runtime* packages, which should be stated consistently everywhere.

# Areas for Improvement

- **Close `OQ-1` through `OQ-4` with the owner's answers:** Replace all four open questions, the `OQ-4` threat bullet, and `Next Steps` Step 1 with the owner's settled "Yes" answers from `concept.md` (`Answers to Document Questions`).
- **Highlight the main story and how stories connect:** Name `US-1` as the main story and briefly state how `US-6` feeds `US-1` and `US-2`, and how `US-1` and `US-2` leave the local receipt file used by `US-3`, `US-4`, and `US-5` (`concept.md`, Main Story, User Stories).
- **Add missing small facts and repo links:** State "zero outside runtime packages" everywhere, mention avoiding multi-package splits at the repo root (`Constraints`), include the `verify`, `uninstall`, and `prepack`/`postpack` details (`US-4`, `US-5`, `REQ-9`, `REQ-10`), and cite the three existing repo files from `concept.md` (`References`).
- **Remove leftover tech shorthand:** Replace "CLI" in `Additional Content` (`NG-2`) with plain words like "command tool" so every line stays non-technical and easy to read (`Document descriptors.md`, `business_case_revised`; `business-case.md`, Additional Content).

# Feasibility

The project in `business-case.md` is straightforward and practical to build:

- **Small, well-bounded work:** The tool only copies allowlisted files, creates six empty folders, tracks a local receipt and check-code file list, stages clashes in `docs/owner-queue/`, manages one `.git/info/exclude` block in `--local` mode, and packs clean releases from `main` (`concept.md`, `REQ-1` through `REQ-10`; `business-case.md`, Differentiation & Value Proposition).
- **Hard parts ruled out up front:** Skipping auto-merging (`NG-1`), screen menus (`NG-2`), tracking (`NG-3`), separate release branches (`NG-4`), and script rewrites (`NG-5`) keeps the work simple, and `concept.md` needs zero research areas (`concept.md`, `NG-1` through `NG-5`, Research Areas).
- **Ready tools and repo examples:** Node `22.18+` built-in tools handle file copying, check codes, and text blocks without outside runtime packages (`concept.md`, `US-6`, Constraints), and the repo already has `.agent/drop-in/install.mts`, `.agent/skills-sync/sync.mts`, and `docs/agents/process/orchestration/owner-queue.md` (`concept.md`, References).
- **Publishing path cleared:** The owner already owns or has access to the unscoped `paynless` package name on npm (`concept.md`, Answers to Document Questions, `OQ-4`).

# Recommendations

1. **Replace `OQ-1` through `OQ-4` with the owner's confirmed answers:** State in `Market Opportunity`, `User Problem Validation`, `Competitive Analysis`, `Risks & Mitigation`, `SWOT`, and `Next Steps` that working public npm delivery of `US-1` through `US-6` is the whole goal (`OQ-1`), the owner's statements are the full validation basis (`OQ-2`), manual copying and forking are the only alternatives in scope (`OQ-3`), and the owner already controls `paynless` on npm (`OQ-4`) (`concept.md`, Answers to Document Questions).
2. **Call out the main story and story links:** Name `US-1` (`npx paynless install`) as the main story (`concept.md`, Main Story), and note that `US-6` publishes the npm package and file list while `US-1` and `US-2` write the local receipt file that `US-3`, `US-4`, and `US-5` rely on (`concept.md`, User Stories).
3. **Fill in the small command and build details:** Use "zero outside runtime packages" consistently, state that the single root package avoids multi-package splits (`Constraints`), name `prepack` and `postpack` on release packing (`REQ-10`), add clean and clashed files to the `verify` summary (`US-4`), and note that `uninstall` keeps user files in `docs/` safe and reports kept files (`US-5`, `REQ-9`).
4. **Add repo links and keep wording simple:** Cite `.agent/drop-in/install.mts`, `.agent/skills-sync/sync.mts`, and `docs/agents/process/orchestration/owner-queue.md` in `References` (`concept.md`, References), and swap abbreviations like "CLI" for "command tool" (`Document descriptors.md`, `business_case_revised`).

# Notes

- `business-case.md` was written before the owner answered `OQ-1` through `OQ-4` in `concept.md` (`Answers to Document Questions`), and is kept unchanged on disk as the original proposal record.
- With `OQ-1` through `OQ-4` answered and `Research Areas` empty in `concept.md`, no new open questions remain for the business case revision (`concept.md`, Research Areas, Answers to Document Questions).
- `business-case-revised.md` should stay just as short and plain as `business-case.md`, matching the bare-minimum scope in `concept.md` (`Constraints`) and the 6th-grade Plain English rule in `Document descriptors.md` (`business_case_revised`).

# Additional Content

## Settled Owner Answers for Revision

From `business-case.md` (`OQ-1` through `OQ-4`) and `concept.md` (`Answers to Document Questions`):

| Question | Where in `business-case.md` | Settled answer in `concept.md` |
| --- | --- | --- |
| `OQ-1` | Market Opportunity, Next Steps | Yes: public npm access meeting `US-1` through `US-6` is the whole goal, with no user-count, pricing, or adoption goal. |
| `OQ-2` | User Problem Validation, Next Steps | Yes: the owner's statements are the full validation basis, with no outside developer feedback to record. |
| `OQ-3` | Competitive Analysis, Next Steps | Yes: manual file copying and forking the Paynless repo are the only alternatives in scope. |
| `OQ-4` | Risks & Mitigation, SWOT > Threats, Next Steps | Yes: the owner already owns or has access to the unscoped `paynless` name on npm. |

## Sources Reviewed

- [docs/planning/concept.md](concept.md)
- [docs/planning/business-case.md](business-case.md)
- [docs/templates/Document descriptors.md](../templates/Document%20descriptors.md)
- [docs/templates/review/antithesis_business_case_critique.md](../templates/review/antithesis_business_case_critique.md)















