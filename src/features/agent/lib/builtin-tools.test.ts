import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockCreateAgent,
  mockCreateSkill,
  mockCreateSkillReferenceFile,
  mockCreateEntryRelation,
  mockCreateWorkspaceDirectory,
  mockCreateWorkspaceTextFile,
  mockDeleteEntryRelation,
  mockDeleteInstalledAgent,
  mockDeleteInstalledSkill,
  mockDeleteWorkspaceEntry,
  mockGrepWorkspaceContent,
  mockListEntryRelations,
  mockMoveWorkspaceEntry,
  mockReadAgentFileContent,
  mockReadSkillFileContent,
  mockReadWorkspaceTextFile,
  mockReadWorkspaceTree,
  mockRenameWorkspaceEntry,
  mockScanInstalledAgents,
  mockScanInstalledSkills,
  mockSearchWorkspaceContent,
  mockForwardProviderRequestViaTauri,
  mockUpdateEntryRelation,
  mockWriteAgentFileContent,
  mockWriteSkillFileContent,
  mockWriteWorkspaceTextFile,
} = vi.hoisted(() => ({
  mockCreateAgent: vi.fn(),
  mockCreateSkill: vi.fn(),
  mockCreateSkillReferenceFile: vi.fn(),
  mockCreateEntryRelation: vi.fn(),
  mockCreateWorkspaceDirectory: vi.fn(),
  mockCreateWorkspaceTextFile: vi.fn(),
  mockDeleteEntryRelation: vi.fn(),
  mockDeleteInstalledAgent: vi.fn(),
  mockDeleteInstalledSkill: vi.fn(),
  mockDeleteWorkspaceEntry: vi.fn(),
  mockGrepWorkspaceContent: vi.fn(),
  mockListEntryRelations: vi.fn(),
  mockMoveWorkspaceEntry: vi.fn(),
  mockReadAgentFileContent: vi.fn(),
  mockReadSkillFileContent: vi.fn(),
  mockReadWorkspaceTextFile: vi.fn(),
  mockReadWorkspaceTree: vi.fn(),
  mockRenameWorkspaceEntry: vi.fn(),
  mockScanInstalledAgents: vi.fn(),
  mockScanInstalledSkills: vi.fn(),
  mockSearchWorkspaceContent: vi.fn(),
  mockForwardProviderRequestViaTauri: vi.fn(),
  mockUpdateEntryRelation: vi.fn(),
  mockWriteAgentFileContent: vi.fn(),
  mockWriteSkillFileContent: vi.fn(),
  mockWriteWorkspaceTextFile: vi.fn(),
}));

vi.mock("@features/books/api/bookWorkspaceApi", () => ({
  createEntryRelation: mockCreateEntryRelation,
  createWorkspaceDirectory: mockCreateWorkspaceDirectory,
  createWorkspaceTextFile: mockCreateWorkspaceTextFile,
  deleteEntryRelation: mockDeleteEntryRelation,
  deleteWorkspaceEntry: mockDeleteWorkspaceEntry,
  grepWorkspaceContent: mockGrepWorkspaceContent,
  listEntryRelations: mockListEntryRelations,
  moveWorkspaceEntry: mockMoveWorkspaceEntry,
  readWorkspaceTextFile: mockReadWorkspaceTextFile,
  readWorkspaceTree: mockReadWorkspaceTree,
  renameWorkspaceEntry: mockRenameWorkspaceEntry,
  searchWorkspaceContent: mockSearchWorkspaceContent,
  updateEntryRelation: mockUpdateEntryRelation,
  writeWorkspaceTextFile: mockWriteWorkspaceTextFile,
}));

vi.mock("../agents/api", () => ({
  createAgent: mockCreateAgent,
  deleteInstalledAgent: mockDeleteInstalledAgent,
  readAgentFileContent: mockReadAgentFileContent,
  scanInstalledAgents: mockScanInstalledAgents,
  writeAgentFileContent: mockWriteAgentFileContent,
}));

vi.mock("@features/skills/api/skillApi", () => ({
  createSkill: mockCreateSkill,
  createSkillReferenceFile: mockCreateSkillReferenceFile,
  deleteInstalledSkill: mockDeleteInstalledSkill,
  readSkillFileContent: mockReadSkillFileContent,
  scanInstalledSkills: mockScanInstalledSkills,
  writeSkillFileContent: mockWriteSkillFileContent,
}));

vi.mock("./model-gateway/providerApi", () => ({
  forwardProviderRequestViaTauri: mockForwardProviderRequestViaTauri,
}));

import { createGlobalToolset, createLocalResourceToolset, createWorkspaceToolset } from "./builtin-tools";
import { __resetLeaderboardCacheForTests } from "@features/leaderboard/leaderboardApi";
import { GOAL_CONTROL_KIND } from "./domain/goalControl";
import { searxngSearchService } from "./builtin-tools/searxngSearchService";

function createFanqieRankApiJson(bookList: unknown[]) {
  return JSON.stringify({ code: 0, data: { book_list: bookList } });
}

