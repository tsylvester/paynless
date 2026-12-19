# Q-EXTENSION-PACKAGING — full working record

## Selection and scope

- Area: `copilot-gemini-auto-continue`.
- Backward-chain step: Step 4 — Workspace-local actor.
- Question: whether a workspace-local unpublished VS Code extension, including one installed or loaded from a folder in the `paynless` repository, can observe the proposed error/activity signal files and invoke the proposed VS Code chat submission command without Marketplace publication.
- Required disposition: installation/loading method, extension-host and API requirements, proposed-API status, version/distribution restrictions, and evidence for signal reading plus command/API invocation.
- Requirements and preferences applied: R-ERROR-SIGNAL, R-ACTIVITY-SIGNAL, R-CHAT-SUBMISSION, P-HOOK-EXTENSION, P-SUBMIT-COMMAND, and P-LOCAL-PACKAGING.
- Product boundary: this scratchpad and question-specific primary-source captures only. No area notebook, critical path, requirements, owner record, queue, handoff, or existing paper was edited.

## Prior reasoning and reopening check

The notebook's Settled Reasoning, Candidate Register, Exclusion and Deferral Ledger, and Evidence Register were empty when read. Its Step 4 bridge and the critical path's Step 4 walk were open. No settled or excluded entry required reopening, and no changed premise is asserted.

The notebook and critical path also leave Q-CHAT-SUBMISSION and Q-SESSION-SAFETY open. Accordingly, this run treats `workbench.action.chat.open` with `{ query: "Continue", isPartialQuery: false }` as the preferred invocation to examine, not as an already established same-session submission mechanism. This question can close the local-actor packaging bridge without closing Step 2 or Step 3.

## Method and evidence limits

Primary documentation and implementation sources were fetched from the official Microsoft `vscode`, `vscode-docs`, and `vscode-extension-samples` repositories. Targeted source passages were examined at the revisions identified below. Source claims, deductions, and the proposed composition are separated in later sections.

No extension was built, installed, or run, and no live command was invoked: the dispatch forbade tests and other execution. The conclusion therefore rests on reviewed official interface, sample, and implementation evidence, not on a versioned live demonstration in the owner's running VS Code. Such a demonstration remains necessary where Q-CHAT-SUBMISSION and Q-SESSION-SAFETY explicitly require it.

## Evidence register proposed for integration

All entries below are **reviewed**: the relevant official argument, interface, sample, or implementation passage was fetched and examined. None is merely an abstract or an unchecked lead.

