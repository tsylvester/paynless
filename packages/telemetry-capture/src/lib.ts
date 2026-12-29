/**
 * @packageDocumentation
 * Test-support package `@paynless/telemetry-capture`.
 *
 * Owns the bounded, armed in-memory telemetry capture, observer interface, and
 * timestamped adapter telemetry span and event types for proving required
 * adapter and entrypoint instrumentation in `node --test`.
 *
 * Depends on zero workspace packages and zero runtime third-party packages.
 * Consumers depend on it strictly through `devDependencies` or `/test-support`
 * subpath exports; production code never imports this package.
 */
