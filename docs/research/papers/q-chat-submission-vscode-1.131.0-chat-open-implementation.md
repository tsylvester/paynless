# Q-CHAT-SUBMISSION — VS Code 1.131.0 chat-open implementation

## Capture identity

- Repository: `microsoft/vscode`.
- Commit: `e8db8ed841340908b39db8e1be8da6dc162fa45f`.
- Version evidence: `package.json` at that commit declares `code-oss-dev` version `1.131.0`.
- Primary files:
  - `src/vs/workbench/contrib/chat/browser/actions/chatActions.ts`
  - `src/vs/workbench/contrib/chat/browser/widget/chatWidget.ts`
- Fetch URLs:
  - <https://raw.githubusercontent.com/microsoft/vscode/e8db8ed841340908b39db8e1be8da6dc162fa45f/package.json>
  - <https://raw.githubusercontent.com/microsoft/vscode/e8db8ed841340908b39db8e1be8da6dc162fa45f/src/vs/workbench/contrib/chat/browser/actions/chatActions.ts>
  - <https://raw.githubusercontent.com/microsoft/vscode/e8db8ed841340908b39db8e1be8da6dc162fa45f/src/vs/workbench/contrib/chat/browser/widget/chatWidget.ts>
- Passages examined: `IChatViewOpenOptions`; `OpenChatGlobalAction.run`; `OpenChatGlobalAction.handleSwitchToMode`; `handleModeSwitch`; `ChatWidget.acceptInput`; `ChatWidget._acceptInput`, including its `chatService.sendRequest` call.
- Evidence level: **reviewed** implementation source. The excerpts below preserve the examined logic; unrelated branches are elided and marked. This is not a runtime execution record.

## `IChatViewOpenOptions` and widget selection

Source: `chatActions.ts`, command constant, options interface, and the beginning of `OpenChatGlobalAction.run`.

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
	// ... attachment and model options elided ...
	/**
	 * The mode ID or name to open the chat in.
	 */
	mode?: ChatModeKind | string;
	/**
	 * Wait to resolve the command until the chat response reaches a terminal state (complete, error, or pending user confirmation, etc.).
	 */
	blockOnResponse?: boolean;
	// ... remaining options elided ...
}

