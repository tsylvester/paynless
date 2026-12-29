/**
 * @module pathClassTypes
 * Leaf closed-set path classification types and runtime type guards for the
 * four-class Paynless repository path taxonomy (`Class A` Managed Shared,
 * `Class B` Managed Fragment / Seed-Once, `Class C` Repo-Local Only, and
 * `Class D` Paynless-Internal Excluded). Declares the closed set of mutually
 * exclusive path classes, the evaluation context distinguishing `Paynless`
 * staging from consumer repositories for deterministic precedence over
 * mixed-class directory prefixes (`CF-01`: `.agent/orchestrate/**`,
 * `.agent/terminal-guard/**`, `.agent/nextest-measure/**`, and
 * `docs/planning/**`), and the closed-set classification result types proving
 * every normalized repo-relative path belongs to exactly one class. Holds only
 * types and their runtime type guards (no domain function; proves its
 * requirement tag through executable documentation examples and tagged
 * in-folder tests).
 *
 * Folder dependencies: none.
 *
 * Requirements:
 * - `REQ-M1-TAX-01`
 */