| ID | Exact primary source and version | Passages examined and use | Capture |
| --- | --- | --- | --- |
| E-QEP-01 | `microsoft/vscode-docs` rev `538f9c60`, Your First Extension, ContentId `DC915D6C-13D4-4022-9101-57C4A4118B07`, DateApproved `7/15/2026` | Debug: Start Debugging opens a new Extension Development Host; `engines.vscode` compatibility; reload during development. | [capture](../../../papers/q-extension-packaging-your-first-extension-538f9c60.md) |
| E-QEP-02 | `microsoft/vscode-docs` rev `538f9c60`, Publishing Extensions, ContentId `7EA90618-43A3-4873-A9B5-61CC131CE4EE`, DateApproved `7/15/2026` | VSIX as an alternative to Marketplace publication; private distribution; `vsce package`; UI and CLI installation; per-user extension folder. | [capture](../../../papers/q-extension-packaging-publishing-extension-538f9c60.md) |
| E-QEP-03 | `microsoft/vscode-docs`, VS Code 1.74 release notes, Date `2022-12-7`, DownloadVersion `1.74.3` | Developer: Install Extension from Location and its platform folder dialog. This establishes the method in the 1.74 release, not the whole chat bridge's minimum version. | [capture](../../../papers/q-extension-packaging-folder-install-1_74.md) |
| E-QEP-04 | `microsoft/vscode` rev `99489178`, `extensions.contribution.ts`; companion `package.json` declares `1.124.0` | Current examined registration of `workbench.extensions.action.installExtensionFromLocation` and its local/web-server visibility precondition. | [capture](../../../papers/q-extension-packaging-install-location-99489178.md) |
| E-QEP-05 | `microsoft/vscode-docs` rev `538f9c60`, Extension Host, ContentId `106AA11C-DB26-493A-9E3C-16F513B2AEC8`, DateApproved `7/15/2026` | Local/remote Node.js hosts, browser host, `main` versus `browser`, `extensionKind`, workspace/UI filesystem location, lazy activation. | [capture](../../../papers/q-extension-packaging-extension-host-538f9c60.md) |
| E-QEP-06 | `microsoft/vscode-docs` rev `538f9c60`, Extension Manifest, ContentId `C4F184A5-A804-4B0B-9EBA-AFE83B88EE49`, DateApproved `7/15/2026` | Required root `package.json`; `name`, `version`, `publisher`, and non-wildcard `engines.vscode`; `main`, `browser`, and activation fields. | [capture](../../../papers/q-extension-packaging-extension-manifest-538f9c60.md) |
| E-QEP-07 | `microsoft/vscode-docs` rev `538f9c60`, Activation Events, ContentId `C83BB647-A37E-45CE-BA4C-837B397C2ABE`, DateApproved `7/15/2026` | `onStartupFinished` activates some time after startup and after `*` extensions, without slowing startup. | [capture](../../../papers/q-extension-packaging-activation-events-538f9c60.md) |
| E-QEP-08 | `microsoft/vscode-docs` rev `538f9c60`, Commands, ContentId `995c7085-5fc0-44e0-a171-30a759c0b7da`, DateApproved `7/15/2026` | Stable `vscode.commands.executeCommand` invocation of built-in or extension commands, including arguments and returned results. | [capture](../../../papers/q-extension-packaging-command-guide-538f9c60.md) |
| E-QEP-09 | `microsoft/vscode-extension-samples` rev `0b3a31bf2bdd388ac4fdc0ccea2fb1315abfe3e3`, FS consumer sample; `microsoft/vscode` rev `99489178`, stable `vscode.d.ts` | Actual `workspace.fs.readFile` use on a workspace URI; sample has `@types/vscode` and no `enabledApiProposals`; watcher create/change/delete events, workspace scope, delayed creation, deletion, and disposal rules. | [capture](../../../papers/q-extension-packaging-file-apis.md) |
| E-QEP-10 | `microsoft/vscode-docs` rev `538f9c60`, Using Proposed API, ContentId `f4d4e9e0-8901-405c-aaf5-faa16c32588b`, DateApproved `7/15/2026` | Proposed APIs are unstable, Insiders-only, and not for Marketplace publication; `enabledApiProposals`; matching declarations; local VSIX sharing; `--enable-proposed-api` and runtime arguments. | [capture](../../../papers/q-extension-packaging-using-proposed-api-538f9c60.md) |
| E-QEP-11 | `microsoft/vscode` rev `99489178`, `chatActions.ts`; companion `package.json` declares `1.124.0` | Registration of `workbench.action.chat.open`; `query` and `isPartialQuery`; chat setup preconditions; last-focused widget; non-partial query calls `acceptInput`. | [capture](../../../papers/q-extension-packaging-chat-command-99489178.md) |

The abbreviated revisions identify the exact fetched raw URLs. The `1.124.0` package value describes the examined source tree; this research did not establish that value as the owner's installed Stable version or as a public release containing the same implementation.

## Source claims, kept separate from deductions

### Loading and installation

1. VS Code's debugging flow compiles and runs an extension in a **new Extension Development Host window**. This is an explicit development loading path, not a statement that the source folder becomes installed in the original window (E-QEP-01).
2. An extension can be packaged with `vsce package` and distributed without Marketplace publication. The resulting VSIX can be installed through **Install from VSIX** or `code --install-extension <path>`; the same documentation also describes copying the extension files to the per-user `.vscode/extensions` folder (E-QEP-02).
3. VS Code 1.74 introduced **Developer: Install Extension from Location...** with a platform folder dialog. The workbench source at rev `99489178` still registers that action, subject to a local/web-server context precondition (E-QEP-03, E-QEP-04).
4. Every extension needs a root `package.json`; the manifest requires `name`, `version`, `publisher`, and an `engines.vscode` compatibility range that cannot be `*`. A Node.js extension uses `main`; a browser extension uses `browser` (E-QEP-05, E-QEP-06).

