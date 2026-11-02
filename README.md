<div align="center">

<img src="src-tauri/icons/icon.png" alt="神笔写作 Logo" width="120" height="120" />

# 神笔写作

**本地优先的中文小说 AI 创作工作台**

写书、拆文、扫榜、管理设定 —— 让 Agent 在真实书籍工作区里协同执行。

<p>
  <img alt="Version" src="https://img.shields.io/badge/version-0.5.1-b99af1?style=flat-square" />
  <img alt="Tauri" src="https://img.shields.io/badge/Tauri-2-24C8DB?style=flat-square&logo=tauri&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Rust" src="https://img.shields.io/badge/Rust-stable-000000?style=flat-square&logo=rust&logoColor=white" />
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-Local%20First-0F80CC?style=flat-square&logo=sqlite&logoColor=white" />
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20Android-16A34A?style=flat-square" />
</p>

<p>
  <a href="#快速开始">快速开始</a> ·
  <a href="#核心能力">核心能力</a> ·
  <a href="#章节流水线">章节流水线</a> ·
  <a href="#架构">架构</a> ·
  <a href="#开发">开发</a> ·
  <a href="CHANGELOG.md">更新日志</a>
</p>

</div>

---

神笔写作是一个基于 **Tauri 2 + pi AgentHarness** 的桌面写作应用。它不把一本小说当成一次聊天，而是把章节、设定、人物、世界观、伏笔、市场资料、风格规则、AI 会话和写作技能，围绕同一个本地书籍工作区组织起来。

**书籍、技能、设置与会话留在本机；模型请求只发往你配置的 OpenAI 兼容服务。**

## 为什么是神笔写作

- **本地优先** —— 书籍文件、SQLite 索引、技能和会话都在本机应用数据目录；ZIP 备份和 WebDAV 同步只在作者主动操作时发生。
- **文件即事实源** —— 人物、势力、地点、能力边界、时间线、伏笔和章节状态写进 Markdown，Agent 用搜索与读取工具查证，而不是靠聊天记忆撑长篇。
- **Agent 真的会动手** —— 搜索、读取、写入、编辑、字数统计、结构操作、文件关联和章节流水线都是真实工具；模型不是只会给建议。
- **单 AI 多角色** —— 默认只配置一个模型。复杂章节任务由同一个 AI 串行切换大纲编辑、正文写手、硬伤审稿、文风审稿和定稿编辑，不堆模型、不做模型投票。
- **从选题到成稿** —— 番茄榜单、题材统计、拆文分析、写作技能与正文创作在同一个工作台里，扫榜结果能直接沉淀为项目资料。

## 核心能力

| 分区 | 能力 |
| --- | --- |
| 📚 书籍工作区 | 创建、打开、导入、导出书籍；文件树管理章节、设定、大纲、项目文件和资源 |
| ✍️ 本地编辑器 | Markdown / 文本文档编辑，切换文件自动保存，支持多栏宽度拖拽与折叠 |
| 🤖 Agent 写作面板 | 书籍内直接对话，注入当前文件、手动选择文件、技能和工作区上下文 |
| 🚀 目标 / YOLO 模式 | 给出明确目标后连续读取、执行、检查、回写，直到完成或遇到真实阻塞 |
| 🧰 工作区工具 | `workspace_*` 搜索、读取、写入、编辑、字数、结构、关联与章节流水线工具 |
| 🌐 联网核验 | `web_search` / `web_read` 查证真实年代、机构、制度、价格、地理与技术细节 |
| 🎭 章节流水线 | 单 AI 多角色写章：最终大纲、初稿、自检、硬伤审稿、文风审稿、定稿和归档 |
| 🧩 技能库 | 内置 13 个小说创作技能，支持创建、编辑和改进本地技能 |
| 🕸️ 文件关联图谱 | 任意工作区文件可建立带标签的多对多关系，并在图谱页查看整本书的设定网络 |
| 📈 市场观察 | 拉取番茄榜单、查看分类与作品详情，统计题材占比、阅读占比、机会指数与风险信号 |
| ⚙️ 模型设置 | OpenAI-compatible 接口、供应商推荐、连接测试、reasoning 参数与 OpenCode beta 请求头 |
| 📊 用量分析 | 请求数、token、模型调用、上下文占用、年度热力图与最近日志 |
| 💾 数据管理 | 完整 ZIP 备份恢复与 WebDAV 云备份 |
| 🔄 自动更新 | 应用内检查更新，打开对应的 Windows EXE 或 Android APK 下载链接 |

## 章节流水线

完整写章、返修或定稿时，Agent 可以用 `workspace_chapter_pipeline` 在 `项目文件/章节流水线/第XXX章/` 建立一条可中断、可恢复、可审计的生产线：

