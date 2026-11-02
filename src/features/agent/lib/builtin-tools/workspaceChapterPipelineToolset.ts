import { writeWorkspaceTextFile } from "@features/books/api/bookWorkspaceApi";
import type { AgentTool } from "../session/runtime";
import { ensureString, getAbortContext, ok, type WorkspaceToolContext } from "./shared";

type ChapterPipelineAction =
  | "build_archive_manifest"
  | "init"
  | "save_draft"
  | "save_final"
  | "save_outline"
  | "save_report"
  | "save_revision";

type RoleStage =
  | "final_editor_check"
  | "hard_check"
  | "outline_audit"
  | "selfcheck"
  | "style_check";

const DEFAULT_BASE_DIR = "项目文件/章节流水线";

const STAGE_FILE: Record<RoleStage, string> = {
  final_editor_check: "07_final_editor_check.md",
  hard_check: "04_hard_check.md",
  outline_audit: "01_outline_audit.md",
  selfcheck: "03_selfcheck.md",
  style_check: "05_style_check.md",
};

const STAGE_LABEL: Record<RoleStage, string> = {
  final_editor_check: "定稿编辑检查",
  hard_check: "硬伤审稿",
  outline_audit: "大纲审稿",
  selfcheck: "正文自检",
  style_check: "文风与人味检查",
};

function normalizeAction(value: unknown): ChapterPipelineAction {
  if (
    value === "build_archive_manifest" ||
    value === "init" ||
    value === "save_draft" ||
    value === "save_final" ||
    value === "save_outline" ||
    value === "save_report" ||
    value === "save_revision"
  ) {
    return value;
  }
  return "init";
}

function normalizeRoleStage(value: unknown): RoleStage {
  if (
    value === "final_editor_check" ||
    value === "hard_check" ||
    value === "outline_audit" ||
    value === "style_check"
  ) {
    return value;
  }
  return "selfcheck";
}

function normalizePathSegment(value: string) {
  return value
    .trim()
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeChapterLabel(value: string) {
  const trimmed = normalizePathSegment(value);
  if (!trimmed) {
    throw new Error("workspace_chapter_pipeline.chapter 不能为空。");
  }
  const numeric = /^\d+$/.exec(trimmed);
  if (numeric) {
    return `第${trimmed.padStart(3, "0")}章`;
  }
  if (/^第.+章$/.test(trimmed)) {
    return trimmed;
  }
  return trimmed;
}

function normalizeBaseDir(value: unknown) {
  const dir = String(value ?? DEFAULT_BASE_DIR)
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.\/+/, "")
    .replace(/\/+$/g, "");
  return dir || DEFAULT_BASE_DIR;
}

function chapterDir(baseDir: string, chapter: string) {
  return `${baseDir}/${chapter}`;
}

function buildManifest(chapter: string) {
  return [
    `# ${chapter} 角色化章节流水线`,
    "",
    "本目录服务单 AI、多角色/多人设分工的章节生产：同一个 AI 依次扮演大纲编辑、正文写手、硬伤审稿、文风审稿和定稿编辑。",
    "每个阶段都应产出可恢复的文件，适合按一个番茄钟完成一个明确交付。",
    "",
    "## 固定文件",
    "",
    "- `00_final_outline.md`: 本章唯一最终大纲。正文、返修、审查都必须基于它。",
    "- `01_outline_audit.md`: 大纲审稿。格式固定为：问题 / 证据 / 影响 / 最小修法。",
    "- `02_draft.md`: 正文初稿。写作时同步执行文风规则，不等写完再补人味。",
    "- `03_selfcheck.md`: 正文自检。检查是否承接最终大纲、最新正文和项目事实。",
    "- `04_hard_check.md`: 硬伤审稿。重点查最终大纲、最新正文事实、位阶、底牌、资源账、时间线。",
    "- `05_style_check.md`: 文风与人味检查。看对话、动作压力、具体物件、场景呼吸、机械味。",
    "- `06_revision.md`: 根据必须修正项得到的修正版正文。",
    "- `07_final_editor_check.md`: 定稿编辑复核。只确认是否仍有明显硬伤和残余风险。",
    "- `08_final.md`: 未发现明显硬伤后的最终正文候选。",
    "- `00_archive_manifest.md`: 完章归档清单。",
    "",
    "## 角色顺序",
    "",
    "1. 大纲编辑：讨论并收敛唯一最终大纲。",
    "2. 大纲审稿：按问题 / 证据 / 影响 / 最小修法找硬伤。",
    "3. 正文写手：严格承接最终大纲与最新正文事实，写作时同步执行文风规则。",
    "4. 硬伤审稿：检查事实、资源、位阶、底牌、时间线、人物关系。",
    "5. 文风审稿：检查动作压力、具体物件、对话压力、人物犹豫、爽点反馈、人味。",
    "6. 定稿编辑：只做最小修正，不重开剧情，不改最终大纲。",
    "7. 归档维护：作者接受最终正文后，记录正式正文路径、残余风险和需更新的项目记忆。",
    "",
    "## 不变量",
    "",
    "- 不能在正文阶段私自改最终大纲。",
    "- 不能新增大纲外重大事实。",
    "- 文风优化不能改剧情事实，角色卡不是事实源。",
    "- 修正必须保留可用场面、动作、句子、对话、爽点和结构。",
    "- 最终结论写“未发现明显硬伤”和残余风险，不写绝对完美。",
    "- 未经作者明确要求，不把 `08_final.md` 自动覆盖到正式正文卷。",
  ].join("\n");
}

