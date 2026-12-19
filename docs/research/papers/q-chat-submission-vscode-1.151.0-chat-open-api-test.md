# Q-CHAT-SUBMISSION — VS Code 1.151.0 chat-open API test and versions

## Capture identity

- Repository: `microsoft/vscode`.
- Stable build commit: `b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97`.
- Root `package.json`: `code-oss-dev` version `1.151.0`.
- Built-in `extensions/copilot/package.json`: `copilot-chat` version `0.79.0`, engine `^1.151.0`.
- Primary files:
  - `package.json`
  - `extensions/copilot/package.json`
  - `extensions/vscode-api-tests/src/singlefolder-tests/chat.test.ts`
  - `src/vs/workbench/contrib/chat/browser/chat.ts`
- Fetch URLs use the same commit prefix, `https://raw.githubusercontent.com/microsoft/vscode/b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97/`, followed by each path above.
- Passages examined: version fields; the `participant and slash command history` and `isolated participant history` tests; skipped `blockOnResponse` tests; `IChatWidgetService.lastFocusedWidget` and `revealWidget` documentation.
- Evidence level: **reviewed** checked-in test and interface source. No test was executed for this research. The suite itself says it became flaky with built-in Copilot, and the `blockOnResponse` tests are skipped.

## Version passages

Root `package.json`:

```json
{
  "name": "code-oss-dev",
  "version": "1.151.0"
}
```

`extensions/copilot/package.json`:

```json
{
  "name": "copilot-chat",
  "displayName": "GitHub Copilot",
  "version": "0.79.0",
  "engines": {
    "vscode": "^1.151.0"
  }
}
```

## Checked-in demonstration: two submissions retain history

Source: `chat.test.ts`, test `participant and slash command history`.

```ts
// Chat participants are a Local-harness feature, but the panel defaults to
// Agent Host Copilot when the agent host is enabled. `newLocalChat` opens the
// view directly into a Local session (from cold), so these tests run it first.
test('participant and slash command history', async () => {
	const onRequest = setupParticipant();
	await commands.executeCommand('workbench.action.chat.newLocalChat');
	commands.executeCommand('workbench.action.chat.open', { query: '@participant /hello friend' });

	const deferred = new DeferredPromise<void>();
	let i = 0;
	disposables.push(onRequest(request => {
		try {
			if (i === 0) {
				assert.deepStrictEqual(request.request.command, 'hello');
				assert.strictEqual(request.request.prompt, 'friend');
				i++;
				setTimeout(() => {
					commands.executeCommand('workbench.action.chat.open', { query: '@participant /hello friend' });
				}, 0);
			} else {
				assert.strictEqual(request.context.history.length, 2);
				assert.strictEqual(request.context.history[0].participant, 'api-test.participant');
				assert.strictEqual(request.context.history[0].command, 'hello');
				assert.ok(request.context.history[0] instanceof ChatRequestTurn && request.context.history[0] instanceof ChatRequestTurn2);
				deferred.complete();
			}
		} catch (e) {
			deferred.error(e);
		}
	}));

	await deferred.p;
});
```

Source claim: the test deliberately opens a Local chat, invokes `workbench.action.chat.open` with only `query` (leaving `isPartialQuery` at its default), and invokes it again after the first participant request. The second request is expected to have two history entries and the first participant/command in history. This is a checked-in demonstration of immediate submission into retained local conversation history, not a Gemini or Agent-mode runtime demonstration.

## Additional same-conversation history check

Source: `chat.test.ts`, test `isolated participant history`.

```ts
await commands.executeCommand('workbench.action.chat.newLocalChat');
commands.executeCommand('workbench.action.chat.open', { query: '@participant hi' });
await asPromise(onRequest);

setTimeout(() => {
	commands.executeCommand('workbench.action.chat.open', { query: '@participant2 hi' });
}, 0);
const request2 = await asPromise(onRequest2);
assert.strictEqual(request2.context.history.length, 0);

setTimeout(() => {
	commands.executeCommand('workbench.action.chat.open', { query: '@participant2 hi' });
}, 0);
const request3 = await asPromise(onRequest2);
assert.strictEqual(request3.context.history.length, 2); // request + response = 2
```

Source claim: the second participant first sees no history and then sees its own prior request/response after another `chat.open` call. This reinforces retained conversation history but does not inspect a session resource directly.

## Widget destination and hidden-view behavior

Source: `chat.ts`, `IChatWidgetService` documentation.

```ts
/**
 * Returns the most recently focused widget if any.
 *
 * ⚠️ Consider carefully if this is appropriate for your use case. If you
 * can know what session you're interacting with, prefer {@link getWidgetBySessionResource}
 * or similar methods to work nicely with multiple chat widgets.
 */
readonly lastFocusedWidget: IChatWidget | undefined;

/**
 * Reveals the widget of a registered {@link IChatWidgetRevealer}, else the last active widget, or creates a new chat if
 * necessary.
 */
revealWidget(preserveFocus?: boolean): Promise<IChatWidget | undefined>;

/** Opens or reveals a session, retaining its model while moving it between widgets. */
openSession(sessionResource: URI, target?: typeof ChatViewPaneTarget, options?: IChatEditorOptions, token?: CancellationToken): Promise<IChatWidget | undefined>;
```

Source claim: `lastFocusedWidget` is only the most recently focused widget and carries an explicit multiple-widget warning. `revealWidget` can reveal the last active widget or create a new chat. The internal widget service has a resource-targeted `openSession`, but this interface is workbench-internal, not a typed public extension API.

## Non-blocking result tests are skipped

Source: `chat.test.ts`.

```ts
// fixme(rwoll): workbench.action.chat.open.blockOnResponse tests are flaking in CI:
//               * https://github.com/microsoft/vscode/issues/263572
//               * https://github.com/microsoft/vscode/issues/263575
test.skip('workbench.action.chat.open.blockOnResponse defaults to non-blocking for backwards compatibility', async () => {
	// ... setup elided ...
	await commands.executeCommand('workbench.action.chat.newChat');
	const result = await commands.executeCommand('workbench.action.chat.open', { query: 'hello' });
	assert.strictEqual(result, undefined);
});
```

Source claim: the skipped test encodes the intended default non-blocking/`undefined` result, but supplies no passing runtime evidence for that behavior in this capture.
