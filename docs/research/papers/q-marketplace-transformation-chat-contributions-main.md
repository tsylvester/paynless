# Captured primary sources: native chat contributions and plugin distinction

Question: `Q-MARKETPLACE-TRANSFORMATION` only.

These official `microsoft/vscode-docs` sources were fetched from raw `main` URLs. Each exact document identity is its ContentId plus DateApproved `12/15/2026`. No immutable commit is asserted for the mutable branch. Omissions are marked with `...`; long prose is sometimes abridged and editorial summaries are explicit. JSON declarations are unchanged unless described as subsets.

## Source 1 identity: Contribution Points

- Path: `api/references/contribution-points.md`; ContentId `2F27A240-8E36-4CC2-973C-9A1D8069F83F`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/references/contribution-points.md
- Passages: `chatAgents`, `chatInstructions`, `chatPromptFiles`, `chatSkills`, and `configuration` path, metadata, and settings rules.

## Source 2 identity: Agent Skills reference

- Path: `docs/agents/reference/agent-skills-reference.md`; ContentId `4a7e9c21-5b3f-4e8d-9a12-7c6b4d2f8e35`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/docs/agents/reference/agent-skills-reference.md
- Passages: project locations, required/optional skill fields, resource references, and extension contributions.

## Source 3 identity: Custom agent file reference

- Path: `docs/agents/reference/custom-agent-file-reference.md`; ContentId `30510047-1b9d-4df0-ba48-308f514f3592`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/docs/agents/reference/custom-agent-file-reference.md
- Passages: workspace formats and harness-compatibility warning.

## Source 4 identity: Agent plugins in VS Code

- Path: `docs/agent-customization/agent-plugins.md`; ContentId `f9b2c4e3-8a7d-4e1f-b5c3-2d9a6f8e4b71`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/docs/agent-customization/agent-plugins.md
- Passage: agent plugins are distinct from VS Code extensions.

---

# Contribution Points (examined source passages)

## contributes.chatAgents

Contributes custom agents for Copilot Chat. Custom agents are pre-configured AI personas with specific instructions and tool restrictions. Use this contribution point to bundle reusable custom agents with your extension.

Each entry requires a `path` to a `.agent.md` file relative to the extension root. You can optionally specify a `when` clause. Specify the agent's `name`, `description`, `tools`, and `model` frontmatter rather than in the contribution point.

### chatAgents properties

| Property | Type | Required | Description |
| -------- | ---- | -------- | ----------- |
| `path` | `string` | Yes | Path to the `.agent.md` file relative to the extension root. The path must resolve to a location inside the extension. |
| `when` | `string` | No | A when clause context condition that must be true for this entry to be enabled. |
| `sessionTypes` | `string[]` | No | The chat session types where this agent should be offered. |

## contributes.chatInstructions

Contributes instructions files for Copilot Chat. Each entry requires a `path` to a Markdown file relative to the extension root. You can optionally specify a `when` clause. Specify the `name` and `description` metadata inside the Markdown file itself rather than in the contribution point.

## contributes.chatPromptFiles

Contributes prompt files for Copilot Chat. Prompt files are reusable chat prompts that users can invoke as slash commands in chat.

Each entry requires a `path` to a Markdown file relative to the extension root. You can optionally specify a `when` clause. Specify the `name` and `description` metadata inside the Markdown file itself rather than in the contribution point.

The `path` must resolve to a location inside the extension.

## contributes.chatSkills

Contributes Agent Skills for Copilot Chat. Agent Skills are folders of instructions, scripts, and resources that Copilot can load when relevant to perform specialized tasks. Use this contribution point to bundle reusable skills with your extension.

Each entry requires a `path` to a `SKILL.md` file relative to the extension root. The `SKILL.md` file must follow the Agent Skills specification, and its `name` field must match the parent directory name. You can optionally specify a `when` clause to conditionally enable the skill.

### chatSkills properties

| Property | Type | Required | Description |
| -------- | ---- | -------- | ----------- |
| `path` | `string` | Yes | Path to the `SKILL.md` file relative to the extension root. The path must resolve to a location inside the extension, and the parent directory name must match the `name` field in `SKILL.md`. |
| `when` | `string` | No | A when clause condition that must be true for this entry to be enabled. |

## contributes.configuration

Contribute settings that will be exposed to the user. The user will be able to set these configuration options in the Settings editor or by editing a settings.json file directly.

This section can either be a single object, representing a single category of settings, or an array of objects, representing multiple categories of settings.

You can read these values from your extension using `vscode.workspace.getConfiguration('myExtension')`.

# Agent Skills reference (examined source passages)

## Skill locations

For the Copilot harness, project skills are in `.github/skills/` and personal skills in `~/.copilot/skills/`. Each skill has its own directory containing `SKILL.md`.

## SKILL.md file format

Required header fields:

- `name`: a unique lowercase identifier containing only letters, numbers, and hyphens; it must match the parent directory name and has a 64-character maximum.
- `description`: what the skill does and when to use it, with a 1024-character maximum.

Optional fields include `argument-hint`, `user-invocable`, and `disable-model-invocation`. `disable-model-invocation: true` requires manual invocation through the slash command rather than automatic relevance-based loading.

The body can reference included scripts or resources. For files within the skill directory, use paths relative to the `SKILL.md` file and Unix-style `/` separators for portability.

## Contribute skills from extensions

Extensions can contribute skills using the `chatSkills` contribution point in their `package.json`. The path must point to a directory that contains a `SKILL.md` file, following the Agent Skills specification.

The documented registration points `path` at `./skills/my-skill/SKILL.md`; the parent directory name must match the frontmatter `name` or the skill is not loaded.

# Custom agent file reference (examined source passages)

Workspace custom agents normally use `.github/agents` with `.agent.md` or `.md` files. Workspace Claude-format agents use `.claude/agents` with `.md` files in the Claude agent format.

## Harness compatibility

The selected agent harness determines which fields and tool names take effect. A shared file location does not imply identical behavior across harnesses.

Local supports VS Code tool names, subagent configuration, handoffs, and agent-scoped hooks. Copilot supports custom agent configuration through its runtime and has field-specific conversion limits. Claude uses its own agent format and runtime behavior.

The guide instructs authors to select the intended harness before editing and then try the agent in that harness. Editor feedback does not replace checking which tools and skills the running agent can use.

# Agent plugins in VS Code (examined source passage)

Agent plugins package related customizations, such as skills, agents, and tool integrations, so users can install them together.

> [!IMPORTANT]
> Agent plugins are distinct from VS Code extensions. To install an extension from the VS Marketplace, use `vscode:extension/<publisher>.<extensionName>`.

The plugin guide separately describes plugin marketplaces and `chat-plugin` deep links. Those are not the `vscode:extension` installation route.
