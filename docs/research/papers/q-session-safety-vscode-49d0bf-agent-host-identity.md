# Q-SESSION-SAFETY captured primary sources: VS Code Agent Host identity

## Source identity and evidence level

- Repository: `microsoft/vscode`.
- Commit: `49d0bf443a8fa83cde663376de5fb7f5b8fb10f9` (`feat: update to Electron 45`, merged 2026-12-17T15:08:12Z).
- Source package version: `1.152.0`.
- Pinned Copilot SDK dependency: `2.0.15-preview.1`.
- Evidence level: **reviewed**. The identity architecture, creation/resumption path, and provider-backing codec were examined.
- Every URL below is pinned to the full commit. The texts are verbatim excerpts; line numbers refer to the files at that commit.

## `package.json`, lines 3–7 and 120–124

Fetched from <https://raw.githubusercontent.com/microsoft/vscode/49d0bf443a8fa83cde663376de5fb7f5b8fb10f9/package.json>.

```json
{
  "name": "code-oss-dev",
  "version": "1.152.0",
  "packageManager": "pnpm@12.26.0",
  "distro": "5b99643927e0f824c4a9910634a94cf57835fdcf",
```

```json
    "@microsoft/1ds-core-js": "^3.2.13",
    "@microsoft/1ds-post-js": "^3.2.13",
    "@microsoft/copilot-sdk": "2.0.15-preview.1",
    "@microsoft/dev-tunnels-connections": "^1.3.61",
    "@microsoft/dev-tunnels-contracts": "^1.3.61",
```

## `src/vs/platform/agentHost/AGENTS.md`, lines 29–35 and 57–61

Fetched from <https://raw.githubusercontent.com/microsoft/vscode/49d0bf443a8fa83cde663376de5fb7f5b8fb10f9/src/vs/platform/agentHost/AGENTS.md>.

```markdown
### Three distinct concepts

| Term | What it is | Owner |
|------|-----------|-------|
| **SDK conversation** | A provider-native conversation/thread with its own restore identity and runtime resources. | Agent harness |
| **Chat** | A thread of turns addressed by a chat channel URI. AH owns its URI and membership; the agent owns its SDK backing. | `AgentService` + agent harness |
| **Orchestrator session** | The protocol-visible entity that bundles a session with its chat catalog, state, and persistence. The orchestrator owns the catalog (which chats exist), the default-chat pointer, and all persistence. | `AgentService` + `AgentHostStateManager` |
```

```markdown
| Where | What `session` means | Notes |
|-------|----------------------|-------|
| AHP wire protocol (`common/state/protocol/`) and the orchestrator (`AgentService`, `AgentHostStateManager`) | The **AH session** — the protocol-visible grouping of a default chat plus its peer chats. | This is the vocabulary the generated protocol types pin (`SessionState`, `SessionSummary`, `sessionAdded`, ...). |
| Inside an agent harness (`node/claude`, `node/copilot`, `node/codex`) | The agent's **own SDK / provider session** — the provider's native concept (Codex calls it a *thread*). The agent has no notion of the AH grouping; it only ever deals in chats and its own SDK sessions. | Prefer the provider's native term where one exists (Codex "thread"); otherwise spell it out as "SDK session" / "provider session" in comments and local names wherever the two could be confused. |
| The `IAgent` seam (`chats.*` plus chat metadata/configuration events) | Operations receive an exact chat plus opaque persistence/configuration scopes. | Providers never receive AH ownership or chat-role fields. |

**Why we do not rename the agents' "SDK session" symbols:** the generated protocol fixes "Session" = AH session across hundreds of references we cannot change. Provider-internal SDK sessions remain native runtime concepts, while the chat seam exposes no AH session ownership.
```

## `src/vs/platform/agentHost/AGENTS.md`, lines 731–741

