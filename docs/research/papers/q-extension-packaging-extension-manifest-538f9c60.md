# Captured primary source: Extension Manifest

- Source: `microsoft/vscode-docs`, `api/references/extension-manifest.md`.
- Revision: `538f9c60` (abbreviated Git revision used by the fetched raw URL).
- Document identity: ContentId `C4F184A5-A804-4B0B-9EBA-AFE83B88EE49`; DateApproved `7/15/2026`.
- Fetched from: https://raw.githubusercontent.com/microsoft/vscode-docs/538f9c60/api/references/extension-manifest.md
- Capture scope: required manifest and runtime fields; unrelated fields omitted. The source table is reproduced only in the rows needed for this answer.

---

# Extension Manifest

Every Visual Studio Code extension needs a manifest file `package.json` at the root of the extension directory structure.

## Fields

| Name | Required | Type | Details |
| --- | :---: | --- | --- |
| `name` | Y | `string` | The name of the extension - should be all lowercase with no spaces. The name must be unique to the Marketplace. |
| `version` | Y | `string` | [SemVer](https://semver.org/) compatible version. |
| `publisher` | Y | `string` | The [publisher identifier](/api/working-with-extensions/publishing-extension#publishing-extensions) |
| `engines` | Y | `object` | An object containing at least the `vscode` key matching the versions of VS Code that the extension is [compatible](/api/working-with-extensions/publishing-extension#visual-studio-code-compatibility) with. Cannot be `*`. For example: `^0.10.5` indicates compatibility with a minimum VS Code version of `0.10.5`. |
| `main` |  | `string` | The entry point to your extension. |
| `browser` |  | `string` | The entry point to your [Web extension](/api/extension-guides/web-extensions). |
| `activationEvents` |  | `array` | An array of the [activation events](/api/references/activation-events) for this extension. |