### Resident host and signal observation

5. Desktop VS Code supplies a local Node.js extension host. Remote configurations can supply a remote Node.js host; web-only VS Code supplies a browser host. Host choice depends on runtime capability, installation location, and `extensionKind`. A `workspace` extension runs where the workspace contents are located; a `ui` extension requires the UI-side location (E-QEP-05).
6. Extensions are lazily activated. `onStartupFinished` activates an interested extension some time after startup, after `*`-activated extensions, rather than blocking startup (E-QEP-05, E-QEP-07).
7. The official filesystem consumer sample imports the ordinary `vscode` module, derives a URI inside a workspace folder, and reads it with `await vscode.workspace.fs.readFile(fileUri)`. Its manifest targets stable `@types/vscode` and declares no API proposal (E-QEP-09).
8. The stable `vscode.d.ts` watcher contract reports create, change, and delete events. A string glob watches opened workspace folders only; `RelativePattern` can add a base path. Watchers can suspend after deletion and must be disposed. The source warns that recursive watching is resource-intensive (E-QEP-09).

### Command invocation and chat implementation

9. `vscode.commands.executeCommand` is the documented public API for programmatically executing built-in and extension commands, with command-specific arguments (E-QEP-08).
10. At VS Code source rev `99489178`, the workbench registers `workbench.action.chat.open`. Its internal options include `query` and optional `isPartialQuery`; the non-partial query branch sets the input and calls `chatWidget.acceptInput()`. The action has preconditions that chat setup is not hidden and is not disabled in the workspace, and its implementation obtains `widgetService.lastFocusedWidget` (E-QEP-11).
11. The chat command's implementation and `IChatViewOpenOptions` were examined in `src/vs/workbench`, not presented by that source as a stable extension declaration. The stable API used by an extension to reach the command is the generic `executeCommand`; the command's own argument and behavior contract must therefore be evaluated at the running VS Code/Copilot version (E-QEP-08, E-QEP-11).

### Proposed API

12. Proposed APIs are unstable, available only in Insiders, and should not be used in Marketplace-published extensions. Development requires `enabledApiProposals` and matching proposal declarations. A proposed-API extension can nevertheless be shared as a local VSIX on Insiders, followed by relaunch with `--enable-proposed-api=<publisher.name>` or the corresponding runtime argument (E-QEP-10).

## Deductions from the source claims

D1. **A permitted local actor exists.** An ordinary Node.js desktop extension can be loaded by an explicit local development/install path, read the workspace-resident signal files, watch their changes, and invoke a registered workbench command through the stable command API. None of those operations requires Marketplace publication (E-QEP-01 through E-QEP-09).

D2. **Repository-local source is not itself a loading event.** The official flows require debugging the extension, installing from a selected location, installing a VSIX, or copying to the extensions folder. No examined source says that placing an extension under `paynless` causes VS Code to discover and activate it. The compliant construction must include one explicit load/install step; this is a deduction from the required flows, not a claim that the sources use the words "no auto-discovery" (E-QEP-01 through E-QEP-04).

D3. **The examined bridge needs no proposed API.** `workspace.fs.readFile`, `workspace.createFileSystemWatcher`, activation events, and `commands.executeCommand` are ordinary stable surfaces. The local extension should have no `enabledApiProposals` for this construction. Calling a workbench command by string does not turn that command into a proposed `vscode.proposed.*` API, but neither does it give the command a stable cross-version contract (E-QEP-07 through E-QEP-11).

D4. **Development Host and installed operation are not interchangeable.** F5/Start Debugging is suitable for development evidence in the separate Extension Development Host. A persistent actor in the owner's ordinary chat window should use folder installation or VSIX installation instead. Copying to the per-user extension folder is documented, but VSIX is the cleaner distribution/update artifact because the packaging documentation explicitly supports private, non-Marketplace distribution (E-QEP-01, E-QEP-02).

