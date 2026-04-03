# Campfire 🔥 — 产品需求文档 (PRD)

> **版本**：v1.0  
> **日期**：2026-04-03  
> **状态**：待开发  
> **仓库**：待创建（`campfire`）  
> **部署**：Vercel（`.vercel.app` 子域名）

---

## 一、项目概述

### 1.1 一句话定位

一个轻量、暗色、无账号的 AI 角色对话 Web 应用——用户选一个角色，开始聊天。

### 1.2 背景

SillyTavern 是目前最流行的 AI 角色对话前端（2.5MB JS + 94 个 npm 包），功能极其丰富但架构臃肿。Campfire 从零搭建，只保留核心对话体验，面向一小群朋友使用。

### 1.3 目标用户

- 项目作者（polaris）和几十个朋友
- 熟悉 AI 聊天的用户，无需教学
- 不需要账号注册、不需要多设备同步

### 1.4 核心体验目标

| # | 目标 | 衡量标准 |
|---|------|----------|
| G1 | **秒开即聊** | 首次加载 < 2s（Vercel CDN），选角色后立即开始对话 |
| G2 | **沉浸感** | 暗色主题 + 角色头像 + 流式输出，像和一个"人"在对话 |
| G3 | **零门槛** | 无账号、无安装、打开链接就用 |
| G4 | **对话可控** | 支持重新生成（Swipe）、编辑已发消息、删除消息 |

---

## 二、技术约束（已锁定）

| 项目 | 选型 | 备注 |
|------|------|------|
| 框架 | **Next.js 16** (App Router) | Turbopack + React Compiler |
| AI SDK | **Vercel AI SDK v6** (`ai@^6.0.0`) | `streamText` + `toUIMessageStreamResponse` |
| UI 组件 | **AI Elements 1.9+** | 基于 shadcn/ui，CLI 安装到代码库 |
| 样式 | **Tailwind CSS 4 + shadcn/ui** | 暗色主题 |
| 模型 | **DeepSeek Chat** (`deepseek/deepseek-chat`) | 固定，用户不可选 |
| API 网关 | **OpenRouter** | OpenAI 兼容接口，env 配置 API Key |
| 角色卡格式 | **TavernCard V2 PNG** | tEXt chunk 嵌入 JSON，PNG 即头像 |
| 角色卡存储 | `public/roles/` 静态目录 | 无管理后台，增删文件 + 重新部署 |
| 对话存储 | **localStorage** | 客户端本地，无服务端持久化 |
| 部署 | **Vercel** (Hobby Plan) | $0/月 |

---

## 三、用户故事

### 3.1 核心流程

```
用户打开链接
  → 看到角色列表（头像 + 名字 + 一行描述）
  → 点击一个角色
  → 进入对话界面，看到角色的开场白
  → 输入消息，AI 角色流式回复
  → 可以继续聊 / 重新生成 / 编辑消息 / 新建对话 / 返回选角色
```

### 3.2 用户故事列表

| ID | 角色 | 故事 | 优先级 |
|----|------|------|--------|
| US-01 | 用户 | 打开网站，看到所有可用角色卡的列表，选择一个开始对话 | **MVP** |
| US-02 | 用户 | 在对话界面发送消息，看到 AI 角色以流式方式回复 | **MVP** |
| US-03 | 用户 | 对 AI 的某条回复不满意，点击"重新生成"得到新回复 | **MVP** |
| US-04 | 用户 | 在多次重新生成之间切换浏览（Swipe 左右切换） | **MVP** |
| US-05 | 用户 | 编辑自己已发送的消息，AI 基于编辑后内容重新回复 | **MVP** |
| US-06 | 用户 | 删除对话中的某条消息 | **MVP** |
| US-07 | 用户 | 新建一个对话（同一角色，全新上下文） | **MVP** |
| US-08 | 用户 | 切换到该角色的其他历史对话 | **MVP** |
| US-09 | 用户 | 清空/删除某个对话 | **MVP** |
| US-10 | 用户 | 设置自己的名字和简短描述（Persona），角色会以此称呼我 | **MVP** |
| US-11 | 用户 | 在手机浏览器上正常使用所有功能 | **MVP** |
| US-12 | 用户 | 关闭浏览器再打开，之前的对话还在 | **MVP** |
| US-13 | 用户 | 看到 AI 回复中的 Markdown（加粗、斜体、列表、代码块）正确渲染 | **MVP** |
| US-14 | 用户 | 选择角色的备选开场白开始对话 | Phase 2 |
| US-15 | 用户 | 导出某个对话为文件 | Phase 2 |
| US-16 | 用户 | 查看 AI 的思考过程（DeepSeek R1 Reasoning） | Phase 2 |

---

## 四、功能需求

### 4.1 角色列表页

**路由**：`/`（首页）