```text
项目文件/章节流水线/第603章/
├─ 00_manifest.md             流水线说明与固定文件清单
├─ 00_final_outline.md        本章唯一最终大纲
├─ 01_outline_audit.md        大纲审稿
├─ 02_draft.md                正文初稿
├─ 03_selfcheck.md            正文自检
├─ 04_hard_check.md           硬伤审稿
├─ 05_style_check.md          文风与人味检查
├─ 06_revision.md             按必须修正项得到的修正版
├─ 07_final_editor_check.md   定稿编辑复核
├─ 08_final.md                未发现明显硬伤后的最终候选
└─ 00_archive_manifest.md     完章归档清单
```

角色顺序固定为：**大纲编辑 → 大纲审稿 → 正文写手 → 硬伤审稿 → 文风审稿 → 定稿编辑 → 归档维护**。同一个 AI 在每一步只做该角色的事：

- 正文阶段不得私自改最终大纲，不得新增大纲外重大事实。
- 审稿报告统一使用 `问题 / 证据 / 影响 / 最小修法`。
- 通过时写“未发现明显硬伤”并列残余风险，不写绝对完美。
- 未经作者明确要求，不把 `08_final.md` 自动覆盖到正式正文卷。

流水线文件是过程产物。作者接受最终候选后，正文才写入 `正文/`，事实变化同步回 `.project/memory/`。

## 架构

```mermaid
flowchart TB
  subgraph WebView["WebView · React 19"]
    UI["书籍工作区<br/>文件树 · 编辑器 · Agent 面板"]
    Harness["pi AgentHarness<br/>会话 · 工具调用 · 上下文压缩"]
  end

  subgraph Core["Tauri 2 · Rust"]
    Cmd["工作区命令层<br/>读 / 写 / 搜索 / 索引 / 关联"]
    Proxy["模型流式代理<br/>reqwest · SSE 原始字节透传"]
    DB[("SQLite<br/>app.db · .index.db")]
  end

  UI <--> Harness
  Harness <-->|"Tauri IPC"| Cmd
  Harness -->|"OpenAI-compatible"| Proxy
  Cmd --> DB
  Cmd --> Files["books/&lt;书名&gt;/<br/>Markdown 工作区"]
```

关键设计：**Agent 运行时与 UI 同在前端，文件、索引和模型请求经过 Rust**。目录读取、FTS5 搜索、写入锁和越界校验在工作区命令层；模型流式响应由 Rust 代理直通原始字节，交给 OpenAI SDK / pi-ai 按 SSE 协议解析。

## 快速开始

**环境要求**：Node.js 22+、npm 10+、Rust stable，以及 Tauri 2 对应平台的系统依赖。Windows 桌面端还需要 WebView2；Android 构建需要 Android Studio / NDK。

```bash
git clone https://github.com/qgming/ainovelstudio.git
cd ainovelstudio
npm ci
npm run tauri -- dev
```

首次配置：

1. 打开「设置 → 模型设置」。
2. 填写 OpenAI 兼容服务的 Base URL、API Key 和 Model。
3. 按需开启 reasoning 与强度；部分网关需要勾选 OpenCode beta 兼容请求头。
4. 在「设置 → 数据管理」检查备份策略，或继续使用默认本地存储。

> 推荐 Node.js 22/24 LTS。Node 26 的全局 `localStorage` 会与 jsdom 测试环境冲突，运行测试时需要 `NODE_OPTIONS="--localstorage-file=<path>"`，或改用已兼容的 Node 版本。

## 构建与打包

```bash
npm run build          # 类型检查 + 构建前端
npm run tauri -- build # Tauri 桌面构建
npm run build:exe      # Windows NSIS 安装包
npm run build:android  # Android APK（arm64）
```

发布脚本会把产物收集到 `release-packages/`，并写入 `app.json` 更新清单，供应用内自动更新读取。

## 数据目录

Windows 下应用数据位于 `%APPDATA%\com.qgming.ainovelstudio\`（其他平台由 Tauri `app_data_dir` 决定）：

```text
com.qgming.ainovelstudio/
├── data/
│   └── app.db                 # 设置、会话、用量、AGENTS.md、榜单快照
├── books/
│   └── <书名>/
│       ├── .project/
│       │   ├── README.md      # 本书唯一项目入口
│       │   └── memory/        # 长期事实、伏笔台账、人物状态、时间线
│       ├── 设定/
│       ├── 大纲/
│       ├── 正文/
│       ├── 项目文件/
│       │   └── 章节流水线/
│       ├── .sessions/         # pi jsonl 持久会话
│       ├── .index.db          # FTS5 搜索索引与文件关联
│       └── .meta.json         # 书籍内部元信息
└── skills/
    └── <skill-id>/            # SKILL.md + references/ + templates/