D5. **The extension host must see the signal paths.** For the ordinary local Windows desktop case, the local Node host is on the same machine as the UI and workspace. In a remote workspace, a `workspace` actor belongs where the workspace files are; a `ui` actor belongs beside the UI. If the hook writes on one side and the extension reads on the other, file access is not established by this research. A Node-only `main` extension also does not establish support for web-only VS Code (E-QEP-05).

D6. **Activation needs an initial catch-up read.** Because `onStartupFinished` fires after startup, signals may already exist when the actor activates. The actor should read existing error/activity files before or while registering narrow watchers, then consume subsequent changes. A watcher alone is not a complete startup construction (E-QEP-07, E-QEP-09).

D7. **There is no single evidenced minimum VS Code version for the whole bridge.** Folder installation is documented in 1.74, and the filesystem sample targets 1.37, but those facts do not date the chat command or prove its behavior in those releases. The extension's final `engines.vscode` lower bound must be no lower than the version at which Q-CHAT-SUBMISSION validates the chosen command/API and arguments. Rev `99489178` (`package.json` version `1.124.0`) is implementation evidence only (E-QEP-03, E-QEP-06, E-QEP-09, E-QEP-11).

D8. **Step 4 can close without overclaiming Steps 2 and 3.** The sources establish an actor capable of reading signals and issuing the preferred command invocation. They do not establish that the invocation retains the failed session, selects agent mode correctly in every case, or is safe with multiple/hidden chats. In particular, the examined implementation's use of `lastFocusedWidget` leaves destination analysis to Q-SESSION-SAFETY (E-QEP-11).

## Candidate bridge: C-QEP-LOCAL-NODE-ACTOR

**Disposition:** proposed for adoption as the Step 4 bridge, with the limits in D5, D7, and D8.

**Exact sources and version:** local installation/loading from E-QEP-01 through E-QEP-04; Node host and activation from E-QEP-05 through E-QEP-07; stable observation and invocation from E-QEP-08 and E-QEP-09; proposed-API distinction from E-QEP-10; preferred command implementation at `microsoft/vscode` rev `99489178`, whose companion manifest declares `1.124.0`, from E-QEP-11.

**Mechanism:** place a small Node.js extension in a subfolder of `paynless`, with a root manifest containing the required identity fields, a compatible `engines.vscode`, `main`, and `activationEvents: ["onStartupFinished"]`. Load it explicitly using one of the variants below. On activation, read the existing error and activity signal files and register narrow create/change watchers. When the send decision supplied by the other research steps permits a send, invoke the preferred workbench command through stable `vscode.commands.executeCommand`, passing `query: "Continue"` and `isPartialQuery: false`. Register watchers and other disposables for teardown. Do not declare `enabledApiProposals` for this composition.

The invocation just described is a **proposed composition** from E-QEP-08's stable invocation API and E-QEP-11's examined command options; it is not presented as an official end-to-end auto-continue sample.

### Loading variants

| Variant | Evidence and method | Ordinary Stable window? | Costs and limits |
| --- | --- | --- | --- |
| Local VSIX, recommended for persistent use | Run `vsce package` in the extension folder; install the generated file through Install from VSIX or `code --install-extension <path>` (E-QEP-02). | Yes, provided `engines.vscode` and the selected chat command are compatible; no Insiders or proposed API is needed for this candidate. | Requires packaging and reinstall/update for changes; installation is explicit and is not Marketplace publication. |
| Direct folder installation | Select the repository extension folder with Developer: Install Extension from Location (documented in 1.74 and registered at examined rev `99489178`) (E-QEP-03, E-QEP-04). | Yes, where that action and the selected chat command are available. | Requires a manual install action and a host supporting the action. The examined passages do not establish live-reload or automatic update behavior after source edits, so reload/reinstall behavior must be verified rather than assumed. |
| Copy extension folder | Copy the extension files into the documented per-user `.vscode/extensions` directory (E-QEP-02). | Documented as a loading method, subject to engine compatibility. | Leaves the per-user installation location; copying and reload/update management are manual. Prefer the documented VSIX artifact when a reproducible package is wanted. |
| Extension Development Host | Run Debug: Start Debugging from the extension source (E-QEP-01). | It runs in a **new development window**, not the original ordinary window. | Development-only evidence path. The paynless chat must be opened in that host for an end-to-end development check; this does not install the actor into the owner's existing ordinary chat window. |