| 需求 | 描述 |
|------|------|
| F-HOME-01 | 以卡片网格展示所有角色，每张卡片包含：头像（PNG）、角色名、一行描述（`description` 截断） |
| F-HOME-02 | 点击卡片进入该角色的对话页 |
| F-HOME-03 | 角色数据来源：构建时扫描 `public/roles/*.png`，解析 tEXt chunk 生成静态索引 |
| F-HOME-04 | 响应式布局——桌面 3-4 列，平板 2 列，手机 1 列 |
| F-HOME-05 | 暗色主题，卡片 hover 时有微动效 |

**角色卡片 UI 结构**：
```
┌───────────────────────┐
│  ┌─────┐              │
│  │ 头像 │  角色名      │
│  │(PNG) │  一行描述…   │
│  └─────┘              │
└───────────────────────┘
```

### 4.2 对话页

**路由**：`/chat/[characterId]`

#### 4.2.1 消息区域

| 需求 | 描述 |
|------|------|
| F-CHAT-01 | 进入对话页时，如果是新对话，显示角色的 `first_mes` 作为第一条 AI 消息 |
| F-CHAT-02 | AI 消息左侧显示角色头像（圆形裁切） |
| F-CHAT-03 | 用户消息右对齐，无头像 |
| F-CHAT-04 | 流式输出：AI 回复逐字/逐块出现，使用 `Shimmer` 组件显示加载态 |
| F-CHAT-05 | Markdown 渲染：加粗、斜体、列表、链接、代码块（内置于 `MessageResponse`） |
| F-CHAT-06 | 代码块语法高亮 + 一键复制（内置于 `CodeBlock`） |
| F-CHAT-07 | 新消息到达时自动滚动到底部，支持手动滚到底部按钮 (`ConversationScrollButton`) |
| F-CHAT-08 | 空对话状态提示 (`ConversationEmptyState`) |

#### 4.2.2 消息操作

| 需求 | 描述 |
|------|------|
| F-MSG-01 | **重新生成**：对 AI 的最后一条回复点击重新生成，生成新的回复分支 |
| F-MSG-02 | **Swipe**：在同一条消息的多个回复分支间左右切换（`MessageBranch`） |
| F-MSG-03 | **编辑消息**：长按或点击编辑按钮，修改已发送的用户消息内容，保存后 AI 重新回复 |
| F-MSG-04 | **删除消息**：删除对话中的某条消息（用户或 AI） |
| F-MSG-05 | **复制消息**：一键复制某条消息的文本内容 |
| F-MSG-06 | 操作入口：hover（桌面）或长按（移动端）消息时显示 `MessageToolbar` |

#### 4.2.3 输入区域

| 需求 | 描述 |
|------|------|
| F-INPUT-01 | 底部固定输入框，使用 `PromptInput` + `PromptInputTextarea` |
| F-INPUT-02 | 支持多行输入（Shift+Enter 换行，Enter 发送） |
| F-INPUT-03 | AI 正在回复时禁用发送按钮，显示停止生成按钮 |
| F-INPUT-04 | 输入框自适应高度（最大 6 行） |

#### 4.2.4 对话管理

| 需求 | 描述 |
|------|------|
| F-CONV-01 | 侧边栏（或下拉菜单）显示当前角色的所有历史对话 |
| F-CONV-02 | 新建对话按钮——创建全新上下文 |
| F-CONV-03 | 切换对话——点击历史对话加载其消息 |
| F-CONV-04 | 删除对话——确认后删除 |
| F-CONV-05 | 对话标题：自动取第一条用户消息的前 20 字，或显示时间 |

### 4.3 Persona 设置

| 需求 | 描述 |
|------|------|
| F-PERSONA-01 | 用户可设置自己的名字（默认为空，不填则不注入） |
| F-PERSONA-02 | 用户可设置一段简短描述（默认为空，不填则不注入） |
| F-PERSONA-03 | Persona 信息仅在用户主动填写后才注入 System Prompt；全空时 `[User Info]` 段整体省略 |
| F-PERSONA-04 | 设置入口：对话页顶部的设置图标，或角色列表页的设置入口 |
| F-PERSONA-05 | Persona 存储在 localStorage，全角色共享 |

### 4.4 数据持久化

| 需求 | 描述 |
|------|------|
| F-STORE-01 | 所有对话数据存储在浏览器 localStorage |
| F-STORE-02 | 数据按角色 ID 分区：`campfire:chats:{characterId}` |
| F-STORE-03 | Persona 数据：`campfire:persona` |
| F-STORE-04 | 页面关闭再打开，对话完整恢复 |
| F-STORE-05 | 当 localStorage 接近容量限制时（> 4MB），提示用户清理旧对话 |

### 4.5 主题 & 样式

