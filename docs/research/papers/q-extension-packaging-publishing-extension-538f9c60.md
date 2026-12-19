# Captured primary source: Publishing Extensions

- Source: `microsoft/vscode-docs`, `api/working-with-extensions/publishing-extension.md`.
- Revision: `538f9c60` (abbreviated Git revision used by the fetched raw URL).
- Document identity: ContentId `7EA90618-43A3-4873-A9B5-61CC131CE4EE`; DateApproved `7/15/2026`.
- Fetched from: https://raw.githubusercontent.com/microsoft/vscode-docs/538f9c60/api/working-with-extensions/publishing-extension.md
- Capture scope: local packaging, installation, and extension-folder passages; Marketplace credential and publication passages omitted. Ellipses below mark omitted source text.

---

# Publishing Extensions

Once you have made a high-quality extension, you can publish it to the [VS Code Extension Marketplace](https://marketplace.visualstudio.com/vscode) so others can find, download, and use your extension. Alternatively, you can [package](#packaging-extensions) an extension into the installable VSIX format and share it with other users.

...

## Packaging extensions

You can choose to package your extension if you want to:

- Test it on your VS Code instance.
- Distribute it without publishing it to the Marketplace.
- Share it with others privately.

Packaging means creating a `.vsix` file that contains your extension. This file can then be installed in VS Code. Some extensions publish `.vsix` files as a part of their GitHub releases.

To package an extension, run the following command in your extension's root folder:

```bash
vsce package
```

This command creates a `.vsix` file in your extension's root folder. For example, `my-extension-0.0.1.vsix`.

For users, to install a `.vsix` file in VS Code:

* From the Extensions view in VS Code:

 1. Go to the Extensions view.
 1. Select **Views and More Actions...**
 1. Select **Install from VSIX...**

* From the command line:

  ```bash
  # if you use VS Code
  code --install-extension my-extension-0.0.1.vsix

  # if you use VS Code Insiders
  code-insiders --install-extension my-extension-0.0.1.vsix
  ```

## Your extension folder

To load an extension, you need to copy the files to your VS Code extensions folder `.vscode/extensions`. Depending on your operating system, this folder has a different location:

- **Windows:** `%USERPROFILE%\.vscode\extensions`
- **macOS:** `~/.vscode/extensions`
- **Linux:** `~/.vscode/extensions`
