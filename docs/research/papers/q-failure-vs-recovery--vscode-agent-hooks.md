# Captured primary-source passages: Configure agent hooks in Visual Studio Code

## Identity and version

- Title: **Configure agent hooks in Visual Studio Code**
- Publisher: Visual Studio Code documentation
- URL: https://code.visualstudio.com/docs/agent-customization/hooks
- Version: live documentation, labelled **Preview** in the captured passage; no VS Code release number is attached to the page. Individual provider implementations may differ.
- Capture scope: relevant passages returned by the primary-source web search during Q-FAILURE-VS-RECOVERY, not the entire page. Direct page fetch was unavailable to this background run.
- Evidence level for the passages below: **reviewed** (the harness-selection and lifecycle guidance was examined).

## Passages examined

The page opens with:

> Preview Agent hooks is in preview and might change before it becomes generally available.

It describes hooks as custom actions at specific points in an agent's workflow and says to use the Agent Customizations editor for the shared Copilot runtime. It cautions:

> Individual provider implementations can have a different lifecycle status and release schedule.

Under “Choose the hook implementation for your session,” it says:

> Select Copilot from the Session Target UI control to use the Copilot harness. VS Code, the GitHub Copilot app, and GitHub Copilot CLI share this harness and its hook format. You do not need to install or use the CLI to configure hooks in the editor.

It then directs the reader to the Copilot hooks reference for command configuration, event inputs, and outputs. Other session targets have different implementations. The captured page identifies the Local harness separately as deprecated; therefore Local-harness hook behavior must not silently be substituted for Copilot-harness observations.

The event-selection passage maps goals to events including `sessionStart`, `userPromptSubmitted`, `preToolUse`, `postToolUse`, `preCompact`, `subagentStart`, `subagentStop`, `agentStop`, and `sessionEnd`. It says `preToolUse` is for inspecting or deciding about a tool call, `postToolUse` for a successful result, and `agentStop` for checking whether the agent should finish its turn. No goal or event for observing a successful model call is listed in the returned passage.

## Use and limits in this question

The passage establishes that the relevant target is the **Copilot harness**, and that the Copilot hooks reference is the applicable interface. It also prevents treating the deprecated Local harness's implementation as proof of Copilot-harness timing.

It does not provide an exact VS Code/Copilot/Gemini version, an error/retry/recovery trace, a model-success hook, or a quiet-period bound. Those must come from versioned runtime evidence and measurements, not from this overview.
