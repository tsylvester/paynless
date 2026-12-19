# Captured primary sources: chat command implementation at one VS Code source revision

## Source identity

- Source: `microsoft/vscode`, `src/vs/workbench/contrib/chat/browser/actions/chatActions.ts`.
- Revision: `99489178` (abbreviated Git revision used by the fetched raw URL).
- Fetched from: https://raw.githubusercontent.com/microsoft/vscode/99489178/src/vs/workbench/contrib/chat/browser/actions/chatActions.ts
- Companion version source: `microsoft/vscode`, `package.json`, same revision.
- Version fetched from: https://raw.githubusercontent.com/microsoft/vscode/99489178/package.json
- Capture scope: command identity, arguments, registration, and query acceptance. Ellipses mark omitted source text. This is implementation evidence at a source revision, not a compatibility promise for every VS Code release or distribution.

The companion `package.json` begins:

```json
{
  "name": "code-oss-dev",
  "version": "1.124.0",
  "distro": "a3cfd833a1e920be078f82f96b69776d2de2149a"
}
```

## Command identity and options

```ts
export const CHAT_OPEN_ACTION_ID = 'workbench.action.chat.open';

export interface IChatViewOpenOptions {
	/**
	 * The query for chat.
	 */
	query: string;
	/**
	 * Whether the query is partial and will await more input from the user.
	 */
	isPartialQuery?: boolean;
	// Additional options omitted.
}
```

The comment above is a capture simplification: the source continues with additional fields rather than containing that `// Additional options omitted.` line. The `query` and `isPartialQuery` declarations and their comments are verbatim.

## Registration and preconditions

```ts
abstract class OpenChatGlobalAction extends Action2 {
	constructor(overrides: Pick<ICommandPaletteOptions, 'keybinding' | 'title' | 'id' | 'menu'>, private readonly mode?: IChatMode) {
		super({
			...overrides,
			icon: Codicon.chatSparkle,
			f1: true,
			category: CHAT_CATEGORY,
			precondition: ContextKeyExpr.and(
				ChatContextKeys.Setup.hidden.negate(),
				ChatContextKeys.Setup.disabledInWorkspace.negate(),
			)
		});
	}
}

class PrimaryOpenChatGlobalAction extends OpenChatGlobalAction {
	constructor() {
		super({
			id: CHAT_OPEN_ACTION_ID,
			title: localize2('openChat', "Open Chat"),
			// Keybinding and menu fields omitted.
		});
	}
}

export function registerChatActions() {
	registerAction2(PrimaryOpenChatGlobalAction);
	// Other mode-specific actions omitted.
}
```

Comments marked "omitted" above are capture annotations, not source lines. The remaining lines reproduce the examined implementation passages.

## Query handling

The examined run method converts a string argument to an options object and obtains the widget as follows:

```ts
opts = typeof opts === 'string' ? { query: opts } : opts;
let chatWidget = widgetService.lastFocusedWidget;
```

The query branch is:

```ts
if (opts?.query) {
	if (opts.isPartialQuery) {
		chatWidget.input.showScrollbarUntilAccept();
		chatWidget.setInput(opts.query);
	} else {
		if (!chatWidget.viewModel) {
			await Event.toPromise(chatWidget.onDidChangeViewModel);
		}
		await waitForDefaultAgent(chatAgentService, chatWidget.input.currentModeKind);
		chatWidget.setInput(opts.query); // wait until the model is restored before setting the input, or it will be cleared when the model is restored
		resp = chatWidget.acceptInput();
	}
}
```

This capture establishes the examined implementation's invocation path only. It does not establish same-session behavior, active-chat identity, hidden-view behavior, or behavior at another VS Code/Copilot version.
