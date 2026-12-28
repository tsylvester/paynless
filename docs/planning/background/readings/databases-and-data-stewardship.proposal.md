<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# databases-and-data-stewardship.proposal.md

**Document:** `docs/background/databases-and-data-stewardship.proposal.md` (whole, lines 1–87)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This is an agent-drafted feature proposal for adding comprehensive database and data-stewardship standards to the harness rules so that any product storing data has a sound model, safe migrations, enforced integrity, known query costs, tested restores, data security (roles, row-level security, tenant isolation, encryption, masked test data), and opt-in data versioning across the full lifecycle. Only the high-level problem framing and scope direction (expanding best-practice coverage to databases, roles, row-level security, data versioning, and database access, not necessarily in one pass) are attributed to the owner; all detailed rules and structure are explicitly marked as the agent's draft and not yet owner statements, with six open research items still unresolved.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-DATABASES-01` | `claim` | The owner names databases as one of two significant weak points in the existing rules that "many, if not most, users will run into, especially unskilled users." | Problem |
| `BG-DATABASES-02` | `claim` | Code can be replaced, but lost or corrupted data often cannot be; the existing rules do not say how to model stored data, control access to it, change its structure safely, keep queries fast as it grows, or recover it after a failure. | Problem |
| `BG-DATABASES-03` | `want` | The owner states that best-practice coverage must expand to databases and data security—including roles, row-level security, data versioning, and database access—though it need not all come in one pass. | Problem |
| `BG-DATABASES-04` | `want` | Any product that stores data should have a sound model, safe migrations, enforced integrity, known query costs, and a restore that has been tried. | Problem |
| `BG-DATABASES-05` | `claim` | Technical requirements templates already include Database Schemas and Data Platform sections, but no existing standards topic defines what a sound one holds. | Existing knowns |
| `BG-DATABASES-06` | `claim` | Existing narrowest-type rules keep persistence types behind their adapter, already shielding the application from the choice of database. | Existing knowns |
| `BG-DATABASES-07` | `claim` | Existing versioned-encodings rules keep every still-presentable version of encoded records readable, but do not cover changing the structure of a live database. | Existing knowns |
| `BG-DATABASES-08` | `claim` | Existing durable-store rules cover keys, custody, and retention for irreversible effects, but ordinary application data has no equivalent rules. | Existing knowns |
| `BG-DATABASES-09` | `claim` | Existing testing rules already allow story tests to run against live services or local instances and port verification to compare an adapter with its live service. | Existing knowns |
| `BG-DATABASES-10` | `design` | Start implementation of database standards with the modeling and migration topics, because a poor model and an unsafe change are the hardest mistakes to undo later. | Proposed solution |
| `BG-DATABASES-11` | `design` | Choose a data store that fits the need, using an ordinary relational database as the default and requiring a stated reason for anything else. | Proposed solution; Coverage across the life cycle (Design) |
| `BG-DATABASES-12` | `design` | Add a modeling topic requiring each fact to be stored once, explicit keys, relationships, required and unique values, exact types for money, time, and identifiers, and database enforcement of invariants alongside code. | Proposed solution; Coverage across the life cycle (Design) |
| `BG-DATABASES-13` | `design` | Add a migration topic requiring every schema change to be a versioned file, tested on a copy with realistic data, and safe while old and new code both run (add, move data, switch over, then remove). | Proposed solution |
| `BG-DATABASES-14` | `limit` | Destructive migration steps must wait for the owner. | Proposed solution |
| `BG-DATABASES-15` | `design` | Add a transaction topic covering what must succeed or fail together, what happens when two people change the same record, and how a retry avoids doing work twice. | Proposed solution |
| `BG-DATABASES-16` | `design` | Add a query topic requiring indexes drawn from the queries the stories make and a check of the query plan for the busiest queries. | Proposed solution |
| `BG-DATABASES-17` | `limit` | Queries must have no unbounded reads and no query per row. | Proposed solution |
| `BG-DATABASES-18` | `design` | Add a stewardship topic covering backups with a stated limit on data and time lost, a restore that is actually tried, retention, and deletion. | Proposed solution |
| `BG-DATABASES-19` | `design` | Require tests against the real database engine covering constraints, migrations on realistic data, simultaneous changes, refused access for each role, and query plans. | Proposed solution; Coverage across the life cycle (Test) |
| `BG-DATABASES-20` | `design` | Use separate database roles for the application, migrations, reporting, backups, and people, each with only the rights it uses. | Data security to cover; Coverage across the life cycle (Design) |
| `BG-DATABASES-21` | `limit` | The application must never connect to the database as an administrator. | Data security to cover |
| `BG-DATABASES-22` | `limit` | Enable row-level security on every table so the database itself refuses rows a user may not see or change, with bypass roles explicitly listed and kept few. | Data security to cover; Coverage across the life cycle (Design) |
| `BG-DATABASES-23` | `limit` | In a multi-tenant product, every tenant-owned record must name its tenant, row-level security must refuse any other tenant's rows, and caches, files, search indexes, and exports must be kept apart in the same way. | Data security to cover; Coverage across the life cycle (Design) |
| `BG-DATABASES-24` | `design` | In a multi-tenant product, whether tenants share tables or have their own schema or database must be a stated choice. | Data security to cover |
| `BG-DATABASES-25` | `design` | Provide column-level limits for fields that fewer people should see than the rest of the row. | Data security to cover |
| `BG-DATABASES-26` | `limit` | The database must not be open to the public internet, connections must be encrypted, and each service must have its own rotated credentials. | Data security to cover |
| `BG-DATABASES-27` | `limit` | Direct access to live data by people must be granted for a reason, expire, and be logged. | Data security to cover |
| `BG-DATABASES-28` | `limit` | Query values must always be passed as parameters and never joined into the query text. | Data security to cover |
| `BG-DATABASES-29` | `limit` | Data and backups must be encrypted at rest, with a stated owner for the keys. | Data security to cover |
| `BG-DATABASES-30` | `limit` | Development and test environments must use made-up or masked data, never a raw copy of real users' records. | Data security to cover |
| `BG-DATABASES-31` | `design` | Treat "data versioning" as four separate rules—schema version (current structure and compatible app versions), record history (prior values, who changed them, and when, where showing or restoring is needed), change conflicts (per-record version preventing silent overwrites), and data set version (reference or seed data released and rolled back with dependent code)—with each product adopting only the ones it needs. | Data versioning to cover; Coverage across the life cycle (Design) |
| `BG-DATABASES-32` | `design` | Plan-stage standards must settle what data is kept, how sensitive it is, who owns it, how much is expected, how long it is kept, and how much loss or downtime is acceptable. | Coverage across the life cycle (Plan) |
| `BG-DATABASES-33` | `design` | Build-stage standards must keep schema and access rules as code in the repo, route database access only through its adapter, and cover transactions and connection limits. | Coverage across the life cycle (Build) |
| `BG-DATABASES-34` | `design` | Release-stage standards must settle migration order, moving existing data in batches, how long tables are locked, running old and new code together, and the way back. | Coverage across the life cycle (Release) |
| `BG-DATABASES-35` | `design` | Operate-stage standards must settle health and slow-query signals, capacity, engine upgrades, routine maintenance, backups, and scheduled restore drills. | Coverage across the life cycle (Operate) |
| `BG-DATABASES-36` | `design` | Change-and-retire standards must settle archiving, deletion that reaches copies and backups, removing unused structure, and closing a database down. | Coverage across the life cycle (Change and retire) |
| `BG-DATABASES-37` | `question` | How do database constraints fit the repo's one-source rule when the code's types state the same fact? | Research items to resolve |
| `BG-DATABASES-38` | `question` | Which package owns the schema and its migrations when several packages store data? | Research items to resolve |
| `BG-DATABASES-39` | `question` | How do ordinary application transactions relate to the existing rules for irreversible effects and sagas? | Research items to resolve |
| `BG-DATABASES-40` | `question` | What is the smallest realistic data set that shows a slow query or an unsafe migration? | Research items to resolve |
| `BG-DATABASES-41` | `question` | Which rules hold for every database, and which need a version for each engine or kind of store? | Research items to resolve |
| `BG-DATABASES-42` | `question` | How are database roles and row-level security generated from, or checked against, the access table? | Research items to resolve |
| `BG-DATABASES-43` | `design` | Keep all database standards together initially because each depends on the same model, with an expected future split into modeling and queries, data security, migrations and versioning, and operations and recovery. | Likely to split |
| `BG-DATABASES-44` | `design` | Boundary with related proposals: identity and access management decides who may read and change each kind of data (which this proposal enforces where the data lives), security and privacy decides which personal data may be kept and why, and delivery and operations runs the migrations and schedules the backups. | Related proposals |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
None. Potential tensions—enforcing invariants in both the database and code (`BG-DATABASES-12`) against the repo's one-source rule, and relational-table rules like row-level security on every table (`BG-DATABASES-22`) alongside non-relational store choices (`BG-DATABASES-11`)—are explicitly framed as open research questions (`BG-DATABASES-37`, `BG-DATABASES-41`).
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- Document header (lines 1–3): drafting date and agent-authorship disclaimer; recorded in the register and gist rather than as product statements.
- `Proposed solution` items 8 and 9: forward pointers to `Data security to cover` and `Data versioning to cover`; their substance is captured in `BG-DATABASES-20` through `BG-DATABASES-31`.
- `Coverage across the life cycle` (`Design` row): repeats items already stated under `Proposed solution`, `Data security to cover`, and `Data versioning to cover` (cited alongside them above).
{{/section:set_aside}}
