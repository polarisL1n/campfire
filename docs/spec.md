# Campfire 🔥 — MVP Spec 跟踪

> **创建日期**：2026-04-03  
> **状态**：building  
> **关联 PRD**：`docs/prd.md`  
> **关联方案**：`docs/plan.md`

---

## 总览

按开发顺序拆分为 7 个 Spec，从底层基础设施到上层功能逐步搭建。

| # | Spec | 状态 | 覆盖需求 | 说明 |
|---|------|------|----------|------|
| 1 | [项目初始化 & 基础设施](#spec-1-项目初始化--基础设施) | `pending` | — | Next.js 16 脚手架、依赖、暗色主题、全局布局 |
| 2 | [角色卡系统](#spec-2-角色卡系统) | `pending` | F-HOME-*, F-STORE-01~03 | PNG 解析、角色索引、角色列表页 |
| 3 | [对话核心](#spec-3-对话核心) | `pending` | F-CHAT-*, F-INPUT-*, US-02 | AI SDK v6 集成、流式对话、Prompt 组装、输入框 |
| 4 | [消息操作](#spec-4-消息操作) | `pending` | F-MSG-*, US-03~06 | 重新生成、Swipe、编辑、删除、复制 |
| 5 | [对话管理 & 持久化](#spec-5-对话管理--持久化) | `pending` | F-CONV-*, F-STORE-*, US-07~09,12 | 多对话、localStorage、侧边栏 |
| 6 | [Persona 设置](#spec-6-persona-设置) | `pending` | F-PERSONA-*, US-10 | Persona 弹窗、System Prompt 注入 |
| 7 | [移动端适配 & 打磨](#spec-7-移动端适配--打磨) | `pending` | F-THEME-*, US-11, AC-10~12 | 响应式、动效、性能优化 |

---

## Spec 1: 项目初始化 & 基础设施

**目标**：搭建可运行的 Next.js 16 项目骨架，所有后续 Spec 在此基础上开发。

### 任务

| # | 任务 | 状态 | 涉及文件 |
|---|------|------|----------|
| 1.1 | 创建 Next.js 16 项目（App Router + Turbopack） | `pending` | `package.json`, `next.config.ts`, `tsconfig.json` |
| 1.2 | 安装核心依赖：`ai@^6`, `@ai-sdk/react@^3`, `@ai-sdk/openai@^3`, `ai-elements@^1.9`, `tailwindcss@^4`, `nanoid` | `pending` | `package.json` |
| 1.3 | 配置 Tailwind CSS 4 + 暗色主题（深靛蓝背景 + 暖色点缀） | `pending` | `app/globals.css`, `tailwind.config.ts` |
| 1.4 | 安装 shadcn/ui 基础组件（Button, Dialog, ScrollArea, Sheet） | `pending` | `components/ui/` |
| 1.5 | 安装 AI Elements 组件（Conversation, Message, PromptInput, CodeBlock 等） | `pending` | `components/ai-elements/` |
| 1.6 | 创建全局布局 `app/layout.tsx`（暗色背景、字体、meta） | `pending` | `app/layout.tsx` |
| 1.7 | 配置 `.env.local` 模板（OPENROUTER_API_KEY, MODEL_ID） | `pending` | `.env.local`, `.env.example` |
| 1.8 | 配置 `.gitignore`（含 `public/roles/*.png`） | `pending` | `.gitignore` |
| 1.9 | 创建 `public/roles/` 目录 + `.gitkeep` | `pending` | `public/roles/.gitkeep` |

### 验收
- `npm run dev` 能启动，访问 `localhost:3000` 看到暗色空白页
- 所有依赖安装成功，无报错

---

## Spec 2: 角色卡系统

**目标**：实现角色卡 PNG 解析 + 角色列表首页，用户能看到所有角色并点击进入。

### 前置：Spec 1 完成

### 任务

| # | 任务 | 状态 | 涉及文件 |
|---|------|------|----------|
| 2.1 | 实现 PNG tEXt chunk 解析器（TavernCard V2 格式） | `pending` | `lib/png-parser.ts` |
| 2.2 | 编写构建时脚本：扫描 `public/roles/*.png` → 生成角色索引 JSON | `pending` | `scripts/build-character-index.ts` |
| 2.3 | 实现 `GET /api/characters` 接口 | `pending` | `app/api/characters/route.ts` |
| 2.4 | 实现角色卡片组件（头像 + 名字 + 一行描述） | `pending` | `components/character-card.tsx` |
| 2.5 | 实现角色列表首页（卡片网格、响应式布局、hover 动效） | `pending` | `app/page.tsx` |
| 2.6 | 点击卡片路由到 `/chat/[characterId]` | `pending` | `app/page.tsx` |
| 2.7 | 准备一个示例角色卡 PNG（自创，提交到 Git） | `pending` | `public/roles/example.png` |

### 覆盖需求
- F-HOME-01 ~ F-HOME-05
- AC-01

### 验收
- 首页展示 `public/roles/` 中的角色卡，有头像、名字、描述
- 桌面 3-4 列，平板 2 列，手机 1 列
- 点击卡片跳转到对话页（此时对话页可以是空壳）

---

## Spec 3: 对话核心

**目标**：实现完整的流式对话体验——用户发消息，AI 角色流式回复，Markdown 正确渲染。

### 前置：Spec 2 完成

### 任务

| # | 任务 | 状态 | 涉及文件 |
|---|------|------|----------|
| 3.1 | 实现 System Prompt 组装函数（角色卡字段 + Persona 条件注入） | `pending` | `lib/prompt-builder.ts` |
| 3.2 | 实现 `POST /api/chat` 接口（AI SDK v6 streamText + toUIMessageStreamResponse） | `pending` | `app/api/chat/route.ts` |
| 3.3 | 实现对话页基础布局（顶部导航 + 消息区 + 输入区） | `pending` | `app/chat/[characterId]/page.tsx` |
| 3.4 | 集成 `useChat` + `DefaultChatTransport`，连通前后端流式对话 | `pending` | `app/chat/[characterId]/page.tsx` |
| 3.5 | 使用 AI Elements 组件渲染对话（Conversation + Message + MessageResponse） | `pending` | `app/chat/[characterId]/page.tsx` |
| 3.6 | 新对话时显示角色 `first_mes` 作为第一条 AI 消息 | `pending` | `app/chat/[characterId]/page.tsx` |
| 3.7 | AI 消息左侧显示角色头像（圆形裁切） | `pending` | `app/chat/[characterId]/page.tsx` |
| 3.8 | 实现输入框（PromptInput + 多行 + Enter 发送 + Shift+Enter 换行） | `pending` | `app/chat/[characterId]/page.tsx` |
| 3.9 | 流式加载态（Shimmer）+ 停止生成按钮 | `pending` | `app/chat/[characterId]/page.tsx` |
| 3.10 | 自动滚动到底部 + ConversationScrollButton | `pending` | `app/chat/[characterId]/page.tsx` |
| 3.11 | 空对话状态提示（ConversationEmptyState） | `pending` | `app/chat/[characterId]/page.tsx` |

### 覆盖需求
- F-CHAT-01 ~ F-CHAT-08
- F-INPUT-01 ~ F-INPUT-04
- US-02, US-13
- AC-02, AC-03

### 验收
- 选择角色后进入对话页，看到开场白
- 发送消息后 AI 流式回复，Markdown（加粗、代码块等）正确渲染
- 输入框支持多行、Enter 发送
- 流式过程中显示加载态和停止按钮

---

## Spec 4: 消息操作

**目标**：实现消息级别的交互——重新生成、Swipe 切换、编辑、删除、复制。

### 前置：Spec 3 完成

### 任务

| # | 任务 | 状态 | 涉及文件 |
|---|------|------|----------|
| 4.1 | 集成 MessageToolbar（hover/长按触发） | `pending` | 对话页组件 |
| 4.2 | 实现重新生成（regenerate）——生成新回复分支 | `pending` | 对话页组件 |
| 4.3 | 实现 Swipe 切换（MessageBranch + MessageBranchTrigger） | `pending` | 对话页组件 |
| 4.4 | 实现消息编辑——修改用户消息后 AI 重新回复 | `pending` | 对话页组件 |
| 4.5 | 实现消息删除 | `pending` | 对话页组件 |
| 4.6 | 实现一键复制消息文本 | `pending` | 对话页组件 |

### 覆盖需求
- F-MSG-01 ~ F-MSG-06
- US-03 ~ US-06
- AC-04 ~ AC-06

### 验收
- 重新生成得到新回复，可在新旧间切换（Swipe）
- 编辑用户消息后，AI 基于新内容重新回复
- 删除消息后对话历史正确更新
- 一键复制消息到剪贴板

---

## Spec 5: 对话管理 & 持久化

**目标**：支持多对话管理（新建/切换/删除）+ localStorage 持久化，刷新不丢数据。

### 前置：Spec 3 完成（可与 Spec 4 并行）

### 任务

| # | 任务 | 状态 | 涉及文件 |
|---|------|------|----------|
| 5.1 | 实现 localStorage 封装（ChatSession CRUD，按角色分区） | `pending` | `lib/storage.ts` |
| 5.2 | 对话自动保存——每次消息变更后写入 localStorage | `pending` | 对话页 hook |
| 5.3 | 对话恢复——进入对话页时从 localStorage 加载历史消息 | `pending` | 对话页 hook |
| 5.4 | 实现对话侧边栏组件（当前角色的所有历史对话列表） | `pending` | `components/chat-sidebar.tsx` |
| 5.5 | 新建对话按钮——创建全新上下文 | `pending` | `components/chat-sidebar.tsx` |
| 5.6 | 切换对话——点击历史对话加载其消息 | `pending` | `components/chat-sidebar.tsx` |
| 5.7 | 删除对话——确认后删除 | `pending` | `components/chat-sidebar.tsx` |
| 5.8 | 对话标题自动生成（第一条用户消息前 20 字 / 时间） | `pending` | `lib/storage.ts` |
| 5.9 | localStorage 容量监测（> 4MB 提示清理） | `pending` | `lib/storage.ts` |

### 覆盖需求
- F-CONV-01 ~ F-CONV-05
- F-STORE-01 ~ F-STORE-05
- US-07 ~ US-09, US-12
- AC-07, AC-09

### 验收
- 可新建、切换、删除对话，各对话独立
- 关闭浏览器再打开，对话完整恢复
- 对话列表显示标题和时间

---

## Spec 6: Persona 设置

**目标**：用户可设置名字和描述，非空时注入 System Prompt，默认为空不影响对话。

### 前置：Spec 3 完成

### 任务

| # | 任务 | 状态 | 涉及文件 |
|---|------|------|----------|
| 6.1 | 实现 Persona 设置弹窗（name + description 输入框） | `pending` | `components/persona-dialog.tsx` |
| 6.2 | Persona 数据存储到 localStorage（`campfire:persona`） | `pending` | `lib/storage.ts` |
| 6.3 | 对话页顶部 ⚙️ 图标打开 Persona 弹窗 | `pending` | 对话页 |
| 6.4 | 前端发送 chat 请求时携带 persona 数据 | `pending` | 对话页 hook |
| 6.5 | 后端 `buildSystemPrompt` 支持 Persona 条件注入（非空才加 `[User Info]`） | `pending` | `lib/prompt-builder.ts` |

### 覆盖需求
- F-PERSONA-01 ~ F-PERSONA-05
- US-10
- AC-08

### 验收
- 默认 Persona 为空，对话正常（System Prompt 无 `[User Info]` 段）
- 填写名字后，角色在回复中使用该名字称呼用户
- 刷新后 Persona 保持

---

## Spec 7: 移动端适配 & 打磨

**目标**：确保移动端可用，整体视觉打磨，达到验收标准。

### 前置：Spec 1 ~ 6 基本完成

### 任务

| # | 任务 | 状态 | 涉及文件 |
|---|------|------|----------|
| 7.1 | 移动端响应式全面测试 & 修复（320px ~ 768px） | `pending` | 各页面组件 |
| 7.2 | 移动端对话侧边栏改为 Sheet（从左滑出） | `pending` | `components/chat-sidebar.tsx` |
| 7.3 | 移动端消息操作改为长按触发 | `pending` | 对话页组件 |
| 7.4 | 角色头像微光/边框效果 | `pending` | CSS |
| 7.5 | 动效审查——确保克制、流畅 | `pending` | 各组件 |
| 7.6 | 首屏性能优化（< 2s 目标） | `pending` | `next.config.ts`, 各页面 |
| 7.7 | 流式首字节性能优化（< 500ms 目标） | `pending` | `app/api/chat/route.ts` |
| 7.8 | 暗色主题全面检查——无刺眼亮色元素 | `pending` | 全局 CSS |

### 覆盖需求
- F-THEME-01 ~ F-THEME-04
- US-11
- AC-10 ~ AC-12

### 验收
- iPhone / Android 浏览器可正常使用所有功能
- 首屏 < 2s，流式首字节 < 500ms
- 全站暗色，动效克制流畅

---

## 开发顺序建议

```
Spec 1 (基础设施)
  │
  ▼
Spec 2 (角色卡系统)
  │
  ▼
Spec 3 (对话核心)
  │
  ├──────────┬──────────┐
  ▼          ▼          ▼
Spec 4    Spec 5    Spec 6
(消息操作) (对话管理) (Persona)
  │          │          │
  └──────────┴──────────┘
             │
             ▼
         Spec 7 (打磨)
```

> Spec 4/5/6 可以并行开发，互相不阻塞。