| 需求 | 描述 |
|------|------|
| F-THEME-01 | **仅暗色主题**，不提供亮色切换 |
| F-THEME-02 | 色系参考 ai-werewolf 原型（深靛蓝背景 + 暖色点缀），但可微调 |
| F-THEME-03 | 角色头像周围有微光效果或边框，增强角色存在感 |
| F-THEME-04 | 所有动效保持克制——不要花哨，流畅优先 |

---

## 五、页面结构 & 路由

```
/                        → 角色列表页（首页）
/chat/[characterId]      → 对话页
/settings                → Persona 设置页（或做成对话页内的弹窗）
```

页面少，所以导航简单：
- 对话页左上角 ← 返回角色列表
- 对话页右上角 ⚙️ Persona 设置（可做弹窗）
- 对话页侧边 📋 对话列表

---

## 六、数据模型

### 6.1 角色卡（服务端/构建时生成）

```typescript
interface CharacterCard {
  id: string;                     // 文件名去 .png，如 "saber"
  name: string;                   // 角色名
  description: string;            // 角色描述（前端展示 + Prompt）
  personality: string;            // 性格特征
  scenario: string;               // 场景设定
  first_mes: string;              // 开场白
  mes_example: string;            // 示例对话
  system_prompt: string;          // 角色自带的系统提示词
  post_history_instructions: string; // jailbreak/后置指令
  alternate_greetings: string[];  // 备选开场白（Phase 2）
  tags: string[];                 // 标签
  creator: string;                // 创作者
  creator_notes: string;          // 创作者备注
  avatarUrl: string;              // "/roles/{id}.png"
}
```

### 6.2 对话（localStorage）

```typescript
interface ChatSession {
  id: string;                     // nanoid
  characterId: string;            // 关联角色
  title: string;                  // 自动生成的标题
  messages: UIMessage[];          // AI SDK v6 UIMessage 格式
  createdAt: number;              // 创建时间戳
  updatedAt: number;              // 最后更新时间戳
}

// UIMessage（AI SDK v6 结构）
interface UIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  parts: UIMessagePart[];
}

type UIMessagePart =
  | { type: 'text'; text: string }
  | { type: 'reasoning'; text: string }
  | { type: 'file'; mediaType: string; url: string }
  | { type: 'source-url'; url: string; title?: string };
```

### 6.3 Persona（localStorage）

```typescript
interface Persona {
  name: string;          // 用户名字，默认 ""（空字符串，不填则不注入）
  description: string;   // 用户描述，默认 ""（空字符串，不填则不注入）
}
```

---

## 七、API 接口

### 7.1 `POST /api/chat`

对话流式接口，核心。

**Request**：
```json
{
  "messages": "UIMessage[]",
  "characterId": "saber",
  "persona": {
    "name": "",
    "description": ""
  }
}
```

> `persona` 字段始终传递，但 `name` 和 `description` 默认为空字符串。服务端组装 System Prompt 时，仅在非空时注入 `[User Info]` 段。

**Response**：AI SDK v6 UIMessage Stream（`toUIMessageStreamResponse()` 生成）

**服务端逻辑**：
1. 根据 `characterId` 读取角色卡元数据
2. 用 `buildSystemPrompt(card, persona)` 组装完整 System Prompt
3. 调用 `streamText({ model, system, messages })` 
4. 返回 `result.toUIMessageStreamResponse()`

### 7.2 `GET /api/characters`

获取所有角色卡索引。

**Response**：
```json
{
  "characters": "CharacterCard[]"
}
```

**数据来源**：构建时从 `public/roles/*.png` 扫描生成的静态 JSON，运行时直接读取。

---

## 八、System Prompt 组装规则

```
[System]
{card.system_prompt}

[Character: {card.name}]
{card.description}

[Personality]
{card.personality}

[Scenario]
{card.scenario}

[Example Dialogue]
{card.mes_example}

[User Info]                          ← 仅当 persona.name 或 persona.description 非空时才包含此段
User's name is {persona.name}.      ← 仅当 name 非空
{persona.description}               ← 仅当 description 非空

[Post-History Instructions]
{card.post_history_instructions}
```

- 每个字段仅在非空时包含
- **Persona 默认为空**——用户未设置时，`[User Info]` 段整体不出现在 System Prompt 中
- `post_history_instructions` 放在最后（符合 SillyTavern 的 jailbreak 惯例）

---

## 九、角色卡管理流程

```
开发者/管理员操作：
1. 获取 TavernCard V2 格式的 PNG 角色卡文件
2. 将 PNG 文件放入 public/roles/ 目录
3. 文件名即 ID（如 saber.png → id: "saber"）
4. git push → Vercel 自动部署
5. 构建时脚本扫描 public/roles/*.png，解析 tEXt chunk，生成角色索引 JSON

删除角色：
1. 从 public/roles/ 删除 PNG 文件
2. 重新部署

注意：
- .gitignore 中添加 public/roles/*.png（不将第三方角色卡提交到开源仓库）
- 仓库中放一个示例角色卡（自创）用于演示
```

