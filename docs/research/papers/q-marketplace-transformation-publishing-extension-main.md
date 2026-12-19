# Captured primary source: Publishing Extensions

Question: `Q-MARKETPLACE-TRANSFORMATION` only.

- Source: official `microsoft/vscode-docs`, `api/working-with-extensions/publishing-extension.md`.
- Exact document identity: ContentId `7EA90618-43A3-4873-A9B5-61CC131CE4EE`; DateApproved `12/15/2026`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/working-with-extensions/publishing-extension.md
- Version limit: the mutable `main` URL supplied this text; no commit SHA is asserted. The captured passages and document metadata delimit the capture. Long prose is sometimes abridged and editorial summaries are stated as such; commands and JSON/YAML declarations are unchanged unless described as subsets.
- Passages: public versus private distribution, Trusted Publishing, publisher creation, publication, packaging and installation, engine compatibility, Marketplace content, `.vscodeignore`, pre-publishing, pre-releases, platform packages, PAT status, and Windows file attributes. Omissions are marked with `...`.

---

# Publishing Extensions (examined source passages)

Once you have made a high-quality extension, you can publish it to the [VS Code Extension Marketplace](https://marketplace.visualstudio.com/vscode) so others can find, download, and use your extension. Alternatively, you can [package](#packaging-extensions) an extension into the installable VSIX format and share it with other users.

...

### Secure automated publishing to Visual Studio Marketplace

We recommend that extension publishing use federated identity to publish
extensions without storing long-lived secrets such as Personal Access Tokens
(PATs).

| CI/CD provider | Secure publishing method |
| -------------- | ------------------------ |
| GitHub Actions | Publish with GitHub Actions and Trusted Publishing (see below). |
| Azure Pipelines | Publish from Azure Pipelines with Microsoft Entra ID (see below). |
| Other CI/CD providers | Marketplace Trusted Publishing isn't supported. |

Marketplace Trusted Publishing doesn't currently support other OIDC providers.

#### Publish with GitHub Actions and Trusted Publishing

Trusted Publishing uses OpenID Connect (OIDC) to publish from GitHub Actions
without storing a PAT as a repository secret.

First, create a Trusted Publishing policy for the workflow:

1. Sign in to the Visual Studio Marketplace publisher management page.
1. Open the publisher that owns your extension.
1. Select **Trusted Publishing**.
1. Expand **Create**, and enter the policy details: policy name, exact repository owner, repository, workflow filename, and optional exact GitHub environment.
1. Select **Create**.

Next, grant the publishing job permission to request an OIDC token and publish
with `vsce`:

```yaml
jobs:
  publish:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npx @vscode/vsce publish --oidc
```

Trusted Publishing requires `@vscode/vsce` 4.0.0 or later, which requires Node.js 22 or later.

The Marketplace credential expires after 15 minutes. Each GitHub OIDC token can be exchanged only once.

[Long source URLs, action-version details, the private-repository 48-hour activation note, and Azure Pipelines alternative are omitted here; the workflow's required fields and OIDC mechanism are retained.]

...

### Create a publisher

A **publisher** is an identity that can publish extensions to the Visual Studio Code Marketplace. Every extension needs to include a `publisher` identifier in its `package.json` file.

The source directs the extension author to the publisher management page to create a publisher. Its required ID is unique, appears in extension URLs, and cannot be changed once created; its required Name is the unique display name.

### Publish an extension

You can publish an extension in two ways:

1. Automatically, using `vsce publish` command:

    ```bash
    vsce publish
    ```

1. Manually, using `vsce package` to package the extension into the installable VSIX format and then uploading it to the Visual Studio Marketplace publisher management page.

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

* From the Extensions view in VS Code, select **Views and More Actions...**, then **Install from VSIX...**.
* From the command line:

  ```bash
  code --install-extension my-extension-0.0.1.vsix
  code-insiders --install-extension my-extension-0.0.1.vsix
  ```

## Your extension folder

To load an extension, you need to copy the files to your VS Code extensions folder `.vscode/extensions`. On Windows this is `%USERPROFILE%\.vscode\extensions`; on macOS and Linux it is `~/.vscode/extensions`.

## Visual Studio Code compatibility

When authoring an extension, you must specify the versions of VS Code your extension is compatible with. To do this, use the `engines.vscode` property inside `package.json`.

A value of `1.8.0` without a caret means compatibility only with that version. `^1.8.0` means compatibility with `1.8.0` and onwards. You can use `engines.vscode` to ensure the extension only gets installed for clients that contain the API you depend on.

## Advanced usage: Marketplace integration

The source recommends:

- A root `README.md` for the Marketplace page. With a public GitHub `repository` property, `vsce` adjusts relative links using `main` by default; `--githubBranch`, `--baseContentUrl`, and `--baseImagesUrl` are available.
- A root `LICENSE`, plus `CHANGELOG.md` and `SUPPORT.md` for history and support.
- `galleryBanner.color` for the Marketplace header.
- An `icon` relative path to an included PNG of at least 128x128 pixels.

Publisher verification is a separate optional process. The source's prerequisites include one or more extensions on the Marketplace for at least six months and a domain registration at least six months old; verification is not listed as a prerequisite for initial publication.

### Using .vscodeignore

You can create a `.vscodeignore` file to prevent some files from being included in your extension's package. This file is a collection of glob patterns, one per line.

You should ignore all files not needed at runtime. For example, if your extension is written in TypeScript, you should ignore all `**/*.ts` files.

Development dependencies listed in `devDependencies` are automatically ignored.

### Pre-publish step

You can add a pre-publish step to your manifest file, which will be called every time the extension is packaged. The source's example invokes TypeScript through `vscode:prepublish`.

### Pre-release extensions

Users can install pre-release versions of extensions in VS Code or VS Code Insiders to regularly get the latest extension version before the official extension release.

Use `--pre-release` with `vsce package` or `vsce publish`. Only `major.minor.patch` versions are supported, not SemVer pre-release tags. Pre-release and regular versions must be distinct. Pre-release extensions require `engines.vscode >= 1.63.0`.

### Platform-specific extensions

You can publish a separate VSIX for each VS Code platform. This is useful for platform-specific libraries or dependencies, including native Node modules. Specify a target with `--target`; without it, the package is the fallback for all platforms without a platform-specific package.

The documented targets are `win32-x64`, `win32-arm64`, `linux-x64`, `linux-arm64`, `alpine-x64`, `alpine-arm64`, `darwin-x64`, `darwin-arm64`, and `web`.

A VSIX can also be published from a previously packaged file:

```bash
vsce package --target win32-x64
vsce publish --packagePath PATH_TO_WIN32X64_VSIX
```

### Publish an extension using Personal Access Tokens (Not Recommended)

Global PATs in Azure DevOps are retired on January 27, 2027. The source recommends secure automated publishing with federated identity instead of PATs.

### Windows file-attribute limit

When building and publishing an extension from Windows, all files included in the extension package lack POSIX file attributes, including the executable bit. Publishing from Linux and macOS preserves them.

### Uniqueness and package-manager limits

The Marketplace rejects an extension name or display name that already exists. The source says supported extension package managers are npm and yarn v1.