```markdown
### Copilot (`node/copilot/copilotAgent.ts`)

`AgentConfigurationService.copilotM365EnabledAtStartup` captures the validated `m365Enabled` root value once after loading persisted configuration. Only `true` enables it; missing or invalid values leave it off. The root value remains live requested configuration, while the effective value stays fixed at that Agent Host lifetime. A new host reads the persisted request; restarting VS Code recreates the local host. Reloading a window, connecting another client, or restarting only the Copilot SDK runtime does not recapture the value in an existing host. This is a host-lifetime snapshot, not a separate application-lifetime latch, and does not initiate account discovery, create a service or migrate history.

Copilot also has no AH-session container:
- `_chatEntriesBySdkId: DisposableMap<string, CopilotChatEntry>` owns every live SDK conversation and its MCP/customization subscriptions.
- `_chatBackings: Map<string, IPersistedChat>` maps each concrete host chat URI to exactly one provider-owned SDK backing record; SDK callbacks route directly through `_chatEntriesBySdkId`.
- Fork/import provisioning binds the exact target chat inside `chats.createChat`, so a create result is never left waiting for a follow-up bind call.
- The backing records preserve the existing `providerData` codec and one-time `copilot.chats` migration.

No `CopilotSessionEntry`, `AgentSessionEntry`, default-chat URI helper, or sibling cascade remains. Send/history/model/agent/abort/tool/config/dispose/release operations resolve one leaf. Active-client state remains keyed by the owning SDK session where it is genuinely shared, while each live leaf owns its own SDK and MCP lifecycle. Capabilities remain `multipleChats: { fork: true, sideChat: true }`.
```

## `src/vs/platform/agentHost/node/copilot/copilotAgentSession.ts`, lines 1481–1505

Fetched from <https://raw.githubusercontent.com/microsoft/vscode/49d0bf443a8fa83cde663376de5fb7f5b8fb10f9/src/vs/platform/agentHost/node/copilot/copilotAgentSession.ts>.

```typescript
export class CopilotAgentSession extends Disposable {
	private _hostInstructions: readonly string[] | undefined;
	private _pendingSnapshotReminder: string | undefined;
	/** Notes about the agent's changes that the user undid, sent once on the next prompt. */
	private _discardedEditNotes: string[] = [];
	readonly sessionId: string;
	readonly resourceUri: URI;
	private readonly _owner: IAgentChatOwnerRef;
	/**
	 * The owner this runtime was launched for. Everything that configures the
	 * running process reads it until the relaunch at the next turn boundary
	 * after an owner change: the launcher, sandbox policy, customization and MCP
	 * enablement, MCP customization ids and their publication, server tools,
	 * the config target and approval modes.
	 */
	readonly launchOwner: URI;
	private readonly _controlPlaneRpcTimeoutMs: number;
	private _controlPlaneDesynchronized = false;
	/** The chat's current owner, for per-turn identity: session actions, subagent chat URIs, terminal links and claims, edit attribution, telemetry. */
	private get _ownerSessionUri(): URI { return this._owner.get(); }
	get ownerSessionUri(): URI { return this._owner.get(); }
	get ownerRef(): IAgentChatOwnerRef { return this._owner; }
	/** @deprecated Compatibility alias for SDK callbacks; this is the exact persistence resource. */
	get sessionUri(): URI { return this.resourceUri; }
	private readonly _chatChannelUri: URI;
```

## `src/vs/platform/agentHost/node/copilot/copilotAgentSession.ts`, lines 2788–2805

```typescript
		this._developmentErrorInjectionEnabled = options.enableDevelopmentErrorInjection ?? !product.commit;
		this._subagentTaskCompletionDelay = options.subagentTaskCompletionDelay ?? SUBAGENT_TASK_COMPLETION_DELAY_MS;
		this.sessionId = options.rawSessionId;
		this.turnInteractionCorrelation = new TurnInteractionCorrelation(this.sessionId, this._telemetryService);
		this._register(toDisposable(() => this.turnInteractionCorrelation.clear()));
		this._owner = options.owner;
		this._getSessionPathRoots = options.getSessionPathRoots ?? (() => []);
		this.launchOwner = options.owner.get();
		this._controlPlaneRpcTimeoutMs = options.controlPlaneRpcTimeoutMs ?? CONTROL_PLANE_RPC_TIMEOUT_MS;
		this._readCanvasIconOverride = options.readCanvasIcon;
		this._extensionSessionApprovals = options.extensionSessionApprovals ?? new Set();
		this._connectorRefreshTimeoutMs = options.connectorRefreshTimeoutMs ?? CONNECTOR_REFRESH_TIMEOUT_MS;
		this._connectorOwnershipLookupTimeoutMs = options.connectorOwnershipLookupTimeoutMs ?? CONNECTOR_OWNERSHIP_LOOKUP_TIMEOUT_MS;
		this._onConnectorRefreshRetryable = options.onConnectorRefreshRetryable ?? (() => { });
		this.resourceUri = options.resource ?? this.launchOwner;
		this._chatChannelUri = options.chatChannelUri;
		this._storageUri = this.resourceUri;
		this._mcpSkillCacheWriter = this._instantiationService.createInstance(McpSkillCacheWriter, this._storageUri);
```