```

`.project/`、`.sessions/`、`.index.db` 和 `.meta.json` 是工作区内部文件，不出现在用户文件树中。完整 ZIP 备份会包含 `app.db`、`books/` 和 `skills/`。

## 开发

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 只启动 Vite 前端 |
| `npm run tauri -- dev` | 启动完整桌面开发环境 |
| `npm run typecheck` | TypeScript 类型检查 |
| `npm test` | Vitest 单元测试（排除真实模型集成测试） |
| `npm run test:integration` | 真实模型冒烟测试，需要 `REAL_PROVIDER_BASE_URL` / `REAL_PROVIDER_API_KEY` / `REAL_PROVIDER_MODEL` |
| `cargo test --manifest-path src-tauri/Cargo.toml` | Rust 后端测试 |
| `npm run build` | 前端类型检查与生产构建 |

### 项目结构

```text
.
├─ src/
│  ├─ app/                  应用壳、路由、标题栏和启动副作用
│  ├─ features/             books / agent / skills / settings / leaderboard / update
│  ├─ shared/               通用 UI、hooks、主题和工具函数
│  └─ assets/               前端静态资源
├─ src-tauri/
│  ├─ src/                  app / domains / infrastructure
│  ├─ resources/skills      内置写作技能（13 个）
│  ├─ resources/config      默认 AGENTS 规则
│  └─ icons/                应用图标
├─ scripts/                 发布打包辅助脚本
└─ release-packages/        本地发布产物目录
```

## 内置技能

| 技能 | 用途 |
| --- | --- |
| `story-long-write` | 长篇章节写作、续写、返修和推进 |
| `story-long-analyze` | 长篇拆文、结构分析、人物与节奏分析 |
| `story-long-scan` | 长篇扫榜、题材研究、市场观察 |
| `story-short-write` | 短篇构思、正文写作与成稿 |
| `story-short-analyze` | 短篇结构拆解、反转复盘、案例分析 |
| `story-short-scan` | 短篇题材扫描、案例搜集与机会判断 |
| `story-prose-craft` | 正文落笔技法：视角、动作、对话、节奏、标点、人设味 |
| `story-deslop` | 去 AI 味、清理模板句、提升表达的人味和具体感 |
| `story-author-style` | 提取或套用作者风格基因，辅助风格化写作 |
| `story-continuity-audit` | 检查连续性、伏笔、人设、时间线和能力边界问题 |
| `story-rewrite-adapt` | 长短篇互改、平台适配、旧稿改编和调性重做 |
| `story-title-blurb` | 书名、简介、标签、卖点包装与门面优化 |
| `skill-creator` | 把反复使用的方法、风格或检查清单沉淀为新技能 |

技能不是越多越好。写长篇时启用长篇写作、正文技法和连续性检查；拆文时启用分析与扫榜；终稿阶段再启用去 AI 味和门面包装。

## 怎么和 Agent 协作

Agent 能读取当前工作区，但不会凭空知道所有文件内容。为了获得稳定结果，建议给它明确的目标和事实入口。

```text
请读取 正文/第012章.md、设定/主角.md 和 .project/memory/能力体系.md，
检查本章战斗是否违反能力边界，只列问题和修改建议，先不要改正文。
```

```text
请按 story-long-write 推进下一章，目标是完成男主第一次主动反击。
先读上一章、细纲和人物设定，再写 2500 字左右正文，写完后更新章节状态。
```

```text
请为第013章建立章节流水线：先根据上一章、细纲和人物状态收敛最终大纲，
再写初稿、自检、硬伤审稿、文风审稿和最终候选。先不要写入正式正文卷。
```

```text
把当前章节去 AI 味。保留剧情信息，不扩写，重点处理模板句、空泛心理描写和不自然对话。
```

任务很大时先让 Agent 制定计划；目标清楚、上下文充分时，可以切到目标 / YOLO 模式让它连续推进。

## 数据与隐私

- 书籍、技能、设置、会话和索引以本地文件与 SQLite 为主。
- 模型请求会发送你选择给 Agent 的上下文，包括对话、选中文件、技能规则、工具结果和必要的项目结构。
- WebDAV 备份只在你配置并主动使用时上传。
- API Key 存储在本地应用设置中，请保护好设备和备份文件。
- 使用第三方模型供应商时，请同时遵守对应供应商的数据政策。

## 适合谁

- 正在写长篇连载，需要管理章节、设定、伏笔、人物状态和连续性的作者。
- 经常拆文、扫榜、研究题材，希望把分析结果沉淀为项目资产的创作者。
- 想用 AI 写作，但不希望作品完全依赖聊天窗口记忆的用户。
- 希望把个人写作流程、风格经验和质检清单固化为可复用技能的人。
- 需要 Windows 桌面端与 Android 安装包配合使用的个人创作流程。

神笔写作会继续围绕一个方向演进：让 AI 更会查证、更会动手、更尊重本地事实源，同时让作者更容易掌控自己的作品系统。