function outlineTemplate(chapter: string) {
  return [
    `# ${chapter} 最终大纲`,
    "",
    "## 本章目标",
    "",
    "待补充。",
    "",
    "## 承接上一章",
    "",
    "待补充上一章停点、最新正文事实、人物状态、资源账。",
    "",
    "## 场景顺序",
    "",
    "1. 待补充：场面压力 / 具体物件 / 对话杠杆 / 人物犹豫 / 场景后果。",
    "",
    "## 必守边界",
    "",
    "- 人物关系：待补充。",
    "- 资源账：待补充。",
    "- 位阶 / 底牌：待补充。",
    "- 时间点：待补充。",
    "",
    "## 本章结果",
    "",
    "待补充。",
    "",
    "## 章末钩子",
    "",
    "待补充。",
  ].join("\n");
}

function reportTemplate(chapter: string, stage: RoleStage) {
  return [
    `# ${chapter} ${STAGE_LABEL[stage]}`,
    "",
    "| 问题 | 证据 | 影响 | 最小修法 |",
    "|---|---|---|---|",
    "| 未发现明显硬伤 | 已按本阶段检查 | 可进入下一步 | 无 |",
    "",
    "## 残余风险",
    "",
    "- 待补充。",
  ].join("\n");
}

function archiveManifest(input: {
  chapter: string;
  finalChapterPath?: string;
  residualRisks?: string[];
  sourceDir: string;
}) {
  const risks = input.residualRisks && input.residualRisks.length > 0
    ? input.residualRisks.map((risk) => `- ${risk}`).join("\n")
    : "- 未记录残余风险。";
  return [
    `# ${input.chapter} 归档清单`,
    "",
    `- 章节流水线目录: ${input.sourceDir}`,
    `- 最终正文路径: ${input.finalChapterPath || "待写入正式正文卷"}`,
    "- 最终大纲: 00_final_outline.md",
    "- 最终候选: 08_final.md",
    "",
    "## 归档前检查",
    "",
    "- [ ] 最终正文已被作者接受。",
    "- [ ] 如需写入正文卷，已经写入正式正文文件。",
    "- [ ] 项目记忆、伏笔台账、人物状态或 tracking 文件已更新。",
    "- [ ] 本目录准备移动到 `项目文件/章节流水线/_archive/`。",
    "",
    "## 残余风险",
    "",
    risks,
  ].join("\n");
}

async function writePipelineFile(
  bookId: string,
  path: string,
  content: string,
  context: Parameters<AgentTool["execute"]>[1],
) {
  await writeWorkspaceTextFile(bookId, path, content, getAbortContext(context));
  return path;
}

export function createWorkspaceChapterPipelineTools({
  bookId,
  onWorkspaceMutated,
}: WorkspaceToolContext): Record<string, AgentTool> {
  return {
    workspace_chapter_pipeline: {
      description:
        "创建和维护单 AI 多角色章节流水线：唯一最终大纲、正文初稿、自检、硬伤审稿、文风审稿、修正版、定稿检查、最终候选和归档清单。",
      execute: async (input, context) => {
        const action = normalizeAction(input.action);
        const chapter = normalizeChapterLabel(ensureString(input.chapter, "workspace_chapter_pipeline.chapter"));
        const baseDir = normalizeBaseDir(input.baseDir);
        const dir = chapterDir(baseDir, chapter);
        const content = typeof input.content === "string" ? input.content : "";
        const writtenPaths: string[] = [];

        if (action === "init") {
          writtenPaths.push(await writePipelineFile(bookId, `${dir}/00_manifest.md`, buildManifest(chapter), context));
          writtenPaths.push(await writePipelineFile(
            bookId,
            `${dir}/00_final_outline.md`,
            content.trim() ? content : outlineTemplate(chapter),
            context,
          ));
        } else if (action === "save_outline") {
          writtenPaths.push(await writePipelineFile(bookId, `${dir}/00_final_outline.md`, ensureString(content, "workspace_chapter_pipeline.content"), context));
        } else if (action === "save_draft") {
          writtenPaths.push(await writePipelineFile(bookId, `${dir}/02_draft.md`, ensureString(content, "workspace_chapter_pipeline.content"), context));
        } else if (action === "save_report") {
          const stage = normalizeRoleStage(input.stage);
          writtenPaths.push(await writePipelineFile(
            bookId,
            `${dir}/${STAGE_FILE[stage]}`,
            content.trim() ? content : reportTemplate(chapter, stage),
            context,
          ));
        } else if (action === "save_revision") {
          writtenPaths.push(await writePipelineFile(bookId, `${dir}/06_revision.md`, ensureString(content, "workspace_chapter_pipeline.content"), context));
        } else if (action === "save_final") {
          writtenPaths.push(await writePipelineFile(bookId, `${dir}/08_final.md`, ensureString(content, "workspace_chapter_pipeline.content"), context));
        } else {
          const residualRisks = Array.isArray(input.residualRisks)
            ? input.residualRisks.map((item) => String(item).trim()).filter(Boolean)
            : [];
          const finalChapterPath = typeof input.finalChapterPath === "string" ? input.finalChapterPath.trim() : undefined;
          writtenPaths.push(await writePipelineFile(
            bookId,
            `${dir}/00_archive_manifest.md`,
            archiveManifest({ chapter, finalChapterPath, residualRisks, sourceDir: dir }),
            context,
          ));
        }

        await onWorkspaceMutated?.();
        return ok(
          `已更新 ${chapter} 角色化章节流水线：${writtenPaths.join("，")}`,
          { baseDir, chapter, directory: dir, paths: writtenPaths },
        );
      },
    },
  };
}