## `src/vs/platform/agentHost/node/copilot/copilotAgent.ts`, lines 8231–8247

Fetched from <https://raw.githubusercontent.com/microsoft/vscode/49d0bf443a8fa83cde663376de5fb7f5b8fb10f9/src/vs/platform/agentHost/node/copilot/copilotAgent.ts>.

```typescript
		// Compute project metadata cheaply from the original working dir.
		// Worktrees aren't created until materialization, so the project is
		// reported relative to the user's chosen folder.
		const project = await (workingDirectory.scheme === Schemas.file ? projectFromCopilotContext({ cwd: workingDirectory.fsPath }, this._gitService) : Promise.resolve(undefined));

		const sdkSessionId = reserved?.sdkSessionId ?? (
			sessionStorage && isEqual(sessionStorage, session)
				&& (isWorkspaceless ? options.sessionSyncWorkspace?.kind === 'workspaceless' : options.workingDirectories?.length === 1)
				&& workingDirectory.scheme === Schemas.file
				&& !options.isEphemeral && !options.isInlineChatSurface && !options.hasScopedEditSurface
				&& !context.credentials && !this._credentialSources.has(chat.toString()) && !this._gitHubEndpointService.getEnterpriseHost()
				&& await this._sessionSync.reserve(session, options.sessionSyncWorkspace)
				? sessionId : generateUuid()
		);
		if (!reserved) {
			this._resetSessionLifetime(sessionId);
			this._provisionalSessions.set(reservationKey, {
				sessionId: reservationKey,
				sdkSessionId,
				sessionUri: session,
```

## `src/vs/platform/agentHost/node/copilot/copilotAgent.ts`, lines 12519–12526 and 11904–11923

```typescript
		const agentSession = this._instantiationService.createInstance(
			CopilotAgentSession,
			{
				owner,
				chatChannelUri,
				resource: identity.resource,
				rawSessionId: launchPlan.sessionId,
				onDidSessionProgress: this._onDidChatProgress,
```

```typescript
			const launchPlan: CopilotSessionLaunchPlan = {
				kind: 'resume',
				client,
				extensionSdkPath: this._extensionSdkPathByClient.get(client),
				sessionId: info.sdkSessionId,
				workingDirectory,
				additionalDirectories,
				resolvedAgentName: resolvedAgent?.name,
				snapshot,
				disabledRootMcpServers,
				activeClientToolSet: activeClient.toolSet,
				shellManager,
				...this._getSessionCredentials(chat),
				workspaceless: storedMetadata.workspaceless,
				stageRecorder,
				...context.surface,
				...(this._chatsKeepingRestoredPermissionMode.has(chatKey) ? { keepsRestoredPermissionMode: true } : {}),
				fallback: { model: info.model, longContextWindow: this._longContextWindowFor(info.model?.id), freeLongContext: this._isFreeLongContext(info.model?.id) },
			};
			agentSession = this._createAgentSession(launchPlan, workingDirectory, activeClient, { owner: context.ownerRef, chatChannelUri: chat, resource: context.resource });
```

## `src/vs/platform/agentHost/node/copilot/copilotSessionLauncher.ts`, lines 1413–1422 and 1458–1473

Fetched from <https://raw.githubusercontent.com/microsoft/vscode/49d0bf443a8fa83cde663376de5fb7f5b8fb10f9/src/vs/platform/agentHost/node/copilot/copilotSessionLauncher.ts>.

```typescript
	private async _resumeSession(session: URI, plan: ICopilotResumeSessionLaunchPlan, config: ICopilotSessionConfig): Promise<CopilotSessionWrapper['session']> {
		const attemptId = generateUuid();
		const stopWatch = new StopWatch();
		let outcome = 'error';
		this._logService.info(`[Copilot:${plan.sessionId}] SDK resumeSession started: attemptId=${attemptId}`);
		try {
			const raw = await this._sessionOpenTelemetry.withSdkResume(
				session,
				() => this._withTraceContext(plan.sessionId, () => this._openWithSandboxConfig(plan.sessionId, config, openConfig => plan.client.resumeSession(plan.sessionId, { ...openConfig, ...this._eagerDiagnostics() }))),
			);
```

