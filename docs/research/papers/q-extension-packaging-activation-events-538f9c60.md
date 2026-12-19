# Captured primary source: Activation Events

- Source: `microsoft/vscode-docs`, `api/references/activation-events.md`.
- Revision: `538f9c60` (abbreviated Git revision used by the fetched raw URL).
- Document identity: ContentId `C83BB647-A37E-45CE-BA4C-837B397C2ABE`; DateApproved `7/15/2026`.
- Fetched from: https://raw.githubusercontent.com/microsoft/vscode-docs/538f9c60/api/references/activation-events.md
- Capture scope: activation model and complete `onStartupFinished` section; unrelated activation events omitted.

---

# Activation Events

**Activation Events** is a set of JSON declarations that you make in the `activationEvents` field of `package.json` [Extension Manifest](/api/references/extension-manifest). Your extension becomes activated when the **Activation Event** happens.

## onStartupFinished

This activation event is emitted and interested extensions will be activated **some time after** VS Code starts up. This is similar to the `*` activation event, but it will not slow down VS Code startup. Currently, this event is emitted after all the `*` activated extensions have finished activating.

```json
"activationEvents": [
    "onStartupFinished"
]
```
