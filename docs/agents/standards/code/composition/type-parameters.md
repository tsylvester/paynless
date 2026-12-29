# Type parameters follow dependency (Rust)

Part of [Composition](../composition.md).

Inside algebraic-capability and concrete packages that use generic traits (never on a family port trait, which has zero generic parameters and zero associated types), an item carries **only** the type parameters its value depends on:

- **Family port traits vs. statically dispatched engine and capability traits.** Keep the two trait roles strictly separate:
  - **Family port traits (`IMyFamilyPort`)** are dynamically dispatched (`dyn`-compatible) with zero generic type parameters and zero associated types (see [family-port-acceptance-signatures](family-port-acceptance-signatures.md)).
  - **Statically dispatched compile-time engine and capability traits** (such as `FamilyCatalog` with `ClosedSetId` associated types, or algebraic-capability traits) are resolved at compile time via monomorphization and are never erased behind `dyn`.
- **Depends on one or more type parameters.** Declare the item generic in those parameters; builders obtain defaults through handed parameters or the production bound's operations (see [mocks](../../testing/mocks/builders.md)).
- **Depends on no type parameter.** Declare the value once on a parameter-free item; generic impls reference that item rather than duplicating literals, and parameter-free callers read it without inventing a dummy type argument such as `()`.
