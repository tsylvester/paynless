# Captured primary source: Using Proposed API

Question: `Q-MARKETPLACE-TRANSFORMATION` only.

- Source: official `microsoft/vscode-docs`, `api/advanced-topics/using-proposed-api.md`.
- Exact document identity: ContentId `f4d4e9e0-8901-405c-aaf5-faa16c32588b`; DateApproved `12/15/2026`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/advanced-topics/using-proposed-api.md
- Version limit: this is the fetched mutable-`main` text; no commit SHA is invented.
- Capture scope: all substantive sections, with long command examples, image markup, and some prose abridged or summarized rather than reproduced in full.

---

# Using Proposed API (examined substantive source text)

At Visual Studio Code, we take Extension API compatibility seriously. We give our best effort to avoid breaking API changes, and extension authors could expect published extensions to continue to work. However, this puts great limitation on us: once we introduce an API, we cannot easily change it anymore.

Proposed APIs solve the problem for us. Proposed APIs are a set of unstable APIs that are implemented in VS Code but not exposed to the public as stable APIs does. They are **subject to change**, **only available in Insiders distribution** and **should not be used in published extensions**. Nevertheless, extension authors could test these new APIs in local development and provide feedback to VS Code team to iterate on an API. Eventually, proposed APIs find their way into the stable API and becomes available for all extensions.

## Using a proposed API

These are the steps for testing a proposed API in local extension development:

- Use Insiders release of VS Code.
- To your `package.json`, add `"enabledApiProposals": ["<proposalName>"]`.
- Copy the corresponding `vscode.proposed.<proposalName>.d.ts` files into your project's source location.

The `@vscode/dts` CLI utility allows you to quickly download the latest `vscode.proposed.<proposalName>.d.ts` for extension development. It downloads definition files by the proposals listed in your `package.json` file.

## Proposed API incompatibility

On the main branch, the `vscode.proposed.<proposalName>.d.ts` is always compatible with `vscode.d.ts`. However, when you add `vscode.proposed.<proposal>.d.ts` to a project that uses `@types/vscode`, the latest proposal might be incompatible with the version in `@types/vscode`.

The source's alternatives are to remove `@types/vscode` and download the matching main-branch `vscode.d.ts`, or use versioned `@types/vscode` and `@vscode/dts` for an old branch, while noting that the API might have changed.

## Sharing extensions using the proposed API

While you should not publish extensions using the proposed API on the Marketplace, you can still share your extension with your peers by packaging and sharing your extension.

To package your extension, you can run `vsce package` to create a VSIX file of your extension. You can then share this VSIX file to others to install the extension in their VS Code.

For extensions using the proposed API, after installing from your VSIX, you need to quit and relaunch VS Code Insiders from command line with `code-insiders . --enable-proposed-api=<YOUR-EXTENSION-ID>` in your project folder.

If you'd like to set it so that an extension using the proposed API is always available to use on every launch of VS Code Insiders, you can run the **Preferences: Configure Runtime Arguments** command to edit the `.vscode-insiders/argv.json` file to set a list of enabled extensions.