---

## 十、非功能需求

| 项目 | 要求 |
|------|------|
| **首屏加载** | < 2s（Vercel CDN + Next.js 16 Turbopack） |
| **流式首字节** | < 500ms（从用户发送到看到第一个字） |
| **移动端适配** | 响应式设计，320px 宽度可用 |
| **浏览器兼容** | Chrome/Safari/Firefox 最近 2 个大版本 |
| **无障碍** | 键盘可操作输入框和基本导航 |
| **安全** | API Key 服务端保管，不暴露给客户端；OpenRouter 请求走服务端代理 |
| **开源** | MIT License，仓库公开 |

---

## 十一、成本

| 项目 | 费用 |
|------|------|
| Vercel Hobby | $0/月 |
| OpenRouter (DeepSeek Chat) | ~$0.14/M input + $0.28/M output |
| 域名 | $0（使用 `.vercel.app`） |

> 预估月成本 < $5（几十人使用）。

---

## 十二、功能分期

### MVP（一期）

- 角色列表页
- 对话界面（流式 + Markdown + 代码高亮）
- 角色 PNG 解析 + 头像显示
- System Prompt 组装（含 Persona 注入）
- 多对话管理（新建/切换/删除）
- localStorage 持久化
- API Route 代理
- Swipe/重新生成
- 消息编辑 & 删除
- Persona 设置
- 移动端适配
- 暗色主题

### Phase 2（按需）

- 备选开场白选择
- 对话导出
- 速率限制
- 思维链展示（Reasoning，DeepSeek R1）
- PWA 支持

---

## 十三、项目结构（预估）

```
campfire/
├── app/
│   ├── layout.tsx                # 全局布局 + 暗色主题
│   ├── page.tsx                  # 角色列表页 (/)
│   ├── chat/
│   │   └── [characterId]/
│   │       └── page.tsx          # 对话页
│   ├── settings/
│   │   └── page.tsx              # Persona 设置（或做弹窗）
│   └── api/
│       ├── chat/
│       │   └── route.ts          # POST /api/chat（AI SDK v6 streamText）
│       └── characters/
│           └── route.ts          # GET /api/characters
├── components/
│   ├── ai-elements/              # AI Elements 组件（CLI 安装后自动生成）
│   │   ├── conversation.tsx
│   │   ├── message.tsx
│   │   ├── prompt-input.tsx
│   │   └── ...
│   ├── ui/                       # shadcn/ui 基础组件
│   ├── character-card.tsx        # 角色列表卡片
│   ├── chat-sidebar.tsx          # 对话列表侧边栏
│   └── persona-dialog.tsx        # Persona 设置弹窗
├── lib/
│   ├── png-parser.ts             # PNG tEXt chunk 解析（TavernCard V2）
│   ├── prompt-builder.ts         # System Prompt 组装
│   ├── characters.ts             # 角色卡索引读取
│   └── storage.ts                # localStorage 封装
├── public/
│   └── roles/                    # 角色卡 PNG 文件
│       ├── example.png           # 示例角色（自创，提交到 Git）
│       └── .gitkeep
├── scripts/
│   └── build-character-index.ts  # 构建时扫描 PNG 生成角色索引
├── .env.local                    # OPENROUTER_API_KEY, MODEL_ID
├── tailwind.config.ts
├── next.config.ts
└── package.json
```

---

## 十四、验收标准

| # | 验收项 | 通过标准 |
|---|--------|----------|
| AC-01 | 打开首页 | 能看到所有 `public/roles/` 中的角色卡，有头像、名字、描述 |
| AC-02 | 进入对话 | 点击角色卡后进入对话页，自动显示角色开场白 |
| AC-03 | 发送消息 | 输入文本发送后，AI 流式回复，Markdown 正确渲染 |
| AC-04 | 重新生成 | 点击重新生成，得到新回复，可以在新旧回复间切换 |
| AC-05 | 编辑消息 | 编辑用户消息后保存，AI 基于新内容重新回复 |
| AC-06 | 删除消息 | 删除某条消息后，对话历史正确更新 |
| AC-07 | 多对话 | 可新建、切换、删除对话，各对话独立 |
| AC-08 | Persona | 默认为空不影响对话；设置名字后，角色在回复中使用该名字称呼用户 |
| AC-09 | 持久化 | 关闭浏览器再打开，对话和 Persona 完整恢复 |
| AC-10 | 移动端 | iPhone / Android 浏览器上可正常使用所有功能 |
| AC-11 | 暗色主题 | 全站暗色，无亮色元素刺眼 |
| AC-12 | 性能 | 首屏 < 2s，流式首字节 < 500ms |