describe("createWorkspaceToolset", () => {
  beforeEach(() => {
    mockCreateAgent.mockReset();
    mockCreateSkill.mockReset();
    mockCreateSkillReferenceFile.mockReset();
    mockCreateWorkspaceDirectory.mockReset();
    mockCreateWorkspaceTextFile.mockReset();
    mockDeleteInstalledAgent.mockReset();
    mockDeleteInstalledSkill.mockReset();
    mockDeleteWorkspaceEntry.mockReset();
    mockMoveWorkspaceEntry.mockReset();
    mockReadAgentFileContent.mockReset();
    mockReadSkillFileContent.mockReset();
    mockReadWorkspaceTextFile.mockReset();
    mockReadWorkspaceTree.mockReset();
    mockRenameWorkspaceEntry.mockReset();
    mockScanInstalledAgents.mockReset();
    mockScanInstalledSkills.mockReset();
    mockSearchWorkspaceContent.mockReset();
    mockForwardProviderRequestViaTauri.mockReset();
    mockWriteAgentFileContent.mockReset();
    mockWriteSkillFileContent.mockReset();
    mockWriteWorkspaceTextFile.mockReset();
    localStorage.clear();
    searxngSearchService.setInstances([
      "https://search-a.example",
      "https://search-b.example",
    ]);
  });

  it("workspace_write create 创建空白文件后会触发工作区刷新回调", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockRejectedValue(new Error("文件不存在"));

    const result = await toolset.workspace_write.execute({
      action: "create",
      path: "章节/第一章.md",
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "章节/第一章.md",
      "",
      undefined,
    );
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true, summary: "已创建空白文件 章节/第一章.md" });
  });

  it("workspace_write create 遇到非缺失读取错误时不会写入空文件", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockRejectedValue(new Error("文件文本编码无法识别，请转换为 UTF-8 或 GBK 后重试。"));

    await expect(toolset.workspace_write.execute({
      action: "create",
      path: "章节/第一章.md",
    })).rejects.toThrow("文件文本编码无法识别");

    expect(mockWriteWorkspaceTextFile).not.toHaveBeenCalled();
    expect(onWorkspaceMutated).not.toHaveBeenCalled();
  });

  it("workspace_write append 追加写入已有文件后会触发工作区刷新回调", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue("旧内容\n");

    const result = await toolset.workspace_write.execute({
      action: "append",
      content: "新内容",
      path: "章节/第一章.md",
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "章节/第一章.md",
      "旧内容\n新内容",
      undefined,
    );
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true, summary: "已追加写入 章节/第一章.md" });
  });

  it("workspace_write append 文件不存在时会自动创建并写入内容", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockRejectedValue(new Error("文件不存在"));

    const result = await toolset.workspace_write.execute({
      action: "append",
      content: "新文件内容",
      path: "章节/第二章.md",
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "章节/第二章.md",
      "新文件内容",
      undefined,
    );
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true, summary: "已创建并写入 章节/第二章.md" });
  });

  it("workspace_write append 当 Rust 返回'只能读取文件内容'错误时会正确创建文件", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockRejectedValue(new Error("只能读取文件内容。"));

    const result = await toolset.workspace_write.execute({
      action: "append",
      content: "新文件内容",
      path: "章节/第四章.md",
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "章节/第四章.md",
      "新文件内容",
      undefined,
    );
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true, summary: "已创建并写入 章节/第四章.md" });
  });

  it("workspace_write replace 文件不存在时会自动创建并写入内容", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockRejectedValue(new Error("文件不存在"));

    const result = await toolset.workspace_write.execute({
      action: "replace",
      content: "全新内容",
      path: "章节/第三章.md",
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "章节/第三章.md",
      "全新内容",
      undefined,
    );
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true, summary: "已创建并写入 章节/第三章.md" });
  });

  it("workspace_write append 遇到非缺失读取错误时仍会抛出", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockRejectedValue(new Error("文件文本编码无法识别，请转换为 UTF-8 或 GBK 后重试。"));

    await expect(toolset.workspace_write.execute({
      action: "append",
      content: "内容",
      path: "章节/第一章.md",
    })).rejects.toThrow("文件文本编码无法识别");

    expect(mockWriteWorkspaceTextFile).not.toHaveBeenCalled();
    expect(onWorkspaceMutated).not.toHaveBeenCalled();
  });

  it("workspace_edit replace_between 可以替换两个锚点之间的内容", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue(
      "第一段内容在这里。\n\n第二段需要替换的内容。\n可能有多行。\n\n第三段内容在这里。"
    );

    const result = await toolset.workspace_edit.execute({
      action: "replace_between",
      path: "章节/第一章.md",
      before: "第一段内容在这里。",
      after: "第三段内容在这里。",
      content: "\n\n第二段的新内容。\n\n"
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "章节/第一章.md",
      "第一段内容在这里。\n\n第二段的新内容。\n\n第三段内容在这里。",
      undefined,
    );
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      ok: true,
      summary: '已更新 章节/第一章.md（replace_between，在"第一段内容在这里。"与"第三段内容在这里。"之间）。'
    });
  });

  it("workspace_edit replace_between includeAnchors=true 时连同锚点一起替换", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue(
      "保留的前面\n前锚点\n旧内容\n后锚点\n保留的后面"
    );

    const result = await toolset.workspace_edit.execute({
      action: "replace_between",
      path: "test.md",
      before: "前锚点",
      after: "后锚点",
      content: "全新内容",
      includeAnchors: true
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "test.md",
      "保留的前面\n全新内容\n保留的后面",
      undefined,
    );
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(1);
    expect(result.ok).toBe(true);
  });

  it("workspace_edit replace_between 找不到前置锚点时抛出错误", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue("一些内容");

    await expect(toolset.workspace_edit.execute({
      action: "replace_between",
      path: "test.md",
      before: "不存在的锚点",
      after: "后面",
      content: "新内容"
    })).rejects.toThrow("未找到前置锚点");

    expect(mockWriteWorkspaceTextFile).not.toHaveBeenCalled();
    expect(onWorkspaceMutated).not.toHaveBeenCalled();
  });

  it("workspace_edit replace_between 找不到后置锚点时抛出错误", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue("前面的内容");

    await expect(toolset.workspace_edit.execute({
      action: "replace_between",
      path: "test.md",
      before: "前面",
      after: "不存在的锚点",
      content: "新内容"
    })).rejects.toThrow("未找到后置锚点");

    expect(mockWriteWorkspaceTextFile).not.toHaveBeenCalled();
    expect(onWorkspaceMutated).not.toHaveBeenCalled();
  });

  it("workspace_edit replace_between 支持 occurrence 参数选择第几次匹配", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue(
      "第一段\n分隔符\n内容1\n分隔符\n第二段\n分隔符\n内容2\n分隔符\n第三段"
    );

    const result = await toolset.workspace_edit.execute({
      action: "replace_between",
      path: "test.md",
      before: "分隔符",
      after: "分隔符",
      content: "\n替换后的内容1\n",
      occurrence: 1  // 使用第1次出现的"分隔符"作为 before
    });

    // 第1次出现的"分隔符"后面，找到第2次出现的"分隔符"，替换中间的"内容1"
    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "test.md",
      "第一段\n分隔符\n替换后的内容1\n分隔符\n第二段\n分隔符\n内容2\n分隔符\n第三段",
      undefined,
    );
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(1);
    expect(result.ok).toBe(true);
  });


  it("workspace_read between 模式可以读取两个锚点之间的内容", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue(
      "第一段内容在这里。\n\n第二段需要读取的内容。\n可能有多行。\n\n第三段内容在这里。"
    );

    const result = await toolset.workspace_read.execute({
      mode: "between",
      path: "章节/第一章.md",
      before: "第一段内容在这里。",
      after: "第三段内容在这里。"
    });

    expect(result).toEqual({
      ok: true,
      summary: "\n\n第二段需要读取的内容。\n可能有多行。\n\n"
    });
  });

  it("workspace_read between 模式 includeAnchors=true 时包含锚点", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue(
      "保留的前面\n前锚点\n中间内容\n后锚点\n保留的后面"
    );

    const result = await toolset.workspace_read.execute({
      mode: "between",
      path: "test.md",
      before: "前锚点",
      after: "后锚点",
      includeAnchors: true
    });

    expect(result).toEqual({
      ok: true,
      summary: "前锚点\n中间内容\n后锚点"
    });
  });

  it("workspace_read between 模式找不到前置锚点时抛出错误", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue("一些内容");

    await expect(toolset.workspace_read.execute({
      mode: "between",
      path: "test.md",
      before: "不存在的锚点",
      after: "后面"
    })).rejects.toThrow("未找到前置锚点");
  });

  it("workspace_read between 模式找不到后置锚点时抛出错误", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue("前面的内容");

    await expect(toolset.workspace_read.execute({
      mode: "between",
      path: "test.md",
      before: "前面",
      after: "不存在的锚点"
    })).rejects.toThrow("未找到后置锚点");
  });

  it("workspace_browse 可以列出目录内容", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTree.mockResolvedValue({
      children: [
        { kind: "directory", name: "章节", path: "C:/books/北境余烬/章节" },
        {
          kind: "file",
          name: "README.md",
          path: "C:/books/北境余烬/README.md",
        },
      ],
      kind: "directory",
      name: "北境余烬",
      path: "C:/books/北境余烬",
    });

    const result = await toolset.workspace_browse.execute({ mode: "list" });

    expect(result).toEqual({
      ok: true,
      summary: [
        "." + " 下共有 2 项：",
        "- [目录] 章节",
        "- [文件] README.md",
      ].join("\n"),
      data: {
        children: [
          {
            childCount: 0,
            extension: undefined,
            kind: "directory",
            name: "章节",
            path: "章节",
          },
          {
            childCount: 0,
            extension: undefined,
            kind: "file",
            name: "README.md",
            path: "README.md",
          },
        ],
        kind: "directory",
        name: "北境余烬",
        path: ".",
      },
    });
  });

  it("workspace_browse 支持按类型、扩展名和数量筛选子项", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTree.mockResolvedValue({
      children: [
        {
          extension: "md",
          kind: "file",
          name: "章节A.md",
          path: "C:/books/北境余烬/章节A.md",
        },
        {
          extension: "txt",
          kind: "file",
          name: "灵感.txt",
          path: "C:/books/北境余烬/灵感.txt",
        },
        { kind: "directory", name: "资料", path: "C:/books/北境余烬/资料" },
      ],
      kind: "directory",
      name: "北境余烬",
      path: "C:/books/北境余烬",
    });

    const result = await toolset.workspace_browse.execute({
      extensions: ["md"],
      kind: "file",
      limit: 1,
      mode: "list",
      sortBy: "type",
    });

    expect(result).toEqual({
      ok: true,
      summary: [
        "." + " 下共有 1 项：",
        "- [文件] 章节A.md",
      ].join("\n"),
      data: {
        children: [
          {
            childCount: 0,
            extension: "md",
            kind: "file",
            name: "章节A.md",
            path: "章节A.md",
          },
        ],
        kind: "directory",
        name: "北境余烬",
        path: ".",
      },
    });
  });

  it("workspace_search 返回面向 Agent 的上下文检索包", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    const searchResult = {
      intent: "chapter",
      query: "钟声",
      results: [
        {
          adjacentAvailable: true,
          endLine: 18,
          id: "chunk-1",
          matchedTerms: ["钟声"],
          path: "章节/第一卷/第1章.md",
          preview: "主角在雪夜第一次听见钟声。\n钟声来自旧塔。",
          reason: "上下文命中：钟声；intent=chapter；source=chapter",
          score: 12.5,
          sectionTitle: "雪夜旧塔",
          sourceKind: "chapter",
          startLine: 12,
        },
      ],
      strategy: "sqlite_fts5_ngram_chunks",
      suggestedReads: [
        {
          endLine: 18,
          path: "章节/第一卷/第1章.md",
          reason: "高置信 chapter 证据，编辑前建议精读。",
          startLine: 12,
        },
      ],
      tokenBudget: 4000,
      truncated: false,
    };
    mockSearchWorkspaceContent.mockResolvedValue(searchResult);

    const result = await toolset.workspace_search.execute({
      intent: "chapter",
      limit: 5,
      query: "钟声",
      scope: ["章节"],
    });

    expect(mockSearchWorkspaceContent).toHaveBeenCalledWith(
      rootPath,
      "钟声",
      expect.objectContaining({
        includeAdjacent: true,
        intent: "chapter",
        limit: 5,
        scope: ["章节"],
        tokenBudget: 4000,
      }),
    );
    expect(result).toEqual({
      ok: true,
      summary: [
        "找到 1 段与“钟声”相关的工作区上下文：",
        "- 章节/第一卷/第1章.md:12-18 [chapter · 雪夜旧塔] 上下文命中：钟声；intent=chapter；source=chapter",
      ].join("\n"),
      data: searchResult,
    });
  });

  it("workspace_read 支持读取指定行段", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue(
      "第一行\n第二行\n第三行\n第四行",
    );

    const result = await toolset.workspace_read.execute({
      endLine: 3,
      mode: "range",
      path: "章节/第一卷/第1章.md",
      startLine: 2,
    });

    expect(result).toEqual({
      ok: true,
      summary: [
        "[章节/第一卷/第1章.md | lines 2-3]",
        "2 | 第二行",
        "3 | 第三行",
      ].join("\n"),
    });
  });

  it("workspace_search 支持上下文预算和截断提示", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockSearchWorkspaceContent.mockResolvedValue({
      intent: "fact",
      query: "hero",
      results: [
        {
          adjacentAvailable: true,
          endLine: 5,
          id: "chunk-hero",
          matchedTerms: ["hero"],
          path: "设定/人物.md",
          preview: "hero HERO hero",
          reason: "上下文命中：hero；intent=fact；source=character",
          score: 16,
          sourceKind: "character",
          startLine: 2,
        },
      ],
      strategy: "sqlite_fts5_ngram_chunks",
      suggestedReads: [],
      tokenBudget: 1200,
      truncated: true,
    });

    const result = await toolset.workspace_search.execute({
      intent: "fact",
      query: "hero",
      tokenBudget: 1200,
    });

    expect(mockReadWorkspaceTextFile).not.toHaveBeenCalled();
    expect(mockSearchWorkspaceContent).toHaveBeenCalledWith(
      rootPath,
      "hero",
      expect.objectContaining({
        intent: "fact",
        tokenBudget: 1200,
      }),
    );
    expect(result).toEqual({
      ok: true,
      summary: [
        "找到 1 段与“hero”相关的工作区上下文，结果已按上下文预算截断：",
        "- 设定/人物.md:2-5 [character] 上下文命中：hero；intent=fact；source=character",
      ].join("\n"),
      data: expect.objectContaining({ truncated: true }),
    });
  });

  it("workspace_search 空结果会返回清晰摘要", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    const searchResult = {
      intent: "auto",
      query: "hero bell",
      results: [],
      strategy: "sqlite_fts5_ngram_chunks",
      suggestedReads: [],
      tokenBudget: 4000,
      truncated: false,
    };
    mockSearchWorkspaceContent.mockResolvedValue(searchResult);

    const result = await toolset.workspace_search.execute({
      query: "hero bell",
    });

    expect(mockSearchWorkspaceContent).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      ok: true,
      summary: "未找到可用于“hero bell”的工作区上下文。",
      data: searchResult,
    });
  });

  it("workspace_read 支持按锚点读取附近行段", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue(
      "第一行\n铺垫句\n主角抬头看向夜空\n情绪落点\n尾声",
    );

    const result = await toolset.workspace_read.execute({
      afterLines: 1,
      anchor: "主角抬头",
      beforeLines: 1,
      mode: "anchor_range",
      path: "章节/第一卷/第1章.md",
    });

    expect(result).toEqual({
      ok: true,
      summary: [
        "[章节/第一卷/第1章.md | lines 2-4]",
        "2 | 铺垫句",
        "3 | 主角抬头看向夜空",
        "4 | 情绪落点",
      ].join("\n"),
    });
  });

  it("workspace_read 支持按 Markdown 标题读取整段内容", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue(
      [
        "# 卷一",
        "卷首说明",
        "## 第二幕",
        "第二幕正文",
        "### 小节",
        "小节正文",
        "## 第三幕",
        "第三幕正文",
      ].join("\n"),
    );

    const result = await toolset.workspace_read.execute({
      heading: "第二幕",
      mode: "heading_range",
      path: "05-完整大纲.md",
    });

    expect(result).toEqual({
      ok: true,
      summary: [
        "[05-完整大纲.md | lines 3-6]",
        "3 | ## 第二幕",
        "4 | 第二幕正文",
        "5 | ### 小节",
        "6 | 小节正文",
      ].join("\n"),
    });
  });

  it("text_stats 会返回稳定的字数统计结果", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue(
      "第一段有3人。\nHello world!\n\n第二段",
    );

    const result = await toolset.text_stats.execute({
      path: "章节/第一卷/第1章.md",
    });

    expect(mockReadWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "章节/第一卷/第1章.md",
      undefined,
    );
    expect(result).toEqual({
      ok: true,
      summary: [
        "已统计 章节/第一卷/第1章.md：",
        "- 字符数：25",
        "- 非空白字符数：21",
        "- 中文字符数：8",
        "- 英文单词数：2",
        "- 数字数：1",
        "- 行数：4",
        "- 段落数：2",
      ].join("\n"),
      data: {
        path: "章节/第一卷/第1章.md",
        characterCount: 25,
        nonWhitespaceCharacterCount: 21,
        chineseCharacterCount: 8,
        latinWordCount: 2,
        digitCount: 1,
        lineCount: 4,
        paragraphCount: 2,
      },
    });
  });

  it("workspace_edit 支持精确替换文本并刷新工作区", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue("旧段落\n目标句子\n尾声");

    const result = await toolset.workspace_edit.execute({
      action: "replace",
      content: "新句子",
      path: "章节/第一卷/第1章.md",
      target: "目标句子",
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "章节/第一卷/第1章.md",
      "旧段落\n新句子\n尾声",
      undefined,
    );
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      ok: true,
      summary: "已更新 章节/第一卷/第1章.md（replace，命中 1 处）。",
    });
  });

  it("workspace_edit 支持按 Markdown 标题块整体替换文本", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockReadWorkspaceTextFile.mockResolvedValue(
      [
        "# 卷一",
        "卷首说明",
        "## 第二幕",
        "第二幕正文",
        "### 小节",
        "小节正文",
        "## 第三幕",
        "第三幕正文",
      ].join("\n"),
    );

    const result = await toolset.workspace_edit.execute({
      action: "replace_heading_range",
      content: "## 第二幕\n重写后的第二幕正文",
      heading: "第二幕",
      path: "05-完整大纲.md",
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "05-完整大纲.md",
      [
        "# 卷一",
        "卷首说明",
        "## 第二幕",
        "重写后的第二幕正文",
        "## 第三幕",
        "第三幕正文",
      ].join("\n"),
      undefined,
    );
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      ok: true,
      summary: "已更新 05-完整大纲.md（replace_heading_range，行 3-6）。",
    });
  });

  it("workspace_path 支持迁移文件或文件夹到指定目录", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockMoveWorkspaceEntry.mockResolvedValue(
      "C:/books/北境余烬/归档/第一卷/第001章.md",
    );

    const result = await toolset.workspace_path.execute({
      action: "move",
      path: "草稿/第001章.md",
      targetParentPath: "归档/第一卷",
    });

    expect(result).toEqual({
      ok: true,
      summary: "已迁移到 归档/第一卷/第001章.md",
    });
  });

  it("workspace_path 支持 action=delete 删除文件", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockDeleteWorkspaceEntry.mockResolvedValue(undefined);

    const result = await toolset.workspace_path.execute({
      action: "delete",
      path: "草稿/废弃.md",
    });

    expect(mockDeleteWorkspaceEntry).toHaveBeenCalledWith(rootPath, "草稿/废弃.md", undefined);
    expect(onWorkspaceMutated).toHaveBeenCalled();
    expect(result).toEqual({ ok: true, summary: "已删除 草稿/废弃.md" });
  });

  it("workspace_grep 按字面量匹配返回命中行摘要", async () => {
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ bookId: rootPath, displayPath: rootPath });
    mockGrepWorkspaceContent.mockResolvedValue({
      pattern: "沈砚",
      isRegex: false,
      caseSensitive: false,
      matches: [
        { path: "正文/第001章.md", lineNumber: 1, line: "沈砚推门而入。", before: [], after: [] },
      ],
      total: 1,
      truncated: false,
    });

    const result = await toolset.workspace_grep.execute({ pattern: "沈砚" });

    expect(mockGrepWorkspaceContent).toHaveBeenCalledWith(
      rootPath,
      "沈砚",
      expect.objectContaining({ isRegex: false, caseSensitive: false }),
    );
    expect(result.ok).toBe(true);
    expect(result.summary).toContain("正文/第001章.md:1");
    expect(result.data).toMatchObject({ total: 1, truncated: false });
  });

  it("workspace_relation 按 action 分发 create 与 list", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockCreateEntryRelation.mockResolvedValue({
      id: "rel-1",
      entryAPath: "设定/人物.md",
      entryBPath: "正文/第001章.md",
      relationship: "出场人物",
      note: null,
    });
    mockListEntryRelations.mockResolvedValue([
      {
        id: "rel-1",
        entryAPath: "设定/人物.md",
        entryBPath: "正文/第001章.md",
        relationship: "出场人物",
        note: null,
      },
    ]);

    const created = await toolset.workspace_relation.execute({
      action: "create",
      pathA: "设定/人物.md",
      pathB: "正文/第001章.md",
      relationship: "出场人物",
    });
    expect(mockCreateEntryRelation).toHaveBeenCalled();
    expect(created.ok).toBe(true);
    expect(created.summary).toContain("出场人物");

    const listed = await toolset.workspace_relation.execute({
      action: "list",
      path: "设定/人物.md",
    });
    expect(mockListEntryRelations).toHaveBeenCalledWith(rootPath, "设定/人物.md");
    expect(listed.ok).toBe(true);
    expect(listed.data).toMatchObject({ relations: [{ id: "rel-1", relationship: "出场人物" }] });
  });

  it("workspace_chapter_pipeline 会创建标准角色化章节流水线文件", async () => {
    const onWorkspaceMutated = vi.fn().mockResolvedValue(undefined);
    const rootPath = "C:/books/北境余烬";
    const toolset = createWorkspaceToolset({ onWorkspaceMutated, bookId: rootPath, displayPath: rootPath });
    mockWriteWorkspaceTextFile.mockResolvedValue(undefined);

    const initialized = await toolset.workspace_chapter_pipeline.execute({
      action: "init",
      chapter: "7",
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "项目文件/章节流水线/第007章/00_manifest.md",
      expect.stringContaining("角色化章节流水线"),
      undefined,
    );
    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "项目文件/章节流水线/第007章/00_final_outline.md",
      expect.stringContaining("# 第007章 最终大纲"),
      undefined,
    );
    expect(initialized).toMatchObject({
      ok: true,
      data: {
        chapter: "第007章",
        directory: "项目文件/章节流水线/第007章",
        paths: [
          "项目文件/章节流水线/第007章/00_manifest.md",
          "项目文件/章节流水线/第007章/00_final_outline.md",
        ],
      },
    });

    const savedDraft = await toolset.workspace_chapter_pipeline.execute({
      action: "save_draft",
      chapter: "第007章",
      content: "正文初稿",
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "项目文件/章节流水线/第007章/02_draft.md",
      "正文初稿",
      undefined,
    );
    expect(savedDraft.data).toMatchObject({
      paths: ["项目文件/章节流水线/第007章/02_draft.md"],
    });

    const hardCheck = await toolset.workspace_chapter_pipeline.execute({
      action: "save_report",
      chapter: "7",
      stage: "hard_check",
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "项目文件/章节流水线/第007章/04_hard_check.md",
      expect.stringContaining("# 第007章 硬伤审稿"),
      undefined,
    );
    expect(hardCheck.data).toMatchObject({
      paths: ["项目文件/章节流水线/第007章/04_hard_check.md"],
    });

    const archive = await toolset.workspace_chapter_pipeline.execute({
      action: "build_archive_manifest",
      chapter: "7",
      finalChapterPath: "正文/第007章.md",
      residualRisks: ["下一章需回收账本伏笔"],
    });

    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "项目文件/章节流水线/第007章/00_archive_manifest.md",
      expect.stringContaining("最终正文路径: 正文/第007章.md"),
      undefined,
    );
    expect(mockWriteWorkspaceTextFile).toHaveBeenCalledWith(
      rootPath,
      "项目文件/章节流水线/第007章/00_archive_manifest.md",
      expect.stringContaining("- 下一章需回收账本伏笔"),
      undefined,
    );
    expect(archive.data).toMatchObject({
      paths: ["项目文件/章节流水线/第007章/00_archive_manifest.md"],
    });
    expect(onWorkspaceMutated).toHaveBeenCalledTimes(4);
  });
});

