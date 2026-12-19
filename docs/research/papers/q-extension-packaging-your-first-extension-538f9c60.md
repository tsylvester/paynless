# Captured primary source: Your First Extension

- Source: `microsoft/vscode-docs`, `api/get-started/your-first-extension.md`.
- Revision: `538f9c60` (abbreviated Git revision used by the fetched raw URL).
- Document identity: ContentId `DC915D6C-13D4-4022-9101-57C4A4118B07`; DateApproved `7/15/2026`.
- Fetched from: https://raw.githubusercontent.com/microsoft/vscode-docs/538f9c60/api/get-started/your-first-extension.md
- Capture scope: passages relevant to development loading and engine compatibility; unrelated passages omitted.

---

# Your First Extension

Inside the editor, open `src/extension.ts` and press `kb(workbench.action.debug.start)` or run the command **Debug: Start Debugging** from the Command Palette (`kb(workbench.action.showCommands)`). This will compile and run the extension in a new **Extension Development Host** window.

Run the **Hello World** command from the Command Palette (`kb(workbench.action.showCommands)`) in the new window:

[Video element omitted.]

You should see the `Hello World from HelloWorld!` notification showing up. Success!

If you aren't able to see the **Hello World** command in the debug window, check the `package.json` file and make sure that `engines.vscode` version is compatible with the installed version of VS Code.

## Developing the extension

Let's make a change to the message:

1. Change the message from "Hello World from HelloWorld!" to "Hello VS Code" in `extension.ts`.
1. Run **Developer: Reload Window** in the new window.
1. Run the **Hello World** command again.

You should see the updated message showing up.
