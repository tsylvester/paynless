# Captured primary sources: stable file observation APIs

This capture holds the two primary sources used for file observation. Ellipses mark omitted source text.

## Source A: `workspace.fs.readFile` consumer sample

- Source: `microsoft/vscode-extension-samples`, `fsconsumer-sample/src/extension.ts` and `fsconsumer-sample/package.json`.
- Revision: `0b3a31bf2bdd388ac4fdc0ccea2fb1315abfe3e3`.
- Fetched from: https://raw.githubusercontent.com/microsoft/vscode-extension-samples/0b3a31bf2bdd388ac4fdc0ccea2fb1315abfe3e3/fsconsumer-sample/src/extension.ts
- Manifest fetched from: https://raw.githubusercontent.com/microsoft/vscode-extension-samples/0b3a31bf2bdd388ac4fdc0ccea2fb1315abfe3e3/fsconsumer-sample/package.json
- Capture scope: the complete read/write command and relevant manifest fields.

```ts
// Command #3 - Write and read a file
// * shows how to derive a new file-uri from a folder-uri
// * shows how to convert a string into a typed array and back
vscode.commands.registerCommand('fs/readWriteFile', async function () {

	if (!vscode.workspace.workspaceFolders) {
		return vscode.window.showInformationMessage('No folder or workspace opened');
	}

	const writeStr = '1€ is 1.12$ is 0.9£';
	const writeData = Buffer.from(writeStr, 'utf8');

	const folderUri = vscode.workspace.workspaceFolders[0].uri;
	const fileUri = folderUri.with({ path: posix.join(folderUri.path, 'test.txt') });

	await vscode.workspace.fs.writeFile(fileUri, writeData);

	const readData = await vscode.workspace.fs.readFile(fileUri);
	const readStr = Buffer.from(readData).toString('utf8');

	vscode.window.showInformationMessage(readStr);
	vscode.window.showTextDocument(fileUri);
});
```

The same source file begins with:

```ts
import * as vscode from 'vscode';
import { posix } from 'path';
```

The sample manifest contains:

```json
{
	"name": "vscode-memfs",
	"description": "Showcase for using the workspace.fs.-API which allows reading and writing files and folder",
	"engines": {
		"vscode": "^1.37.0"
	},
	"main": "./out/src/extension",
	"devDependencies": {
		"@types/vscode": "^1.37.0"
	}
}
```

The full fetched manifest contains no `enabledApiProposals` field; the JSON above is an excerpt, not the complete manifest.

## Source B: stable `vscode.d.ts` watcher contract

- Source: `microsoft/vscode`, `src/vscode-dts/vscode.d.ts`.
- Revision: `99489178` (abbreviated Git revision used by the fetched raw URL).
- Fetched from: https://raw.githubusercontent.com/microsoft/vscode/99489178/src/vscode-dts/vscode.d.ts
- Capture scope: watcher behavior and disposal contract; overload signatures and unrelated watcher details omitted.

```
Creates a file system watcher that is notified on file events (create, change, delete)
depending on the parameters provided.

By default, all opened {@link workspace.workspaceFolders workspace folders} will be watched
for file changes recursively.

Additional paths can be added for file watching by providing a {@link RelativePattern} with
a `base` path to watch. If the path is a folder and the `pattern` is complex (e.g. contains
`**` or path segments), it will be watched recursively and otherwise will be watched
non-recursively (i.e. only changes to the first level of the path will be reported).

*Note* that paths that do not exist in the file system will be monitored with a delay until
created and then watched depending on the parameters provided. If a watched path is deleted,
the watcher will suspend and not report any events until the path is created again.

If possible, keep the use of recursive watchers to a minimum because recursive file watching
is quite resource intense.

Providing a `string` as `globPattern` acts as convenience method for watching file events in
all opened workspace folders. It cannot be used to add more folders for file watching, nor will
it report any file events from folders that are not part of the opened workspace folders.

*Note* that case-sensitivity of the {@link globPattern} parameter will depend on the file system
where the watcher is running: on Windows and macOS the matching will be case-insensitive and
on Linux it will be case-sensitive.

Optionally, flags to ignore certain kinds of events can be provided.

To stop listening to events the watcher must be disposed.
```

The fetched declaration file is the stable `src/vscode-dts/vscode.d.ts`, not a `vscode.proposed.*.d.ts` file.