describe("createGlobalToolset", () => {
  beforeEach(() => {
    mockForwardProviderRequestViaTauri.mockReset();
    __resetLeaderboardCacheForTests();
    searxngSearchService.setInstances([
      "https://search-a.example",
      "https://search-b.example",
    ]);
  });

  it("goal_control 会返回结构化目标检查信号", async () => {
    const toolset = createGlobalToolset();

    const result = await toolset.goal_control.execute({
      action: "complete",
      audit: ["完成第一章 -> 文件已写回"],
      evidence: ["文件已写回"],
      goal: "完成第一章",
      reason: "文件已写回，验证通过。",
      stateUpdated: true,
      verification: ["已重新读取正文"],
    });

    expect(result.ok).toBe(true);
    expect(result.summary).toContain("目标已完成");
    expect(result.data).toMatchObject({
      accepted: true,
      action: "complete",
      kind: GOAL_CONTROL_KIND,
      reason: "文件已写回，验证通过。",
    });
    expect(result.data).toHaveProperty("createdAt");
  });

  it("web_search 会返回解析后的公开网页结果", async () => {
    mockForwardProviderRequestViaTauri.mockResolvedValue({
      ok: true,
      status: 200,
      headers: {},
      body: [
        '<article class="result">',
        '<h3><a href="https://example.com/post-1">第一条 <em>结果</em></a></h3>',
        '<p class="content">这是第一条摘要。</p>',
        "</article>",
      ].join(""),
    });
    const toolset = createGlobalToolset();

    const result = await toolset.web_search.execute({
      limit: 5,
      query: "番茄小说 最新规则",
    });

    expect(mockForwardProviderRequestViaTauri).toHaveBeenCalledWith({
      headers: expect.objectContaining({
        Accept: "text/html,application/xhtml+xml",
      }),
      method: "GET",
      url: expect.stringContaining(
        "https://search-a.example/search?q=%E7%95%AA%E8%8C%84%E5%B0%8F%E8%AF%B4",
      ),
    });
    expect(result).toEqual({
      ok: true,
      summary:
        "已搜索“番茄小说 最新规则”，通过 https://search-a.example 返回 1 条结果。",
      data: {
        success: true,
        query: "番茄小说 最新规则",
        provider: "searxng",
        instance: "https://search-a.example",
        totalCount: 1,
        results: [
          {
            url: "https://example.com/post-1",
            title: "第一条 结果",
            snippet: "这是第一条摘要。",
            source: "https://example.com/post-1",
          },
        ],
      },
    });
  });

  it("web_read 会返回网页标题和主要正文", async () => {
    mockForwardProviderRequestViaTauri.mockResolvedValue({
      ok: true,
      status: 200,
      headers: {},
      body: [
        "<html><head><title>年度盘点</title></head><body>",
        "<main>",
        "<p>2024 年短篇小说市场持续升温，悬疑、情感反转和女性成长题材表现突出。</p>",
        "<p>平台侧更偏好强钩子、快反转、单章高潮密度更高的故事结构。</p>",
        "</main>",
        "</body></html>",
      ].join(""),
    });
    const toolset = createGlobalToolset();

    const result = await toolset.web_read.execute({
      url: "https://example.com/article-1",
    });

    expect(mockForwardProviderRequestViaTauri).toHaveBeenCalledWith({
      headers: expect.objectContaining({
        Accept: "text/html,application/xhtml+xml",
      }),
      method: "GET",
      url: "https://example.com/article-1",
    });
    expect(result).toMatchObject({
      ok: true,
      data: {
        success: true,
        url: "https://example.com/article-1",
        title: "年度盘点",
        provider: "direct_html",
        truncated: false,
      },
    });
    expect((result.data as { content: string }).content).toContain(
      "2024 年短篇小说市场持续升温",
    );
    expect((result.data as { content: string }).content).toContain(
      "平台侧更偏好强钩子",
    );
  });

  it("web_read 支持按标题块提取网页内容", async () => {
    mockForwardProviderRequestViaTauri.mockResolvedValue({
      ok: true,
      status: 200,
      headers: {},
      body: [
        "<html><head><title>教程</title></head><body>",
        "<main>",
        "<h2>概览</h2>",
        "<p>概览部分的正文内容足够长，方便被正文提取器识别并保留下来。</p>",
        "<h2>安装</h2>",
        "<p>安装步骤第一段内容足够长，适合被 heading_range 选中。</p>",
        "<p>安装步骤第二段内容同样足够长，用于验证同一标题块会连续提取。</p>",
        "<h2>配置</h2>",
        "<p>配置部分正文。</p>",
        "</main>",
        "</body></html>",
      ].join(""),
    });
    const toolset = createGlobalToolset();

    const result = await toolset.web_read.execute({
      heading: "安装",
      mode: "heading_range",
      url: "https://example.com/docs/install",
    });

    expect(result).toMatchObject({
      ok: true,
      data: {
        success: true,
        mode: "heading_range",
        selectedBlockCount: 3,
        selectedBlockStart: 3,
        title: "教程",
        url: "https://example.com/docs/install",
      },
    });
    expect((result.data as { content: string }).content).toContain("安装");
    expect((result.data as { content: string }).content).toContain("安装步骤第一段");
    expect((result.data as { content: string }).content).not.toContain("概览部分");
    expect((result.data as { content: string }).content).not.toContain("配置部分");
  });

  it("web_read 可提取结构化链接和表格", async () => {
    mockForwardProviderRequestViaTauri.mockResolvedValue({
      ok: true,
      status: 200,
      headers: {},
      body: [
        "<html><head><title>资料页</title></head><body>",
        "<main>",
        "<p>这是一段足够长的资料页正文，用于保证正文抽取结果不为空。</p>",
        '<a href="/guide">指南</a>',
        '<a href="https://example.com/guide">指南重复</a>',
        '<a href="mailto:team@example.com">邮件</a>',
        "<table>",
        "<caption>平台对比</caption>",
        "<thead><tr><th>平台</th><th>特征</th></tr></thead>",
        "<tbody>",
        "<tr><td>A站</td><td>强钩子</td></tr>",
        "<tr><td>B站</td><td>快节奏</td></tr>",
        "</tbody>",
        "</table>",
        "</main>",
        "</body></html>",
      ].join(""),
    });
    const toolset = createGlobalToolset();

    const result = await toolset.web_read.execute({
      includeLinks: true,
      includeTables: true,
      url: "https://example.com/articles/report",
    });

    expect(result).toMatchObject({
      ok: true,
      summary:
        "已读取网页《资料页》。 正文长度：28 字符。 结构化链接：1 条。 结构化表格：1 个。 当前结果为完整抽取正文。",
      data: {
        links: [{ text: "指南", url: "https://example.com/guide" }],
        tables: [
          {
            caption: "平台对比",
            headers: ["平台", "特征"],
            rows: [
              ["A站", "强钩子"],
              ["B站", "快节奏"],
            ],
          },
        ],
      },
    });
  });

  it("web_search 会在前一个实例失败后自动切换到下一个实例", async () => {
    mockForwardProviderRequestViaTauri
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: {},
        body: "",
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {},
        body: [
          '<article class="result">',
          '<h3><a href="https://example.com/post-2">第二条结果</a></h3>',
          '<p class="content">第二条摘要。</p>',
          "</article>",
        ].join(""),
      });
    const toolset = createGlobalToolset();

    const result = await toolset.web_search.execute({
      query: "AI 小说平台",
    });

    expect(mockForwardProviderRequestViaTauri).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        url: expect.stringContaining("https://search-a.example/search?"),
      }),
    );
    expect(mockForwardProviderRequestViaTauri).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        url: expect.stringContaining("https://search-b.example/search?"),
      }),
    );
    expect(result).toMatchObject({
      ok: true,
      data: {
        success: true,
        instance: "https://search-b.example",
        totalCount: 1,
      },
    });
  });

  it("web_search 支持按站点过滤并去重结果", async () => {
    mockForwardProviderRequestViaTauri.mockResolvedValue({
      ok: true,
      status: 200,
      headers: {},
      body: [
        '<article class="result">',
        '<h3><a href="https://docs.example.com/post-1">官方文档结果</a></h3>',
        '<p class="content">来自官方站点。</p>',
        "</article>",
        '<article class="result">',
        '<h3><a href="https://other.example.com/post-2">第三方结果</a></h3>',
        '<p class="content">来自第三方站点。</p>',
        "</article>",
        '<article class="result">',
        '<h3><a href="https://docs.example.com/post-1">官方文档结果重复</a></h3>',
        '<p class="content">重复链接。</p>',
        "</article>",
      ].join(""),
    });
    const toolset = createGlobalToolset();

    const result = await toolset.web_search.execute({
      domains: ["docs.example.com"],
      limit: 5,
      query: "工具文档",
    });

    expect(mockForwardProviderRequestViaTauri).toHaveBeenCalledWith({
      headers: expect.objectContaining({
        Accept: "text/html,application/xhtml+xml",
      }),
      method: "GET",
      url: expect.stringContaining(
        "q=%E5%B7%A5%E5%85%B7%E6%96%87%E6%A1%A3+site%3Adocs.example.com",
      ),
    });
    expect(result).toEqual({
      ok: true,
      summary:
        "已搜索“工具文档 site:docs.example.com”，通过 https://search-a.example 返回 1 条结果。",
      data: {
        success: true,
        query: "工具文档 site:docs.example.com",
        provider: "searxng",
        instance: "https://search-a.example",
        totalCount: 1,
        results: [
          {
            url: "https://docs.example.com/post-1",
            title: "官方文档结果",
            snippet: "来自官方站点。",
            source: "https://docs.example.com/post-1",
          },
        ],
      },
    });
  });

  it("leaderboard 可按分类和排名范围读取榜单作品且不含简介", async () => {
    mockForwardProviderRequestViaTauri.mockResolvedValue({
      ok: true,
      status: 200,
      headers: {},
      body: createFanqieRankApiJson([
        {
          abstract: "第一名简介",
          author: "作者甲",
          bookId: "book-1",
          bookName: "第一名作品",
          creationStatus: "1",
          currentPos: 1,
          read_count: "12.5万",
          wordNumber: "300000",
        },
        {
          abstract: "第二名简介",
          author: "作者乙",
          bookId: "book-2",
          bookName: "第二名作品",
          creationStatus: "0",
          currentPos: 2,
          rankPosDiff: 3,
          read_count: "9,876",
          wordNumber: "450000",
        },
      ]),
    });
    const toolset = createGlobalToolset();

    const result = await toolset.leaderboard.execute({
      board: "male-reading",
      categoryName: "都市高武",
      rankFrom: 2,
      rankTo: 2,
    });

    expect(mockForwardProviderRequestViaTauri).toHaveBeenCalledWith({
      headers: expect.objectContaining({
        Accept: "application/json,text/plain,*/*",
      }),
      method: "GET",
      url: expect.stringContaining("https://fanqienovel.com/api/rank/category/list?"),
    });
    expect(mockForwardProviderRequestViaTauri).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining("category_id=1014"),
    }));
    expect(result).toMatchObject({
      ok: true,
      summary: "已读取男频阅读榜 · 都市高武，第 2 名，共 1 本；列表不含简介。",
      data: {
        board: "男频阅读榜",
        category: "都市高武",
        includesAbstract: false,
        books: [
          {
            author: "作者乙",
            bookName: "第二名作品",
            rank: 2,
            rankPosDiff: 3,
            rankPosDiffText: "上升 3 名",
            readCount: 9876,
            status: "已完结",
          },
        ],
      },
    });
    expect((result.data as { books: Array<Record<string, unknown>> }).books[0]).not.toHaveProperty("abstract");
  });

  it("leaderboard 默认读取单题材可解析到的全部榜单作品且不含简介", async () => {
    mockForwardProviderRequestViaTauri.mockResolvedValue({
      ok: true,
      status: 200,
      headers: {},
      body: createFanqieRankApiJson(
        Array.from({ length: 35 }, (_, index) => ({
          author: `作者${index + 1}`,
          bookId: `book-${index + 1}`,
          bookName: `作品${index + 1}`,
          creationStatus: "1",
          currentPos: index + 1,
          read_count: String(10_000 - index),
          wordNumber: "300000",
        })),
      ),
    });
    const toolset = createGlobalToolset();

    const result = await toolset.leaderboard.execute({
      board: "male-reading",
      categoryName: "都市高武",
    });

    expect(result).toMatchObject({
      ok: true,
      summary: "已读取男频阅读榜 · 都市高武，全部排名，共 30 本；列表不含简介。",
      data: { includesAbstract: false },
    });
    const books = (result.data as { books: Array<Record<string, unknown>> }).books;
    expect(books).toHaveLength(30);
    expect(books[0]).not.toHaveProperty("abstract");
  });

  it("leaderboard 支持读取总榜前 120 名", async () => {
    mockForwardProviderRequestViaTauri.mockImplementation(({ url }: { url: string }) => {
      const categoryId = Number(new URL(url).searchParams.get("category_id"));
      return Promise.resolve({
        ok: true,
        status: 200,
        headers: {},
        body: createFanqieRankApiJson(
          Array.from({ length: 30 }, (_, index) => ({
            author: `作者${categoryId}-${index + 1}`,
            bookId: `book-${categoryId}-${index + 1}`,
            bookName: `作品${categoryId}-${index + 1}`,
            creationStatus: "1",
            currentPos: index + 1,
            read_count: String(20_000 - categoryId - index),
            wordNumber: "300000",
          })),
        ),
      });
    });
    const toolset = createGlobalToolset();

    const result = await toolset.leaderboard.execute({
      board: "male-reading",
      categoryName: "总榜",
      limit: 120,
    });

    expect(result).toMatchObject({
      ok: true,
      summary: "已读取男频阅读榜 · 总榜，第 1-120 名，共 120 本；列表不含简介。",
    });
    expect((result.data as { books: unknown[] }).books).toHaveLength(120);
  });

  it("leaderboard 默认读取四主榜中的男频阅读榜总榜", async () => {
    mockForwardProviderRequestViaTauri.mockImplementation(({ url }: { url: string }) => {
      const params = new URL(url).searchParams;
      const categoryId = Number(params.get("category_id"));
      const gender = params.get("gender");
      const type = params.get("rankMold");
      return Promise.resolve({
        ok: true,
        status: 200,
        headers: {},
        body: createFanqieRankApiJson(
          Array.from({ length: 30 }, (_, index) => ({
            author: `作者${gender}-${type}-${categoryId}-${index + 1}`,
            bookId: `book-${gender}-${type}-${categoryId}-${index + 1}`,
            bookName: `作品${gender}-${type}-${categoryId}-${index + 1}`,
            creationStatus: "1",
            currentPos: index + 1,
            read_count: String(30_000 - categoryId - index),
            wordNumber: "300000",
          })),
        ),
      });
    });
    const toolset = createGlobalToolset();

    const result = await toolset.leaderboard.execute({});

    expect(result).toMatchObject({
      ok: true,
      data: {
        board: "男频阅读榜",
        boardId: "male-reading",
        category: "总榜",
        includesAbstract: false,
      },
    });
    expect(result.summary).toContain("已读取男频阅读榜 · 总榜，全部排名");
    expect((result.data as { books: unknown[] }).books).toHaveLength(570);
  });

  it("leaderboard details 可单独读取作品简介", async () => {
    mockForwardProviderRequestViaTauri.mockResolvedValue({
      ok: true,
      status: 200,
      headers: {},
      body: createFanqieRankApiJson([
        {
          abstract: "第一本简介",
          author: "作者甲",
          bookId: "book-1",
          bookName: "第一本作品",
          creationStatus: "1",
          currentPos: 1,
          read_count: "12.5万",
          wordNumber: "300000",
        },
        {
          abstract: "第二本简介",
          author: "作者乙",
          bookId: "book-2",
          bookName: "第二本作品",
          creationStatus: "0",
          currentPos: 2,
          read_count: "9,876",
          wordNumber: "450000",
        },
      ]),
    });
    const toolset = createGlobalToolset();

    const result = await toolset.leaderboard.execute({
      action: "details",
      board: "male-reading",
      categoryName: "都市高武",
      bookIds: ["book-2"],
    });

    expect(result).toMatchObject({
      ok: true,
      summary: "已读取男频阅读榜 · 都市高武的作品简介，共 1 本。",
      data: {
        action: "details",
        includesAbstract: true,
        books: [
          {
            abstract: "第二本简介",
            bookId: "book-2",
            bookName: "第二本作品",
          },
        ],
      },
    });
  });

  it("leaderboard stats 可读取榜单统计数据", async () => {
    mockForwardProviderRequestViaTauri.mockResolvedValue({
      ok: true,
      status: 200,
      headers: {},
      body: createFanqieRankApiJson([
        {
          author: "作者甲",
          bookId: "book-1",
          bookName: "都市作品一",
          creationStatus: "1",
          currentPos: 1,
          rankPosDiff: 2,
          read_count: "12000",
          wordNumber: "300000",
        },
        {
          author: "作者乙",
          bookId: "book-2",
          bookName: "都市作品二",
          creationStatus: "0",
          currentPos: 2,
          read_count: "8000",
          wordNumber: "400000",
        },
        {
          author: "作者丙",
          bookId: "book-3",
          bookName: "都市作品三",
          creationStatus: "1",
          currentPos: 3,
          read_count: "6000",
          wordNumber: "500000",
        },
      ]),
    });
    const toolset = createGlobalToolset();

    const result = await toolset.leaderboard.execute({
      action: "stats",
      board: "male-reading",
      categoryName: "都市高武",
      statsLimit: 5,
    });

    expect(result).toMatchObject({
      ok: true,
      summary: "已读取男频阅读榜 · 都市高武的统计数据，样本 3 本。",
      data: {
        action: "stats",
        sampleCount: 3,
        overview: {
          totalBooks: 3,
          totalReadCount: 26000,
        },
      },
    });
    expect((result.data as { categories: Array<Record<string, unknown>> }).categories.length).toBeGreaterThan(0);
  });
});

