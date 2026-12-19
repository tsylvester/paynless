# Captured primary sources: manifest, anatomy, and commands

Question: `Q-MARKETPLACE-TRANSFORMATION` only.

All three sources are official `microsoft/vscode-docs` texts fetched from their raw `main` branch URLs. Each source's exact document identity is its ContentId plus DateApproved `12/15/2026`; the branch URL is mutable, so the captured passages below, rather than an unestablished commit SHA, delimit this capture. Omissions are marked with `...`; long prose and tables are sometimes abridged, with editorial notes in square brackets. Code and JSON declarations are unchanged unless explicitly described as subsets.

## Source 1 identity: Extension Manifest

- Path: `api/references/extension-manifest.md`.
- ContentId: `C4F184A5-A804-4B0B-9EBA-AFE83B88EE49`.
- DateApproved: `12/15/2026`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/references/extension-manifest.md
- Passages: required/runtime fields, complete-manifest example, and Marketplace presentation.

## Source 2 identity: Extension Anatomy

- Path: `api/get-started/extension-anatomy.md`.
- ContentId: `8027f6fb-6c9e-4106-8ef1-f9b0ba1b7085`.
- DateApproved: `12/15/2026`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/get-started/extension-anatomy.md
- Passages: file structure, manifest, entry file, lifecycle, and type declarations.

## Source 3 identity: Commands

- Path: `api/extension-guides/command.md`.
- ContentId: `995c7085-5fc0-44e0-a171-30a759c0b7da`.
- DateApproved: `12/15/2026`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/extension-guides/command.md
- Passages: programmatic execution, registration, and user-facing contributions.

---

# Extension Manifest (examined source passages)

Every Visual Studio Code extension needs a manifest file `package.json` at the root of the extension directory structure.

## Fields

| Name | Required | Type | Details |
| --- | :---: | --- | --- |
| `name` | Y | `string` | The name of the extension - should be all lowercase with no spaces.<br>The name must be unique to the Marketplace. |
| `version` | Y | `string` | [SemVer](https://semver.org/) compatible version. |
| `publisher` | Y | `string` | The publisher identifier. |
| `engines` | Y | `object` | An object containing at least the `vscode` key matching the versions of VS Code that the extension is compatible with. Cannot be `*`. |
| `license` | | `string` | If you do have a `LICENSE` file in the root of your extension, the value for `license` should be `"SEE LICENSE IN <filename>"`. |
| `displayName` | | `string` | The display name for the extension used in the Marketplace.<br>The display name must be unique to the Marketplace. |
| `description` | | `string` | A short description of what your extension is and does. |
| `main` | | `string` | The entry point to your extension. |
| `browser` | | `string` | The entry point to your Web extension. |
| `contributes` | | `object` | An object describing the extension's contributions. |
| `activationEvents` | | `array` | An array of the activation events for this extension. |
| `dependencies` | | `object` | Any runtime Node.js dependencies your extensions needs. |
| `devDependencies` | | `object` | Any development Node.js dependencies your extension needs. |
| `extensionKind` | | `array` | An array that indicates where the extension should run in remote configurations. Values are `ui`, `workspace`, or both, with order setting preference. |
| `scripts` | | `object` | npm scripts plus VS Code-specific fields such as `vscode:prepublish`. |
| `icon` | | `string` | The path to the icon of at least 128x128 pixels (256x256 for Retina screens). |
| `capabilities` | | `object` | Capabilities in limited workspaces: `untrustedWorkspaces` and `virtualWorkspaces`. |

[The source table's links and unrelated optional fields are omitted in this normalized excerpt; see the complete-manifest example below for the source's exact `repository`, `bugs`, and `homepage` shape.]

...

Have a `README.md` Markdown file in your extension's root folder and we will include the contents in the body of the extension details (on the Marketplace). You can provide relative path image links in the `README.md`.

Provide a good display name and description. This is important for the Marketplace and in product displays. These strings are also used for text search in VS Code and having relevant keywords will help a lot.

Set a `category` for your extension. Extensions in the same `category` are grouped together on the Marketplace which improves filtering and discovery.

The complete-manifest example includes:

```json
{
  "license": "SEE LICENSE IN LICENSE.txt",
  "bugs": {
    "url": "https://github.com/microsoft/vscode-wordcount/issues",
    "email": "sean@contoso.com"
  },
  "repository": {
    "type": "git",
    "url": "https://github.com/microsoft/vscode-wordcount.git"
  },
  "homepage": "https://github.com/microsoft/vscode-wordcount/blob/main/README.md"
}
```

[This last JSON is the source's `bugs`/`repository`/`homepage` subset, not a claim that those optional fields are mandatory.]

# Extension Anatomy (examined source passages)

## Extension File Structure

The documented extension contains `.vscode/launch.json` and `tasks.json`, `.gitignore`, `README.md`, `src/extension.ts`, `package.json`, and `tsconfig.json`.

Each VS Code extension must have a `package.json` as its Extension Manifest. It contains a mix of Node.js fields such as `scripts` and `devDependencies` and VS Code-specific fields such as `publisher`, `activationEvents`, and `contributes`.

The guide's most important fields are:

- `name` and `publisher`: VS Code uses `<publisher>.<name>` as a unique ID for the extension.
- `main`: The extension entry point.
- `activationEvents` and `contributes`: Activation Events and Contribution Points.
- `engines.vscode`: This specifies the minimum version of VS Code API that the extension depends on.

The example declares `main: "./out/extension.js"`, a contributed command, `vscode:prepublish`, `compile`, and `watch` scripts, and development dependencies including `@types/vscode` and `typescript`.

## Extension Entry File

The extension entry file exports two functions, `activate` and `deactivate`. `activate` is executed when your registered **Activation Event** happens. `deactivate` gives you a chance to clean up before your extension becomes deactivated. For many extensions, explicit cleanup may not be required, and the `deactivate` method can be removed. However, if an extension needs to perform an operation when VS Code is shutting down or the extension is disabled or uninstalled, this is the method to do so.

The VS Code extension API is declared in the `@types/vscode` type definitions. The version of the `vscode` type definitions is controlled by the value in the `engines.vscode` field in `package.json`.

The example registers a command with `vscode.commands.registerCommand` and pushes the resulting disposable into `context.subscriptions`.

# Commands (examined source passages)

## Using Commands

VS Code includes built-in commands that extensions can use to interact with the editor, control the UI, or perform background operations. Many extensions also expose core functionality as commands.

### Programmatically executing a command

The `vscode.commands.executeCommand` API programmatically executes a command. This lets you use VS Code's built-in functionality and build on extensions such as VS Code's built-in Git and Markdown extensions.

Some commands take arguments that control their behavior. Commands may also return a result.

### Registering a command

`vscode.commands.registerCommand` binds a command ID to a handler function in your extension. The handler is invoked whenever that command is executed programmatically, from the UI, or through a keybinding. The guide pushes the registration into `context.subscriptions`.

### Creating a user facing command

`vscode.commands.registerCommand` only binds a command ID to a handler function. To expose this command in the Command Palette so it is discoverable by users, you also need a corresponding command contribution in your extension's `package.json`:

```json
{
  "contributes": {
    "commands": [
      {
        "command": "myExtension.sayHello",
        "title": "Say Hello"
      }
    ]
  }
}
```

The `commands` contribution tells VS Code that your extension provides a given command and should be activated when that command is invoked, and also lets you control how the command is displayed in the UI.

Extensions targeting VS Code versions prior to 1.74.0 must explicitly register an `onCommand` activation event for user-facing commands.
