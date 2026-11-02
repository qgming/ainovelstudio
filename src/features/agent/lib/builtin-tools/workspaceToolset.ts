import type { AgentTool } from "../session/runtime";
import { createWorkspaceChapterPipelineTools } from "./workspaceChapterPipelineToolset";
import { createWorkspaceRelationTools } from "./workspaceRelationToolset";
import { createWorkspaceWordCountTools } from "./workspaceWordCountToolset";
import { createWorkspaceStructureTools } from "./workspaceStructureToolset";
import { createWorkspaceTextTools } from "./workspaceTextToolset";
import type { WorkspaceToolContext } from "./shared";

export function createWorkspaceToolset(
  context: WorkspaceToolContext,
): Record<string, AgentTool> {
  return {
    ...createWorkspaceChapterPipelineTools(context),
    ...createWorkspaceStructureTools(context),
    ...createWorkspaceTextTools(context),
    ...createWorkspaceWordCountTools(context),
    ...createWorkspaceRelationTools(context),
  };
}