describe("createLocalResourceToolset", () => {
  beforeEach(() => {
    mockCreateAgent.mockReset();
    mockCreateSkill.mockReset();
    mockCreateSkillReferenceFile.mockReset();
    mockDeleteInstalledAgent.mockReset();
    mockDeleteInstalledSkill.mockReset();
    mockReadAgentFileContent.mockReset();
    mockReadSkillFileContent.mockReset();
    mockScanInstalledAgents.mockReset();
    mockScanInstalledSkills.mockReset();
    mockWriteAgentFileContent.mockReset();
    mockWriteSkillFileContent.mockReset();
  });

  it("skill_read 工具可以列出本地 skills", async () => {
    const refreshSkills = vi.fn().mockResolvedValue(undefined);
    mockScanInstalledSkills.mockResolvedValue([
      {
        id: "chapter-write",
        name: "章节写作",
        description: "写作章节正文",
        sourceKind: "builtin-package",
        references: [{ path: "references/voice.md" }],
        suggestedTools: ["workspace_read", "workspace_write"],
        tags: ["chapter"],
      },
    ]);
    const toolset = createLocalResourceToolset({ refreshSkills });

    const result = await toolset.skill_read.execute({ action: "list" });

    expect(result).toEqual({
      ok: true,
      summary: "已读取 1 个技能",
      data: [
        {
          description: "写作章节正文",
          files: ["SKILL.md", "references/voice.md"],
          id: "chapter-write",
          name: "章节写作",
          sourceKind: "builtin-package",
          suggestedTools: ["workspace_read", "workspace_write"],
          tags: ["chapter"],
        },
      ],
    });
  });

  it("skill_read 工具可以读取指定文件", async () => {
    mockReadSkillFileContent.mockResolvedValue("# SKILL");
    const toolset = createLocalResourceToolset();

    const result = await toolset.skill_read.execute({
      action: "read",
      relativePath: "SKILL.md",
      skillId: "chapter-write",
    });

    expect(result).toEqual({ ok: true, summary: "# SKILL" });
  });

  it("update_plan 工具限制同一时间最多一个 in_progress", async () => {
    const toolset = createLocalResourceToolset();

    await expect(
      toolset.update_plan.execute({
        items: [
          { content: "Step A", status: "in_progress" },
          { content: "Step B", status: "in_progress" },
        ],
      }),
    ).rejects.toThrow("Only one item can be in_progress");
  });

  it("update_plan 工具兼容 items/todos 和 task/content 字段", async () => {
    const toolset = createLocalResourceToolset();

    const result = await toolset.update_plan.execute({
      items: [
        { content: "Inspect workspace", status: "completed" },
        { activeForm: "正在修复 todo", content: "Patch todo tool", status: "in_progress" },
      ],
    });

    expect(result).toMatchObject({
      ok: true,
      data: {
        items: [
          { activeForm: "", content: "Inspect workspace", status: "completed" },
          { activeForm: "正在修复 todo", content: "Patch todo tool", status: "in_progress" },
        ],
      },
    });

    const aliasResult = await toolset.update_plan.execute({
      todos: JSON.stringify([
        { status: "completed", task: "(inspect) Inspect workspace" },
        { status: "in_progress", task: "(write) Patch todo tool", active: "正在修复 todo" },
      ]),
    });

    expect(aliasResult).toMatchObject({
      ok: true,
      data: {
        items: [
          { activeForm: "", content: "Inspect workspace", phase: "inspect", status: "completed" },
          { activeForm: "正在修复 todo", content: "Patch todo tool", phase: "write", status: "in_progress" },
        ],
      },
    });
  });

  it("ask_user 工具会自动追加用户输入选项并返回结构化答案", async () => {
    const toolset = createLocalResourceToolset();
    const askUser = vi.fn().mockResolvedValue({
      selectionMode: "multiple",
      values: [
        { type: "option", id: "plot", label: "推进主线", value: "推进主线" },
        { type: "custom", id: "__custom__", label: "用户输入", value: "再加强压迫感" },
      ],
      usedCustomInput: true,
      customInput: "再加强压迫感",
    });

    const result = await toolset.ask_user.execute(
      {
        title: "你更想往哪个方向推进？",
        selectionMode: "multiple",
        options: [{ id: "plot", label: "推进主线" }],
      },
      {
        toolCallId: "ask-call-1",
        interactive: { askUser },
      },
    );

    expect(askUser).toHaveBeenCalledWith({
      title: "你更想往哪个方向推进？",
      selectionMode: "multiple",
      options: [
        { id: "plot", label: "推进主线", description: undefined },
        { id: "__custom__", label: "用户输入" },
      ],
      customOptionId: "__custom__",
      description: undefined,
      customPlaceholder: undefined,
      minSelections: undefined,
      maxSelections: undefined,
      confirmLabel: undefined,
    });
    expect(result).toEqual({
      ok: true,
      summary: "已收到用户回答：推进主线；再加强压迫感",
      data: {
        selectionMode: "multiple",
        values: [
          { type: "option", id: "plot", label: "推进主线", value: "推进主线" },
          { type: "custom", id: "__custom__", label: "用户输入", value: "再加强压迫感" },
        ],
        usedCustomInput: true,
        customInput: "再加强压迫感",
      },
    });
  });

  it("ask 工具缺少交互上下文时会报错", async () => {
    const toolset = createLocalResourceToolset();

    await expect(
      toolset.ask_user.execute({
        title: "你更想往哪个方向推进？",
        selectionMode: "single",
        options: [{ id: "plot", label: "推进主线" }],
      }),
    ).rejects.toThrow("当前环境不支持 ask_user 交互");
  });

});
