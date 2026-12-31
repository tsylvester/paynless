import type { InstallCommandSuccessReturn } from "../install-command/install-command.interface.ts";
import type { UninstallCommandSuccessReturn } from "../uninstall-command/uninstall-command.interface.ts";
import type { UpdateCommandSuccessReturn } from "../update-command/update-command.interface.ts";
import type { VerifyCommandSuccessReturn } from "../verify-command/verify-command.interface.ts";
import type { CliRouterError } from "./cli-router.interface.ts";

function appendPathSection(
  lines: string[],
  heading: string,
  paths: readonly string[],
): void {
  lines.push(`${heading} (${paths.length}):`);
  if (paths.length === 0) {
    lines.push("  (none)");
    return;
  }
  for (const item of paths) {
    lines.push(`  - ${item}`);
  }
}

export function formatCliError(error: CliRouterError): string {
  switch (error.code) {
    case "invalidInput":
    case "missingCommand":
    case "unknownCommand":
    case "invalidFlags":
      return `Error [${error.code}]: ${error.message}\n`;
    case "repoState":
      return `Error [repoState/${error.cause.code}]: ${error.message}\n`;
    case "installCommand":
      return `Error [installCommand/${error.cause.code}]: ${error.message}\n`;
    case "updateCommand":
      return `Error [updateCommand/${error.cause.code}]: ${error.message}\n`;
    case "verifyCommand":
      return `Error [verifyCommand/${error.cause.code}]: ${error.message}\n`;
    case "uninstallCommand":
      return `Error [uninstallCommand/${error.cause.code}]: ${error.message}\n`;
  }
  const exhaustive: never = error;
  return exhaustive;
}

export function formatInstallSuccessReport(result: InstallCommandSuccessReturn): string {
  const modeLabel = result.local ? "--local" : "standard";
  const lines: string[] = [
    `Paynless install complete (v${result.packageVersion}, mode: ${modeLabel})`,
  ];

  appendPathSection(lines, "Installed files", Object.keys(result.installedFiles).sort());
  appendPathSection(lines, "Created directories", result.createdDirs);

  if (result.gitkeepPaths.length > 0) {
    appendPathSection(lines, "Created .gitkeep files", result.gitkeepPaths);
  }

  const conflictItemPaths = Object.keys(result.conflictFiles).sort();
  if (result.conflictedPaths.length === 0 && conflictItemPaths.length === 0) {
    lines.push("Staged conflicts: 0");
  } else {
    lines.push(`Staged conflicts (${result.conflictedPaths.length}):`);
    for (const conflictedPath of result.conflictedPaths) {
      lines.push(`  - ${conflictedPath} -> .agent/incoming/${conflictedPath}`);
    }
    for (const conflictItemPath of conflictItemPaths) {
      lines.push(`  - Conflict item: ${conflictItemPath}`);
    }
  }

  lines.push(`Lock file: ${result.lockPath}`);

  if (result.local && result.excludeResult !== null) {
    lines.push(
      `Local exclude: ${result.excludeResult.action} (${result.excludeResult.entryCount} entries) at ${result.excludeResult.excludePath}`,
    );
  }

  return `${lines.join("\n")}\n`;
}

export function formatUpdateSuccessReport(result: UpdateCommandSuccessReturn): string {
  if (result.delegated) {
    if (result.stdout.length > 0) {
      return result.stdout.endsWith("\n") ? result.stdout : `${result.stdout}\n`;
    }
    return `Paynless update delegated (v${result.previousVersion} -> v${result.delegatedVersion})\n`;
  }

  const modeLabel = result.local ? "--local" : "standard";
  const lines: string[] = [
    `Paynless update complete (v${result.previousVersion} -> v${result.packageVersion}, mode: ${modeLabel})`,
  ];

  appendPathSection(lines, "Updated files", Object.keys(result.updatedFiles).sort());

  if (result.createdDirs.length > 0) {
    appendPathSection(lines, "Created directories", result.createdDirs);
  }
  if (result.gitkeepPaths.length > 0) {
    appendPathSection(lines, "Created .gitkeep files", result.gitkeepPaths);
  }

  const conflictItemPaths = Object.keys(result.conflictFiles).sort();
  if (result.conflictedPaths.length === 0 && conflictItemPaths.length === 0) {
    lines.push("Staged conflicts: 0");
  } else {
    lines.push(`Staged conflicts (${result.conflictedPaths.length}):`);
    for (const conflictedPath of result.conflictedPaths) {
      lines.push(`  - ${conflictedPath} -> .agent/incoming/${conflictedPath}`);
    }
    for (const conflictItemPath of conflictItemPaths) {
      lines.push(`  - Conflict item: ${conflictItemPath}`);
    }
  }

  lines.push(`Lock file: ${result.lockPath}`);

  if (result.local && result.excludeResult !== null) {
    lines.push(
      `Local exclude: ${result.excludeResult.action} (${result.excludeResult.entryCount} entries) at ${result.excludeResult.excludePath}`,
    );
  }

  return `${lines.join("\n")}\n`;
}

export function formatVerifySuccessReport(result: VerifyCommandSuccessReturn): string {
  const modeLabel = result.local ? "--local" : "standard";
  const statusLabel = result.hasDrift ? "drift" : "clean";
  const lines: string[] = [
    `Paynless verify (v${result.packageVersion}, manifest v${result.manifestVersion}, mode: ${modeLabel}, status: ${statusLabel})`,
  ];

  appendPathSection(lines, "clean", result.clean);
  appendPathSection(lines, "modified", result.modified);
  appendPathSection(lines, "missing", result.missing);
  appendPathSection(lines, "conflicted", result.conflicted);

  return `${lines.join("\n")}\n`;
}

export function formatUninstallSuccessReport(
  result: UninstallCommandSuccessReturn,
): string {
  const modeLabel = result.local ? "--local" : "standard";
  const lines: string[] = [
    `Paynless uninstall complete (v${result.packageVersion}, mode: ${modeLabel})`,
  ];

  appendPathSection(lines, "Removed files", result.removedFiles);
  appendPathSection(lines, "Preserved modified files", result.preservedModifiedFiles);
  appendPathSection(lines, "Preserved user-owned files", result.conflictedPaths);
  appendPathSection(lines, "Removed conflict items", result.removedConflictItems);
  appendPathSection(lines, "Preserved conflict items", result.preservedConflictItems);
  appendPathSection(lines, "Removed .gitkeep files", result.removedGitkeepPaths);
  appendPathSection(lines, "Preserved .gitkeep files", result.preservedGitkeepPaths);
  appendPathSection(lines, "Removed directories", result.removedDirs);
  appendPathSection(lines, "Preserved directories", result.preservedDirs);

  lines.push(`Incoming directory: ${result.incomingRemoved ? "removed" : "not present"}`);
  lines.push(`Lock file: ${result.lockRemoved ? "removed" : "not present"}`);

  if (result.local && result.excludeResult !== null) {
    lines.push(
      `Local exclude: ${result.excludeResult.action} (${result.excludeResult.entryCount} entries) at ${result.excludeResult.excludePath}`,
    );
  }

  return `${lines.join("\n")}\n`;
}
