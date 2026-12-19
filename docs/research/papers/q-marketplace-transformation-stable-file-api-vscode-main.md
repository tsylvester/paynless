# Captured primary source: stable VS Code filesystem and extension-resource API

Question: `Q-MARKETPLACE-TRANSFORMATION` only.

- Source: official `microsoft/vscode`, `src/vscode-dts/vscode.d.ts`, fetched from the mutable `main` branch.
- Companion version evidence: the fetched `microsoft/vscode/main/package.json` declared `version: "1.152.0"`. This identifies the examined development tree, not a numbered Stable release or a proposed minimum engine.
- Fetched declarations: https://raw.githubusercontent.com/microsoft/vscode/main/src/vscode-dts/vscode.d.ts
- Fetched companion manifest: https://raw.githubusercontent.com/microsoft/vscode/main/package.json
- Version limit: no commit SHA was established; the declarations below are the capture. This file is the stable `vscode.d.ts`, not a `vscode.proposed.*` declaration. Unrelated methods and comments are omitted without altering the retained signatures.
- Passages: `ExtensionContext.extensionUri`, `workspace.fs` directory/file/copy operations, and `window.showOpenDialog`. Omissions are marked with `...`.

---

# `vscode.d.ts` (examined declaration excerpts)

Within `ExtensionContext`:

```ts
	/**
	 * The uri of the directory containing the extension.
	 */
	readonly extensionUri: Uri;

	/**
	 * The absolute file path of the directory containing this extension. Shorthand
	 * notation for {@link TextDocument.uri ExtensionContext.extensionUri.fsPath} (independent of the uri scheme).
	 */
	readonly extensionPath: string;
```

Within the `FileSystem` interface exposed as `workspace.fs`:

```ts
	/**
	 * The file system interface exposes the editor's built-in and contributed
	 * {@link FileSystemProvider file system providers}. It allows extensions to work
	 * with files from the local disk as well as files from remote places, like the
	 * remote extension host or ftp-servers.
	 *
	 * *Note* that an instance of this interface is available as {@linkcode workspace.fs}.
	 */
	export interface FileSystem {
		stat(uri: Uri): Thenable<FileStat>;
		readDirectory(uri: Uri): Thenable<[string, FileType][]>;

		/**
		 * Create a new directory (Note, that new files are created via `write`-calls).
		 *
		 * *Note* that missing directories are created automatically, e.g this call has
		 * `mkdirp` semantics.
		 */
		createDirectory(uri: Uri): Thenable<void>;
		readFile(uri: Uri): Thenable<Uint8Array>;
		writeFile(uri: Uri, content: Uint8Array): Thenable<void>;

		/**
		 * Copy files or folders.
		 *
		 * @param source The existing file.
		 * @param target The destination location.
		 * @param options Defines if existing files should be overwritten.
		 */
		copy(source: Uri, target: Uri, options?: {
			/**
			 * Overwrite the file if it does exist.
			 */
			overwrite?: boolean;
		}): Thenable<void>;
	}
```

[Unrelated filesystem methods and comments are omitted; the method signatures above are unchanged.]

Within `window`:

```ts
	/**
	 * Shows a file open dialog to the user which allows to select a file
	 * for opening-purposes.
	 *
	 * @param options Options that control the dialog.
	 * @returns A promise that resolves to the selected resources or `undefined`.
	 */
	export function showOpenDialog(options?: OpenDialogOptions): Thenable<Uri[] | undefined>;
```

# Companion `package.json` version excerpt

```json
{
  "name": "code-oss-dev",
  "version": "1.152.0"
}
```
