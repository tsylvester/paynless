# Q-CHAT-SUBMISSION — VS Code 1.131.0 session-targeted command

## Capture identity

- Repository: `microsoft/vscode`.
- Commit: `e8db8ed841340908b39db8e1be8da6dc162fa45f` (`package.json` version `1.131.0`).
- Primary files:
  - `src/vs/workbench/contrib/chat/browser/chatSessions/chatSessions.contribution.ts`
  - `src/vs/workbench/contrib/chat/common/model/chatUri.ts`
  - `src/vs/workbench/contrib/chat/common/chatService/chatServiceImpl.ts`
- Fetch URLs:
  - <https://raw.githubusercontent.com/microsoft/vscode/e8db8ed841340908b39db8e1be8da6dc162fa45f/src/vs/workbench/contrib/chat/browser/chatSessions/chatSessions.contribution.ts>
  - <https://raw.githubusercontent.com/microsoft/vscode/e8db8ed841340908b39db8e1be8da6dc162fa45f/src/vs/workbench/contrib/chat/common/model/chatUri.ts>
  - <https://raw.githubusercontent.com/microsoft/vscode/e8db8ed841340908b39db8e1be8da6dc162fa45f/src/vs/workbench/contrib/chat/common/chatService/chatServiceImpl.ts>
- Passages examined: extension-point registration; built-in provider handling; `ChatSessionsService._registerCommands`; `OpenChatSessionAction.run`; `LocalChatSessionUri`; `acquireOrLoadSession` and local restore.
- Evidence level: **reviewed** implementation source. This establishes a command pattern for contributed session types, not its availability or Agent-mode semantics for the built-in local Copilot chat.

## Registration scope and exact command arguments

Source: `chatSessions.contribution.ts`, extension-point handler and `_registerCommands`.

```ts
this._register(extensionPoint.setHandler(extensions => {
	for (const ext of extensions) {
		if (!isProposedApiEnabled(ext.description, 'chatSessionsProvider')) {
			continue;
		}
		if (!Array.isArray(ext.value)) {
			continue;
		}
		for (const contribution of ext.value) {
			this._register(this.registerContribution(contribution, ext.description));
		}
	}
}));

const builtinSessionProviders = [AgentSessionProviders.Local];
const contributedSessionProviders = observableFromEvent(
	this.onDidChangeAvailability,
	() => Array.from(this._contributions.keys()).filter(key => this._contributionDisposables.has(key)),
).recomputeInitiallyAndOnChange(this._store);

// ... autorun registration of in-place actions for built-in and contributed providers elided ...

private _registerCommands(contribution: IChatSessionsExtensionPoint): IDisposable {
	return combinedDisposable(
		registerAction2(class OpenChatSessionAction extends Action2 {
			constructor() {
				super({
					id: `workbench.action.chat.openSessionWithPrompt.${contribution.type}`,
					title: localize2('interactiveSession.openSessionWithPrompt', "New {0} with Prompt", contribution.displayName),
					category: CHAT_CATEGORY,
					icon: Codicon.plus,
					f1: false,
					precondition: ChatContextKeys.enabled
				});
			}

			async run(accessor: ServicesAccessor, chatOptions?: { resource: UriComponents; prompt: string; attachedContext?: IChatRequestVariableEntry[] }): Promise<void> {
				const chatService = accessor.get(IChatService);
				const customizationHarnessService = accessor.get(ICustomizationHarnessService);
				const toolsService = accessor.get(ILanguageModelToolsService);
				const { type } = contribution;

				if (chatOptions) {
					let attachedContext = chatOptions.attachedContext;
					const sessionResource = URI.revive(chatOptions.resource);
					const ref = await chatService.acquireOrLoadSession(sessionResource, ChatAgentLocation.Chat, CancellationToken.None, 'ChatSessionsContribution#sendPrompt');
					try {
						const promptFile = await resolvePromptSlashCommand(chatOptions.prompt, sessionResource, customizationHarnessService, toolsService);
						if (promptFile) {
							attachedContext = [promptFile, ...(attachedContext ?? [])];
						}

						const result = await chatService.sendRequest(sessionResource, chatOptions.prompt, { agentIdSilent: type, attachedContext });
						if (result.kind === 'queued') {
							await result.deferred;
						} else if (result.kind === 'sent') {
							await result.data.responseCompletePromise;
						}
					} finally {
						ref?.dispose();
					}
				}
			}
		}),
		// ... separate new-session-editor action elided ...
	);
}
```

Source claim: the command ID is parameterized by a registered contribution type. Its argument is a URI-shaped `resource`, a `prompt`, and optional `attachedContext`. It revives the resource, acquires or loads that session, then sends to the same `sessionResource`. It has no `mode` argument in this signature and supplies only `agentIdSilent` and attachments in the shown send options. The command waits for a queued request or for the sent response to complete. With no `chatOptions`, this action does nothing.

## Built-in local is not a contribution entry

Source: `chatSessions.contribution.ts`, `_isContributionAvailableForType` documentation and lookup.

```ts
/**
 * Type-keyed companion to {@link _isContributionAvailable}. Resolves the
 * session type (including alternative ids) to its contribution and reports
 * whether that contribution is currently enabled by its `when` clause.
 *
 * Session types with no contribution entry (e.g. the built-in `local`
 * provider, or item controllers registered without a matching contribution)
 * are treated as available, since there is no `when` clause gating them.
 */
private _isContributionAvailableForType(sessionType: string): boolean {
	const primaryType = this._contributions.has(sessionType) ? sessionType : this._alternativeIdMap.get(sessionType);
	const contribution = primaryType ? this._contributions.get(primaryType)?.contribution : undefined;
	return !contribution || this._isContributionAvailable(contribution);
}
```

Source claim: built-in `local` is expressly an example of a session type with no contribution entry. Therefore the contribution-driven registration above does not, by itself, establish that `workbench.action.chat.openSessionWithPrompt.local` exists. A separate registration would need to be shown or observed at runtime.

## Local resource identity and restore

Source: `chatUri.ts`.

```ts
export namespace LocalChatSessionUri {
	export const scheme = Schemas.vscodeLocalChatSession;

	export function forSession(sessionId: string): URI {
		const encodedId = encodeBase64(VSBuffer.wrap(new TextEncoder().encode(sessionId)), false, true);
		return URI.from({ scheme, authority: localChatSessionType, path: '/' + encodedId });
	}

	export function parseLocalSessionId(resource: URI): string | undefined {
		const parsed = parse(resource);
		return parsed?.chatSessionType === localChatSessionType ? parsed.sessionId : undefined;
	}
}
```

Source: `chatServiceImpl.ts`, body of `acquireOrLoadSession` (signature omitted).

```ts
if (LocalChatSessionUri.isLocalSession(sessionResource)) {
	return this.acquireOrRestoreLocalSession(sessionResource, debugOwner);
} else {
	return this.loadRemoteSession(sessionResource, location, token, debugOwner);
}
```

Source claim: a local chat is addressed by a URI whose authority is `local` and whose path is the base64url-encoded session ID, not by the bare ID. The load method distinguishes local restore from remote/provider loading. This does not establish that a hook's `sessionId` is the same ID; that mapping is outside this capture.