“Workspace-local” in this candidate means that the extension source lives under `paynless` and the actor serves that workspace. The examined installation methods are not evidence of automatic per-repository installation isolation. If activation in other workspaces is unwanted, the proposed extension should check the opened workspace before creating watchers or sending, in addition to its startup activation declaration.

### Assumptions

A1. VS Code desktop supplies a Node.js local or remote extension host, and the selected signal URIs are readable in that host. For the simple local `paynless` case, the signal files are inside the opened workspace.

A2. The extension is explicitly loaded/installed, enabled, and activated. Its manifest engine range matches the actual VS Code version.

A3. Error/activity producers append records in a format the extension can parse. The implementation must tolerate a watcher observing a partially written final record, either by the producer's atomic-write discipline or by retaining an incomplete tail until a later change/read. The research requirements specify appended `{ sessionId, timestamp }` data but do not specify atomicity or a complete file format.

A4. Q-FAILURE-VS-RECOVERY and Q-SEND-LIMITS supply the quiet-period classification and once-per-failure/send-budget decision. This candidate supplies residency, observation, and invocation, not those rules.

A5. The actual VS Code/Copilot build registers the selected chat command, chat setup is not hidden or disabled in the workspace, and Q-CHAT-SUBMISSION validates the exact arguments at that build. If any of these is false, local packaging does not repair the submission bridge.

A6. Q-SESSION-SAFETY either confirms the destination or imposes no-send. This candidate does not infer destination safety from command availability.

### Participants and lifecycle

| Lifecycle event | Participant holdings and actions |
| --- | --- |
| Author/package | The developer holds the extension source folder inside `paynless`, its manifest, and JavaScript entry point. No Marketplace publisher registration or publication is needed for the VSIX/folder/development paths. The hook implementation and signal locations remain independent of the extension package. For VSIX, `vsce` produces an installable artifact; for folder installation, the source folder itself is selected. |
| Load/install | VS Code extension management holds the installed/development extension registration in the selected host/profile. The actor is not assumed active merely because its folder exists in the repository. The hook may continue writing signals before the actor is active. The chat workbench independently holds any registered chat actions. |
| Startup/activation | The Node extension host loads `main` on `onStartupFinished`. The actor holds workspace/URI configuration, performs the initial catch-up read, creates narrow file watchers and any required timers, and retains disposables. The signal files supply any records written before activation. The chat command is not invoked merely because activation occurred. |
| Hook append | The error hook appends `{ sessionId, timestamp }` only for the specified error; the activity hook updates the session's last-activity signal. The files hold the cross-process observations. The extension host receives create/change notifications, reads the affected file, and updates parsed session state. Neither hook needs a Marketplace or extension API connection to the actor. |
| Quiet period/send decision | The resident actor still exists after hook activity ceases. The classification/dedup state supplied by the other research steps determines whether a send is legal. A malformed/partial record, recovered activity, running turn, already-handled failure, or unconfirmed destination must not be converted into a send by this packaging bridge. |
| Command invocation | The actor calls stable `commands.executeCommand` with the chosen command ID and arguments. VS Code's command machinery locates the registered handler. At examined rev `99489178`, the preferred handler accepts the options and its non-partial branch calls `acceptInput`; the actual chat/session result belongs to Q-CHAT-SUBMISSION and Q-SESSION-SAFETY. A rejected/failed invocation must be logged and must not be reported as a successful Continue. |
| Reload/shutdown | The actor disposes watchers and timers. In-memory observers do not survive a host restart; on the next activation, the initial read reconstructs what the files establish. Persistent once-per-failure/send state, if required across restart, is an obligation for Q-SEND-LIMITS rather than something file watching automatically supplies. |
| Source update | Development Host uses its documented reload workflow. Folder/VSIX/copy installations require the applicable reload/reinstall/update operation; no automatic source-watch update behavior is assumed from the fetched passages. |

