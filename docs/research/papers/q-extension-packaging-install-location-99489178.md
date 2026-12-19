# Captured primary source: Install Extension from Location registration

- Source: `microsoft/vscode`, `src/vs/workbench/contrib/extensions/browser/extensions.contribution.ts`.
- Revision: `99489178` (abbreviated Git revision used by the fetched raw URL).
- Fetched from: https://raw.githubusercontent.com/microsoft/vscode/99489178/src/vs/workbench/contrib/extensions/browser/extensions.contribution.ts
- Capture scope: action identity, registration, and visibility precondition. Web/desktop installation branches omitted except for the branch marker.

---

```ts
this.registerExtensionAction({
	id: 'workbench.extensions.action.installExtensionFromLocation',
	title: localize2('installExtensionFromLocation', 'Install Extension from Location...'),
	category: Categories.Developer,
	menu: [{
		id: MenuId.CommandPalette,
		when: ContextKeyExpr.or(CONTEXT_HAS_WEB_SERVER, CONTEXT_HAS_LOCAL_SERVER)
	}],
	run: async (accessor: ServicesAccessor) => {
		const extensionManagementService = accessor.get(IWorkbenchExtensionManagementService);
		if (isWeb) {
			// Web and native installation branches omitted from this capture.
		}
	}
});
```

The two comments marked "omitted" above are capture annotations, not source lines. The remaining lines reproduce the examined registration passage. The VS Code 1.74 release-note capture separately records the platform folder-dialog behavior.