```typescript
	private async _createSession(plan: ICopilotCreateSessionLaunchPlan, config: ICopilotSessionConfig, sandboxConfig: (session: CopilotSessionWrapper['session']) => Promise<void>, runtime: ICopilotSessionRuntime, policy: CopilotManagedModelPolicy | undefined, customAgentHooksEnabled: boolean, hooksEnabled: boolean): Promise<CopilotSessionWrapper> {
		const model = policy ? omitCopilotManagedModelDefaults(plan.model, policy) : plan.model;
		const omittedContextDefault = plan.model?.config?.[ContextSizeConfigKey] !== undefined && model?.config?.[ContextSizeConfigKey] === undefined;
		const workspaceTrust = this._configurationService.getRootValue(platformRootSchema, AgentHostWorkspaceTrustConfigKey);
		const trustWorkingDirectory = getCopilotWorkingDirectoryTrust(plan, workspaceTrust);
		if (trustWorkingDirectory && plan.workingDirectory) {
			const inheritedFrom = plan.worktreeRepository && !isAgentHostWorkspaceTrusted(plan.workingDirectory, workspaceTrust) ? `, inherited from worktree repository ${plan.worktreeRepository.fsPath}${inheritedFrom}` : '';
			this._logService.info(`[Copilot:${plan.sessionId}] Granting the runtime '${trustWorkingDirectory}' trust for trusted working directory ${plan.workingDirectory.fsPath}${inheritedFrom}`);
		}
		const workingDirectory = await getCopilotRuntimeWorkingDirectory(plan);
		const autoTier = resolveCopilotAutoTier(model, this._configurationService, this._logService, plan.sessionId, plan.isInlineChatSurface === true, plan.autoTierSupport?.());
		const raw = await this._withTraceContext(plan.sessionId, () => this._openWithSandboxConfig(plan.sessionId, config, openConfig => plan.client.createSession({
			...openConfig,
			...this._eagerDiagnostics(),
			sessionId: plan.sessionId,
			model: isSelectableAtLaunch(plan.model?.id, config) ? plan.model?.id : undefined,
```

## `src/vs/platform/agentHost/node/agentPeerChats.ts`, lines 7–32

Fetched from <https://raw.githubusercontent.com/microsoft/vscode/49d0bf443a8fa83cde663376de5fb7f5b8fb10f9/src/vs/platform/agentHost/node/agentPeerChats.ts>.

```typescript
/**
 * Provider-owned backing for an exact chat. Records the SDK chat id so it can
 * be resumed after a process restart,
 * along with any model or custom-agent selection. This is also the shape
 * serialized into the opaque, agent-owned `providerData` blob the orchestrator
 * persists in its chat catalog and hands back on restore.
 */
export interface IPersistedChat {
	readonly sdkSessionId: string;
	readonly model?: ModelSelection;
	readonly agent?: AgentSelection;
}

export interface IResolvedAgentChat<TSession extends IDisposable> {
	readonly chatSession: TSession;
	readonly isDefault: boolean;
}

/**
 * Serializes a peer-chat backing into the opaque `providerData` token the
 * orchestrator persists verbatim in its chat catalog and hands back on restore.
 * The encoding is the agent's private business — today it is the JSON of {@link IPersistedChat}.
 */
export function encodeProviderData(backing: IPersistedChat): string {
	return JSON.stringify(backing);
}
```

## `src/vs/platform/agentHost/common/agent.ts`, lines 2220–2239

Fetched from <https://raw.githubusercontent.com/microsoft/vscode/49d0bf443a8fa83cde663376de5fb7f5b8fb10f9/src/vs/platform/agentHost/common/agent.ts>.

```typescript
// ---- Session URI helpers ----------------------------------------------------

export namespace AgentSession {

	/**
	 * Creates a session URI from a provider name and raw session ID.
	 * The URI scheme is the provider name (e.g., `copilot:/<rawId>`).
	 */
	export function uri(provider: AgentProvider, rawSessionId: string): URI {
		return URI.from({ scheme: provider, path: `/${rawSessionId}` });
	}

	/**
	 * Extracts the raw session ID from a session URI (the path without leading slash).
	 * Accepts both a URI object and a URI string.
	 */
	export function id(session: URI | string): string {
		const parsed = typeof session === 'string' ? URI.parse(session) : session;
		return parsed.path.substring(1);
	}
```