### Costs

- **Installation/update:** explicit per-machine/profile setup; VSIX packaging and update installation, or direct folder/copy management. No Marketplace publication cost.
- **Residency:** activation after every VS Code startup and a resident extension host participant. `onStartupFinished` avoids blocking startup but creates the catch-up requirement in D6.
- **I/O:** narrow watchers avoid a recursive workspace-wide watcher. Whole-file reads are simple and evidenced but can become costly for unbounded append-only logs; rotation, incremental parsing, or bounded reads would need their own design. Watcher events do not by themselves supply atomic append parsing or deduplication.
- **Compatibility:** generic stable APIs are low-proposal-risk, but the workbench chat command and its options are version-coupled implementation details. The final engine range and runtime validation must follow the selected command evidence.
- **Distribution:** the Node candidate covers desktop local/remote hosts where paths are accessible; it does not claim web-only support or every VS Code fork/distribution.
- **Failure handling:** file read/parse errors, missing commands, disabled chat setup, and command rejection need explicit no-send/error reporting. `executeCommand` returning is not evidence that a chat request completed.

### Cases examined

| Case | Result for C-QEP-LOCAL-NODE-ACTOR |
| --- | --- |
| Development from a folder under `paynless` | **Supported by an Extension Development Host**; separate window, development-only (E-QEP-01). |
| Persistent ordinary-window use without Marketplace | **Supported by local VSIX**; direct folder installation is another evidenced path (E-QEP-02 through E-QEP-04). |
| Folder merely present under `paynless`, with no explicit load/install | **Not established and excluded below**; the candidate requires an explicit loading event. |
| Existing signal files at activation | **Read during catch-up**, then watched; startup-only watching would miss them. |
| Appended/changed signal files after activation | **Observable with stable file APIs**; parsing atomicity and dedup remain implementation obligations (E-QEP-09). |
| Signal file deleted/recreated | Watcher may suspend after deletion and later observe recreated paths according to the watcher contract; recreate/read handling and disposal are required (E-QEP-09). |
| Preferred command available and setup enabled | **Callable through stable `executeCommand`**; no proposed API needed. The rev `99489178` non-partial branch supplies implementation evidence for query acceptance (E-QEP-08, E-QEP-11). |
| Preferred command missing, chat setup hidden/disabled, or runtime version differs | **No submission claim.** Pin and validate the actual runtime; do not infer success from local installation. |
| Multiple chats, inactive failed chat, or hidden chat view | **Unresolved here and assigned to Q-SESSION-SAFETY.** The examined `lastFocusedWidget` dependency makes destination confirmation essential. |
| Same-session, same-agent-mode submission | **Unresolved here and assigned to Q-CHAT-SUBMISSION.** `acceptInput` at one source revision is not a same-session demonstration. |
| Local desktop versus remote workspace | Supported only where the selected host can read the signal paths; choose `extensionKind` deliberately and test remote placement separately (E-QEP-05). |
| Web-only VS Code | **Not established for this Node `main` candidate.** A browser implementation and chat command availability would need new evidence. |
| A future selected submission API is proposed | **Conditional alternative only:** use Insiders, `enabledApiProposals`, matching declarations, and the proposed-API enablement flag/argument; local VSIX sharing remains possible, Marketplace publication does not become permitted (E-QEP-10). |

## Settled entries proposed for integration

