# Q-CHAT-SUBMISSION — Copilot Monitor 2.1.0 session composition

## Capture identity

- Repository: `nanoleft-gh/copilot-monitor` (independent project, not Microsoft/GitHub).
- Tag: `extension-v2.1.0`.
- Extension manifest: `nanoleft.githubcopilot-monitor` version `2.1.0`, engine `^1.125.0`, dependency `GitHub.copilot-chat`, and no `enabledApiProposals` field.
- Primary files:
  - `extension/src/chatBridge.ts`
  - `extension/package.json`
  - `README.md`
  - `extension/src/test/chatBridge.test.ts`
- Fetch URLs use `https://raw.githubusercontent.com/nanoleft-gh/copilot-monitor/extension-v2.1.0/` followed by each path above.
- Passages examined: `buildLocalSessionResource`; `sendPrompt`; `focusChatSession`; `hasVoiceSessionBridge`; `readVoiceCurrentSession`; manifest; README's manual same-panel check; the unit test file.
- Evidence level: **reviewed** implementation and project-owned manual-check instructions. The unit test does not test `sendPrompt`; no independent run or project test-result artifact was examined.

## Conditional targeted command and active-chat fallback

Source: `chatBridge.ts`.

```ts
const localChatSessionScheme = 'vscode-chat-session';
const localChatSessionAuthority = 'local';
const targetedPromptCommand = 'workbench.action.chat.openSessionWithPrompt.local';
const activeChatOpenCommand = 'workbench.action.chat.open';
const internalSwitchSessionCommand = '_chat.voice.switchToSession';
const getCurrentSessionCommand = '_chat.voice.getCurrentSession';

export function buildLocalSessionResource(sessionId: string): vscode.Uri {
	const encoded = Buffer.from(sessionId, 'utf8').toString('base64url');
	return vscode.Uri.from({
		scheme: localChatSessionScheme,
		authority: localChatSessionAuthority,
		path: `/${encoded}`,
	});
}

export async function sendPrompt(resource: vscode.Uri, prompt: string): Promise<void> {
	const commands = await vscode.commands.getCommands(true);

	if (commands.includes(targetedPromptCommand)) {
		await vscode.commands.executeCommand(targetedPromptCommand, { resource, prompt });
		return;
	}

	if (commands.includes(activeChatOpenCommand)) {
		await focusChatSession(resource, commands);
		await vscode.commands.executeCommand(activeChatOpenCommand, { query: prompt });
		return;
	}

	throw new Error('No available VS Code command to send a Copilot chat prompt.');
}
```

Source claim: this extension does not assume the local targeted command exists. It enumerates all commands, uses `openSessionWithPrompt.local` only when present, and otherwise activates the intended session before calling `chat.open` with a query. Its local URI construction agrees with VS Code's scheme/authority/base64url shape. The source alone does not show which branch ran in any particular VS Code build.

## Activation and confirmation used by the fallback

Source: `chatBridge.ts`, `focusChatSession` and voice-bridge helpers.

```ts
export async function focusChatSession(resource: vscode.Uri, availableCommands?: readonly string[]): Promise<void> {
	const commands = availableCommands ?? await vscode.commands.getCommands(true);
	if (commands.includes(internalSwitchSessionCommand)) {
		const expectedResource = resource.toString();
		const switched = await vscode.commands.executeCommand<boolean>(
			internalSwitchSessionCommand,
			expectedResource,
		);
		if (switched) {
			if (!commands.includes(getCurrentSessionCommand)) {return;}
			for (let attempt = 0; attempt < 40; attempt++) {
				const activeResource = await vscode.commands.executeCommand<string | undefined>(getCurrentSessionCommand);
				if (activeResource === expectedResource) {return;}
				await new Promise(resolve => setTimeout(resolve, 25));
			}
		}
	}

	if (commands.includes(openSessionInEditorCommand)) {
		await openChatSessionInEditor(resource);
		if (commands.includes(moveChatEditorToSidebarCommand)) {
			await vscode.commands.executeCommand(moveChatEditorToSidebarCommand);
		}
		return;
	}

	throw new Error('No available VS Code command can activate the selected Copilot chat session.');
}

/** The `_chat.voice.*` bridge exists only while `agents.voice.enabled` is on. */
export async function hasVoiceSessionBridge(): Promise<boolean> {
	const commands = await vscode.commands.getCommands(true);
	return commands.includes(getCurrentSessionCommand) && commands.includes(internalSwitchSessionCommand);
}
```

Source claim: the fallback tries an internal voice command to switch the panel and polls a second internal command for equality with the expected resource. If that path is unavailable or does not confirm, it can open the session as an editor and move it to the sidebar; otherwise it throws. The voice bridge is conditional on `agents.voice.enabled`. This is a concrete third-party composition, not a Microsoft-supported session-safety contract.

## Project-owned manual check and missing automated proof

Source: `README.md`, Run From Source.

```md
Requirements:

- VS Code 1.128 or newer
- Node.js 22 or newer
- GitHub Copilot extension

Press `F5` to open the Extension Development Host. In that window:

1. Open the GitHub Copilot Chat panel and start or continue a local chat.
2. Run `Copilot Monitor: Open Dashboard`.
3. Submit text in the dashboard and confirm it appears in the same Copilot panel.
```

Source: `extension/package.json` relevant fields.

```json
{
  "version": "2.1.0",
  "engines": { "vscode": "^1.125.0" },
  "extensionDependencies": ["GitHub.copilot-chat"]
}
```

The manifest has no `enabledApiProposals` field. The README says the bridge requires no proposed API and provides a manual same-panel check, but the captured documentation supplies no recorded before/after session resource or Agent-mode result. `extension/src/test/chatBridge.test.ts` tests `editAndResubmitPrompt`, not `sendPrompt`; it therefore does not close that evidence gap.
