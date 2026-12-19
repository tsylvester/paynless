# Captured primary sources: runtime, activation, and workspace capabilities

Question: `Q-MARKETPLACE-TRANSFORMATION` only.

These official `microsoft/vscode-docs` sources were fetched from raw `main` URLs. Each exact document identity is its ContentId plus DateApproved `12/15/2026`. The mutable branch is not represented as an immutable commit. Omissions are marked with `...`; long prose is sometimes abridged and editorial summaries are explicit.

## Source 1 identity: Extension Host

- Path: `api/advanced-topics/extension-host.md`; ContentId `106AA11C-DB26-493A-9E3C-16F513B2AEC8`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/advanced-topics/extension-host.md
- Passages: Node/browser hosts, `main`/`browser`, `extensionKind`, and lazy activation.

## Source 2 identity: Activation Events

- Path: `api/references/activation-events.md`; ContentId `C83BB647-A37E-45CE-BA4C-837B397C2ABE`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/references/activation-events.md
- Passages: implicit command activation and `onStartupFinished`.

## Source 3 identity: Workspace Trust Extension Guide

- Path: `api/extension-guides/workspace-trust.md`; ContentId `31f461b7-c216-414a-b701-78c205fde8a8`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/extension-guides/workspace-trust.md
- Passages: trust declarations, workspace-controlled content, defaults, runtime gates, and hidden commands.

## Source 4 identity: Virtual Workspaces

- Path: `api/extension-guides/virtual-workspaces.md`; ContentId `c64264b1-09cd-4680-b0dc-9f0f7803e451`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/extension-guides/virtual-workspaces.md
- Passages: executable extensions, URI/filesystem constraints, capability declarations, and defaults.

---

# Extension Host (examined source passages)

The **Extension Host** is responsible for running extensions.

## Extension Host configurations

* local – A Node.js extension host running locally, on the same machine as the user interface.
* web – A web extension host running in the browser or locally, on the same machine as the user interface.
* remote – A Node.js extension host running remotely in a container or a remote location.

VS Code on the desktop has local and web extension hosts. VS Code with remote configurations has local, web, and remote hosts. VS Code for the Web has only the web host; VS Code for the Web with Codespaces has web and remote hosts.

### Extension Host runtimes

* Node.js - Extensions are running in a Node.js runtime. Used by the local and remote extension hosts. Extensions need a `main` entry file to run in it.
* Browser - Extensions are running in Browser WebWorker runtime. Used by the web extension host. Extensions need a `browser` entry file to run in it.

### Preferred extension location

The extension host where an extension is loaded depends on available hosts, the extension's capabilities and contributions, where it is installed, and its `extensionKind` preference.

* `"extensionKind": ["workspace"]` — Indicates the extension requires access to workspace contents and therefore needs to run where the workspace is located.
* `"extensionKind": ["ui", "workspace"]` — Indicates a preference for the local UI host without a hard local-only requirement.
* `"extensionKind": ["workspace", "ui"]` — Indicates a preference for the workspace host without a hard workspace-content requirement.
* `"extensionKind": ["ui"]` — Indicates the extension **must** run close to the UI.

If an extension is web-only, it will always run on the web extension host. The guide recommends not defining `extensionKind` in that case.

## Stability and Performance

VS Code lets extensions declare their Activation Events and loads them lazily.

# Activation Events (examined source passages)

## onCommand

Beginning with VS Code 1.74.0, commands contributed by your extension do not require a corresponding `onCommand` activation event declaration for your extension to be activated.

## onStartupFinished

This activation event is emitted and interested extensions will be activated **some time after** VS Code starts up. This is similar to the `*` activation event, but it will not slow down VS Code startup. Currently, this event is emitted after all the `*` activated extensions have finished activating.

```json
"activationEvents": [
    "onStartupFinished"
]
```

# Workspace Trust Extension Guide (examined source passages)

Workspace Trust is driven by the security risks associated with unintended code execution when a user opens a workspace. VS Code offers static declaration and API support.

The manifest supports:

```typescript
capabilities:
  untrustedWorkspaces:
    { supported: true } |
    { supported: false, description: string } |
    { supported: 'limited', description: string, restrictedConfigurations?: string[] }
```

`true` means full support in Restricted Mode; `false` disables the extension until trust is granted; `'limited'` enables only features safe in Restricted Mode. A description explains why trust is needed.

The review questions include whether the extension relies on opened-workspace files, treats workspace contents as code, or uses workspace settings that determine code execution.

An extension that does not contribute a Workspace Trust declaration is treated as not supporting Workspace Trust and is disabled in Restricted Mode. The guide nevertheless recommends an explicit declaration.

With `supported: false`, the extension does not activate until trust is given. With `'limited'`, use `workspace.isTrusted` and `workspace.onDidGrantWorkspaceTrust` to gate features.

A command can still be called even if it is not presented in the UI, so trust-sensitive commands must be blocked in code or not registered, not merely hidden with a `when` clause.

# Virtual Workspaces (examined source passages)

Virtual workspace resources may not be located on local disk. Extensions with a `main` entry point require inspection and possibly modification; purely declarative extensions can run without modification.

The review guidance says:

* Never assume that the URI scheme is `file`. `URI.fsPath` can only be used when the URI scheme is `file`.
* Look for use of the Node `fs` module and, if possible, use `vscode.workspace.fs`, which delegates to the appropriate file system provider.
* Check third-party components that depend on `fs` and executables/tasks that may not make sense in a virtual workspace.

The `capabilities.virtualWorkspaces` property can declare `supported: false`, `true`, or `supported: "limited"` with a description. The default is `virtualWorkspaces: true` unless VS Code has a specific extension on its exception list, so an extension that cannot handle virtual resources should make an explicit declaration.

Commands can be hidden with `!virtualWorkspace` and the `resourceScheme` context key. The guide also shows detecting a virtual workspace when all workspace folder URI schemes differ from `file`.