| ID | Conclusion | Limit and reopening condition |
| --- | --- | --- |
| S-QEP-LOCAL-ACTOR | A workspace-source, unpublished Node.js VS Code extension can be explicitly installed/loaded without Marketplace publication, observe workspace signal files through stable filesystem/watcher APIs, remain resident after hook activity, and invoke a registered chat command through stable `commands.executeCommand`. Local VSIX is the recommended persistent distribution; direct folder installation is an evidenced alternative (E-QEP-01 through E-QEP-09). | Desktop local/remote Node host with readable signal paths and an explicitly installed/activated extension. This does not close chat destination or same-session semantics. Reopen if the selected runtime lacks the stable APIs or all local installation methods. |
| S-QEP-LOADING-METHODS | Persistent ordinary-window use can employ a privately packaged VSIX or Developer: Install Extension from Location; copying to the per-user extension folder is also documented. Debug: Start Debugging loads a separate Extension Development Host and is development-only. A repository folder requires one of these explicit loading paths (E-QEP-01 through E-QEP-04). | Folder installation is evidenced in 1.74 and at rev `99489178`; live source-update behavior was not established. Reopen with an official automatic workspace-extension discovery mechanism or changed installation support. |
| S-QEP-NO-PROPOSED-API | The examined file-read/watch and generic command-invocation bridge uses stable APIs and needs no `enabledApiProposals`, Insiders distribution, or `--enable-proposed-api` flag (E-QEP-07 through E-QEP-10). | This is not a stability guarantee for the internal chat command's arguments. If Q-CHAT-SUBMISSION selects a proposed API, apply S-QEP-PROPOSED-CONDITIONAL instead of claiming Stable support. |
| S-QEP-CHAT-COMMAND-INVOCATION | At `microsoft/vscode` rev `99489178`, `workbench.action.chat.open` is registered and accepts `query`/`isPartialQuery`; its non-partial query branch calls `acceptInput`. An extension can address that command ID via stable `executeCommand` (E-QEP-08, E-QEP-11). | Implementation evidence at one source revision only. Pin the actual runtime and validate submission/session/mode in Q-CHAT-SUBMISSION; validate active-chat safety and hidden/multiple views in Q-SESSION-SAFETY. |
| S-QEP-VERSION-HOST-LIMITS | The manifest requires a compatible non-wildcard `engines.vscode`; the whole bridge has no evidenced single minimum version until the chat command is validated. Node `main` covers desktop local/remote hosts, with path placement controlled by host location; web-only and arbitrary forks are not covered (E-QEP-05, E-QEP-06, E-QEP-11). | Reopen with versioned command evidence, a browser implementation, or explicit support evidence for another distribution. |
| S-QEP-PROPOSED-CONDITIONAL | A proposed API, only if separately selected, is a development/distribution restriction rather than a reason to require Marketplace publication: use Insiders, `enabledApiProposals`, matching declarations, and proposed-API enablement; a local VSIX may be shared under those restrictions (E-QEP-10). | Proposed APIs are unstable and should not be Marketplace-published. Reopen when the proposal graduates or the selected API changes. |

## Exclusions proposed for integration

| ID | Exact excluded instance | Requirement/reason | Reopen only if |
| --- | --- | --- | --- |
| X-QEP-MERE-WORKSPACE-FOLDER | Treating an extension folder's presence under `paynless` as the complete install/load mechanism. | It supplies no explicit extension load/install event, so it does not establish Step 4. The evidenced flows require debugging, folder installation, VSIX installation, or copying to the extensions folder (E-QEP-01 through E-QEP-04). | Primary evidence establishes automatic discovery/activation from this repository location. |
| X-QEP-DEVELOPMENT-HOST-AS-ORDINARY-INSTALL | Using only F5/Extension Development Host while claiming the actor is installed in the owner's pre-existing ordinary VS Code window. | The documented mechanism opens a new development window; it does not establish ordinary-window persistent installation (E-QEP-01). | The accepted deployment explicitly runs the target chat in Extension Development Host, or a separate ordinary-window install path is added. |
| X-QEP-PROPOSED-API-REQUIRED | Requiring Insiders and a proposed API solely for workspace file reading/watching or generic `executeCommand` invocation. | Those operations are documented stable surfaces; adding `enabledApiProposals` would impose an unnecessary distribution restriction (E-QEP-07 through E-QEP-10). | The eventual selected chat submission mechanism itself requires a named proposed API. |
| X-QEP-WEB-ONLY-NODE-MAIN | Deploying only the candidate's Node.js `main` entry to web-only VS Code and claiming the same local-file actor. | Web-only VS Code supplies the browser host, which requires a `browser` entry; no browser signal-access or chat-command evidence was examined (E-QEP-05). | A browser implementation and the required signal/command capabilities are established for that distribution. |
| X-QEP-PACKAGING-CLOSES-CHAT | Treating successful local installation plus command invocation as proof of same-session agent-mode submission or safe targeting with hidden/multiple chats. | This oversteps the source evidence and fails R-CHAT-SUBMISSION/R-SESSION-SAFETY if presented as a completed chain. The open obligations belong to Q-CHAT-SUBMISSION and Q-SESSION-SAFETY (E-QEP-11). | Those questions supply the required versioned demonstration and destination matrix. |