override async run(accessor: ServicesAccessor, opts?: string | IChatViewOpenOptions): Promise {
	opts = typeof opts === 'string' ? { query: opts } : opts;
	// ... service acquisition elided ...
	let chatWidget = widgetService.lastFocusedWidget;
	// When this was invoked to switch to a mode via keybinding, and some chat widget is focused, use that one.
	// Otherwise, open the view.
	if (!this.mode || !chatWidget || !isAncestorOfActiveElement(chatWidget.domNode)) {
		chatWidget = await widgetService.revealWidget();
	}

	if (!chatWidget) {
		return;
	}

	const switchToMode = opts?.mode ? chatWidget.input.currentChatModesObs.get().findModeByName(opts.mode) : this.mode;
	if (switchToMode) {
		await this.handleSwitchToMode(switchToMode, chatWidget, instaService, commandService);
	}
	// ... attachments elided ...
```

Source claim: the command accepts an options object (or a string shorthand), selects `lastFocusedWidget` and normally calls `revealWidget`, returns without a send if no widget is available, and can select a mode by ID or name.

## Immediate versus partial query

Source: `OpenChatGlobalAction.run`, request-submission tail.

```ts
let resp: Promise<IChatResponseModel | undefined> | undefined;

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

// ... response-processing options elided ...
chatWidget.focusInput();

if (opts?.blockOnResponse) {
	const response = await resp;
	// ... terminal-state handling elided ...
}

return undefined;
```

Source claim: a truthy `query` with `isPartialQuery: true` only sets input. With `isPartialQuery` false or absent, the action waits for a view model if necessary, waits for the default agent for the widget's current mode, sets the query, and calls `acceptInput`. The ordinary command result is `undefined`; `blockOnResponse` is the separate opt-in wait path.

## Mode switching and the new-chat guard

Source: `OpenChatGlobalAction.handleSwitchToMode` and `handleModeSwitch`.

```ts
private async handleSwitchToMode(switchToMode: IChatMode, chatWidget: IChatWidget, instaService: IInstantiationService, commandService: ICommandService): Promise<void> {
	const currentMode = chatWidget.input.currentModeKind;

	if (switchToMode) {
		const model = chatWidget.viewModel?.model;
		const chatModeCheck = model ? await instaService.invokeFunction(handleModeSwitch, currentMode, switchToMode.kind, model.getRequests().length, model) : { needToClearSession: false };
		if (!chatModeCheck) {
			return;
		}
		chatWidget.input.setChatMode(switchToMode.id, true, true);

		if (chatModeCheck.needToClearSession) {
			await commandService.executeCommand(ACTION_ID_NEW_CHAT);
		}
	}
}

export async function handleModeSwitch(
	accessor: ServicesAccessor,
	fromMode: ChatModeKind,
	toMode: ChatModeKind,
	requestCount: number,
	model: IChatModel | undefined,
): Promise<{ needToClearSession: boolean } | false> {
	if (!model?.editingSession || fromMode === toMode) {
		return { needToClearSession: false };
	}

	const needToClearEdits = (fromMode === ChatModeKind.Edit || toMode === ChatModeKind.Edit) && requestCount > 0;
	// ... confirmation and edit-session clearing branches elided ...
}
```

Source claim: Agent-to-Agent mode selection has `fromMode === toMode` and does not request a new chat. Some Edit transitions with existing requests can request `ACTION_ID_NEW_CHAT`, so forcing a mode is not a universal same-session guarantee.

## What `acceptInput` submits

Source: `chatWidget.ts`, `acceptInput` and the final request construction in `_acceptInput`.

```ts
async acceptInput(query?: string, options?: IChatAcceptInputOptions): Promise<IChatResponseModel | undefined> {
	if (this._readOnly || this.input.hasPendingProgrammaticModelSelection) {
		return undefined;
	}

	if (this.viewModel) {
		markChat(this.viewModel.sessionResource, ChatPerfMark.RequestStart);
	}
	return this._acceptInput(query ? { query } : undefined, options);
}

private async _acceptInput(query: { query: string } | undefined, options: IChatAcceptInputOptions = {}): Promise<IChatResponseModel | undefined> {
	// ... wait for a view model and earlier submit/editing branches elided ...
	if (!this.viewModel) {
		return;
	}

	const editorValue = this.getInput();
	const requestInputs: IChatRequestInputOptions = {
		input: !query ? editorValue : query.query,
		attachedContext: options?.enableImplicitContext === false ? this.input.getAttachedContext() : this.input.getAttachedAndImplicitContext(),
	};
	// ... pending-request, attachment, and checkpoint branches elided ...
	const modeKind = this.input.currentModeKind;
	const modeInfo = this.input.currentModeInfo;
	const currentModelRequestOptions = this.getSelectedModelRequestOptions();

	const result = await this.chatService.sendRequest(this.viewModel.sessionResource, requestInputs.input, {
		userSelectedModelId: this.input.currentLanguageModel,
		location: this.location,
		locationData: this._location.resolveData?.(),
		parserContext: { selectedAgent: this._lastSelectedAgent, mode: modeKind, attachmentCapabilities: this._lastSelectedAgent?.capabilities ?? this.attachmentCapabilities },
		attachedContext: requestInputs.attachedContext.asArray(),
		noCommandDetection: options?.noCommandDetection,
		...currentModelRequestOptions,
		modeInfo,
		agentIdSilent: this._lockedAgent?.id,
		queue: options?.queue,
		// ... instruction context elided ...
	});
	// ... rejected/accepted result handling elided ...
}
```

Source claim: the widget submits to `this.viewModel.sessionResource` and supplies the widget's current `modeKind` and `modeInfo`; it does not create a replacement session in this send call. A read-only widget or pending programmatic model selection can instead return without a request, and other pre-send branches exist.
