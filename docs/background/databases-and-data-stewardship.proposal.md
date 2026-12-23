# Proposal: databases and data stewardship

Drafted by an agent on 2026-12-23. The owner asked for it to be added as a proposed feature. The details below are the agent's and are not yet the owner's statements, except where the owner is named.

## Problem

The owner names databases as one of two significant weak points in the existing rules, which "many, if not most, users will run into, especially unskilled users."

Code can be replaced, but lost or corrupted data often can't be. The rules don't say how to model stored data, control access to it, change its structure safely, keep queries fast as it grows, or get it back after a failure.

The owner has said that best-practice coverage must expand to databases and data security, including roles, row-level security, data versioning, and database access. It need not all come in one pass. This proposal frames what is known to be needed.

Goal: any product that stores data has a sound model, safe migrations, enforced integrity, known query costs, and a restore that has been tried.

## Existing knowns

1. **A schema is planned but has no standard.** [Technical requirements](../templates/planning/parenthesis_technical_requirements.md) have Database Schemas and Data Platform sections. No standards topic says what a sound one holds.
2. **Persistence types stay behind their adapter** ([narrowest type](../agents/standards/code/types/narrowest-type.md)), so the application is already shielded from the choice of database.
3. **Encoded records are versioned.** [Versioned encodings](../agents/standards/families/versioned-encodings.md) keep every version still presentable readable. They don't cover changing the structure of a live database.
4. **Irreversible effects have a durable store** with keys, custody, and retention ([durable store](../agents/standards/families/irreversible-effects/durable-store.md)). Ordinary application data has no equivalent rules.
5. **Tests can use the real thing.** Story tests run against live services or local instances, and port verification compares an adapter with its live service.

## Proposed solution

**Start with:** the modeling and migration topics, since a poor model and an unsafe change are the hardest mistakes to undo later.

1. **A choice of store that fits the need,** with an ordinary relational database as the default and a stated reason for anything else.
2. **A modeling topic:** each fact stored once, keys, relationships, required and unique values, and money, time, and identifiers in types that keep them exact. Rules that must always hold are enforced by the database as well as the code.
3. **A migration topic:** every change is a versioned file, tried on a copy with realistic data, and safe while old and new code both run (add, move the data, switch over, then remove). Destructive steps wait for the owner.
4. **A transaction topic:** what must succeed or fail together, what happens when two people change the same record, and how a retry avoids doing the work twice.
5. **A query topic:** indexes drawn from the queries the stories make, no unbounded reads, no query per row, and a check of the query plan for the busiest ones.
6. **A stewardship topic:** backups with a stated limit on data and time lost, a restore that is actually tried, retention, and deletion.
7. **Tests against the real engine,** covering constraints, migrations, simultaneous changes, and refused access.
8. **A data security topic,** framed below.
9. **A data versioning topic,** framed below.

## Data security to cover

- **Database roles.** Separate roles for the application, migrations, reporting, backups, and people, each with only the rights it uses. The application never connects as an administrator.
- **Row-level security.** The database itself refuses rows a user may not see or change. It is on for every table, and the roles that bypass it are listed and kept few.
- **Tenant isolation.** In a multi-tenant product, every tenant-owned record names its tenant, and row-level security refuses any other tenant's. Whether tenants share tables or have their own schema or database is a stated choice. Caches, files, search indexes, and exports are kept apart in the same way.
- **Column-level limits** for fields that fewer people should see than the rest of the row.
- **Access paths.** The database isn't open to the public internet. Connections are encrypted, and each service has its own rotated credentials.
- **Access by people.** Direct access to live data is granted for a reason, expires, and is logged.
- **Safe queries.** Values are always passed as parameters and never joined into the query text.
- **Encryption at rest,** including backups, with a stated owner for the keys.
- **Copies of data.** Development and test environments use made-up or masked data, never a raw copy of real users' records.

## Data versioning to cover

"Data versioning" names four different needs. Each gets its own rule, and a product takes only those it needs:

- **Schema version** — which structure the database has now, and which application versions work with it.
- **Record history** — what a record said before, who changed it, and when, where the product must show or restore it.
- **Change conflicts** — a version on each record, so that one person's save can't silently overwrite another's.
- **Data set version** — reference or seed data that is released and rolled back along with the code that depends on it.

## Coverage across the life cycle

| Stage | What the standards need to settle |
| --- | --- |
| Plan | what data is kept, how sensitive it is, who owns it, how much is expected, how long it is kept, and how much loss or downtime is acceptable |
| Design | the choice of store, the model, constraints, roles and row-level security, tenant isolation, and which kinds of versioning apply |
| Build | schema and access rules kept as code in the repo, database access only through its adapter, transactions, and connection limits |
| Test | the real engine, constraints, refused access for each role, simultaneous changes, migrations on realistic data, and query plans |
| Release | migration order, moving existing data in batches, how long tables are locked, old and new code running together, and the way back |
| Operate | health and slow-query signals, capacity, engine upgrades, routine maintenance, backups, and scheduled restore drills |
| Change and retire | archiving, deletion that reaches copies and backups, removing unused structure, and closing a database down |

## Research items to resolve

1. How do database constraints fit the repo's one-source rule when the code's types state the same fact?
2. Which package owns the schema and its migrations when several packages store data?
3. How do ordinary application transactions relate to the existing rules for irreversible effects and sagas?
4. What is the smallest realistic data set that shows a slow query or an unsafe migration?
5. Which rules hold for every database, and which need a version for each engine or kind of store?
6. How are database roles and row-level security generated from, or checked against, the access table?

## Likely to split

When it grows, the natural pieces are modeling and queries, data security, migrations and versioning, and operations and recovery. Until then they stay together, since each depends on the same model.

## Related proposals

- [Identity and access management](identity-and-access-management.proposal.md) decides who may read and change each kind of data. This proposal enforces that where the data lives.
- [Security and privacy](security-and-privacy.proposal.md) decides which personal data may be kept, and why.
- [Delivery and operations](delivery-and-operations.proposal.md) runs the migrations and schedules the backups.