## Candidate entry proposed for integration

**C-QEP-LOCAL-NODE-ACTOR** is the complete candidate bridge recorded above: exact sources, mechanism, A1–A6 assumptions, participants at every lifecycle event, costs, and examined cases are all in the candidate section. Its selected persistent form is local VSIX, with direct folder installation as the source-folder alternative and Extension Development Host for development only. Its stable composition is not proposed for Marketplace publication and does not declare an API proposal.

## Answer

**Yes, with explicit runtime and submission-boundary limits.** A small unpublished extension whose source folder lives under `paynless` can be loaded locally without Marketplace publication and can perform the Step 4 actor role. For persistent use in the ordinary VS Code window, package it with `vsce package` and install the local VSIX, or use **Developer: Install Extension from Location** on the extension folder. Copying to the per-user extension directory is also documented. **Debug: Start Debugging** is a separate Extension Development Host path for development, not an ordinary-window installation. Merely placing the folder in the repository is not an evidenced loading mechanism (E-QEP-01 through E-QEP-04).

On desktop VS Code, use a Node.js `main` extension with a compatible non-wildcard `engines.vscode` and `onStartupFinished` activation. At activation, read any existing error/activity signal files, then watch narrow paths for changes using the stable filesystem APIs. The official sample and stable watcher declaration establish signal reading and change observation; no proposed API is needed. The host must be able to see the signal files, which is straightforward for a local workspace but requires deliberate `extensionKind`/path placement in remote scenarios. A Node-only candidate is not established for web-only VS Code (E-QEP-05 through E-QEP-09).

For the preferred submission path, the extension can call stable `vscode.commands.executeCommand` for `workbench.action.chat.open` with the proposed `{ query: "Continue", isPartialQuery: false }` arguments. At examined source rev `99489178`, that command is registered and the non-partial branch calls `acceptInput`, so there is implementation evidence for the invocation target as well as stable API evidence for reaching it. This command/options contract is workbench implementation evidence, not a proposed API and not a demonstrated stable cross-version chat-submission contract. The running VS Code/Copilot version must be pinned and checked; the companion source manifest's `1.124.0` value is not evidence about the owner's installed Stable build (E-QEP-08, E-QEP-11).

Accordingly, **no packaging or proposed-API obstruction prevents the permitted local desktop actor**. If direct folder loading is unavailable, the evidenced permitted alternative is a locally packaged and installed VSIX. Only if another research question selects an actual proposed API would the actor require Insiders, `enabledApiProposals`, matching declarations, and proposed-API enablement; local VSIX sharing still avoids Marketplace publication under those restrictions (E-QEP-02, E-QEP-10).

This completes Q-EXTENSION-PACKAGING's Step 4 completion condition: a permitted local actor and its limits are established. It does **not** complete Step 2 or Step 3. Same-existing-chat/session/agent-mode submission remains Q-CHAT-SUBMISSION; active-chat identity, multiple sessions, and hidden-view safety remain Q-SESSION-SAFETY. Failure classification and send limits likewise remain with their assigned questions.

Model signature: OpenAI GPT-5.2-Codex (Devin subagent).
