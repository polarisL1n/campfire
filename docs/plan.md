# Campfire 🔥 — 轻量版角色对话平台方案

> **最后更新**：2026-04-03  
> **决策记录**：使用 Vercel AI SDK v6、PNG 标准角色卡、固定 DeepSeek 模型、少量角色卡、暗色主题

---

## 一、核心决策确认

| 决策项 | 结论 |
|--------|------|
| 对话/流式 SDK | **Vercel AI SDK v6**（`ai@^6.0.0` + `@ai-sdk/react`），不自己写 SSE |
| UI 组件 | **AI Elements 1.9+**（基于 shadcn/ui，CLI 安装到代码库可自定义） |
| 模型选择 | **固定 DeepSeek**（`deepseek/deepseek-chat`），管理员配置，用户不可选 |
| API 提供商 | **OpenRouter**（OpenAI 兼容 API），通过 env 配置 |
| 角色卡格式 | **PNG 标准**（TavernCard V2，tEXt chunk 嵌入 JSON） |
| 角色卡头像 | **PNG 本身就是头像**，在对话中显示 |
| 角色卡管理 | 少量，`public/roles/` 目录存放，无管理后台 |
| 对话存储 | localStorage，不需要账号系统 |
| 框架 | **Next.js 16**（Turbopack、React Compiler、`use cache`） |
| 样式 | **Tailwind CSS 4 + shadcn/ui**，暗色主题 |
| 部署 | Vercel |

---

## 二、SillyTavern 原始架构分析

### 规模
- **总代码量**：前端 ~2.5MB JS + 700KB HTML + 138KB CSS，后端 ~500KB JS
- **依赖**：94 个 npm 包
- **协议**：AGPL-3.0（我们从零写，不受限）

### 角色卡 PNG 标准（深入分析）

SillyTavern 的角色卡 PNG 是这样工作的：

**同一个 PNG 文件同时承担两个职责：头像图片 + 元数据载体**

#### 读取流程
```
PNG Buffer
  → png-chunks-extract(Uint8Array) → 提取所有 chunks
  → 过滤 name === 'tEXt' 的块
  → PNGtext.decode() → { keyword, text }
  → 优先找 keyword === 'ccv3' (V3)，其次 keyword === 'chara' (V2)
  → text 是 Base64 编码 → Buffer.from(text, 'base64').toString('utf8')
  → 得到 JSON 字符串
```

#### 写入流程
```
Character JSON string
  → 删除已有 'chara' / 'ccv3' tEXt 块
  → Base64(JSON) → 写入 keyword='chara' 的 tEXt 块（插在 IEND 之前）
  → 额外：spec 改为 'chara_card_v3' → 写入 keyword='ccv3' 块
  → 自定义 encode() 重组 chunks → 输出新 PNG Buffer
```

#### 依赖的 npm 包
- `png-chunks-extract` — 将 PNG 解析为 chunk 数组
- `png-chunk-text` — 编码/解码 tEXt 类型的 chunk
- 自定义 `png/encode.js`（69 行）— 重新拼装 PNG（基于 CRC32）

#### TavernCard V2 JSON 结构（嵌在 PNG 里的）
```json
{
  "spec": "chara_card_v2",
  "spec_version": "2.0",
  "data": {
    "name": "角色名",
    "description": "角色描述（核心人设）",
    "personality": "性格特征",
    "scenario": "场景设定",
    "first_mes": "开场白",
    "mes_example": "示例对话",
    "creator_notes": "创作者备注",
    "system_prompt": "系统提示词",
    "post_history_instructions": "历史后指令（jailbreak）",
    "alternate_greetings": ["备选开场白1", "备选开场白2"],
    "tags": ["tag1", "tag2"],
    "creator": "创作者",
    "character_version": "版本号",
    "extensions": {
      "talkativeness": 0.5,
      "fav": false,
      "depth_prompt": { "prompt": "", "depth": 4, "role": "system" }
    },
    "character_book": null
  }
}
```

#### 前端头像显示（SillyTavern 的做法）
```
前端 → getThumbnailUrl('avatar', 'CharName.png')
     → GET /thumbnail?type=avatar&file=CharName.png
     → 服务端用 Jimp 缩放原始 PNG → 缓存 → 返回缩略图
     → <img src="/thumbnail?type=avatar&file=CharName.png">
```

**我们的做法**：更简单——把 PNG 上传到 Vercel Blob 或 public 目录，直接用 URL 当 `<img src>`，同时从 PNG 解析元数据。

---

## 三、推荐方案

### 技术栈
- **Next.js 16 (App Router)** — Turbopack、React Compiler、`use cache`、Vercel 部署
- **Vercel AI SDK v6 (`ai@^6.0.0`)** — streamText + UIMessage parts + useChat + DefaultChatTransport
- **AI Elements 1.9+ (`ai-elements`)** — Conversation、Message、MessageBranch、CodeBlock、PromptInput 等组件
- **React + shadcn/ui + Tailwind CSS 4** — UI 基础，暗色主题
- **public/roles/ 目录** — 静态存放角色卡 PNG 文件
- **localStorage** — 客户端对话历史

### 架构
```
┌──────────────────────────────────────────────┐
│  Vercel (Next.js 16)                         │
│                                              │
│  ┌──────────────┐  ┌───────────────────────┐ │
│  │ 前端页面      │  │ Route Handlers        │ │
│  │ - 角色列表    │  │                       │ │
│  │ - 聊天界面    │  │ /api/chat             │ │ ← AI SDK v6 streamText()
│  │   (AI Elems) │  │ /api/characters       │ │ ← 角色卡索引
│  └──────────────┘  └───────────┬───────────┘ │
│                                │             │
│  ┌──────────────┐              │             │
│  │ public/roles/ │              │             │
│  │ (PNG 文件)    │              │             │
│  └──────────────┘              │             │
└────────────────────────────────┼─────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │  OpenRouter API          │
                    │  deepseek/deepseek-chat  │
                    │  (env 配置 API Key)       │
                    └─────────────────────────┘
```

### 关键设计

#### 1. Vercel AI SDK v6 集成
不需要自己写 SSE，直接用 `ai` 包 v6：

```typescript
// app/api/chat/route.ts — AI SDK v6 API
import { streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

const openrouter = createOpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function POST(req: Request) {
  const { messages, characterId } = await req.json();
  
  // 从角色卡构建 system prompt
  const card = await getCharacterCard(characterId);
  const systemPrompt = buildSystemPrompt(card);
  
  const result = streamText({
    model: openrouter(process.env.MODEL_ID!), // deepseek/deepseek-chat
    system: systemPrompt,
    messages,
    onError({ error }) {
      console.error('Stream error:', error);
    },
  });
  
  return result.toUIMessageStreamResponse(); // v6 用 toUIMessageStreamResponse
}
```

```tsx
// 前端用 AI SDK v6 useChat + AI Elements 组件
'use client';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Conversation, ConversationContent } from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import { MessageBranch, MessageBranchTrigger } from '@/components/ai-elements/message';
import { PromptInput, PromptInputTextarea } from '@/components/ai-elements/prompt-input';

export function ChatUI({ characterId, avatarUrl }: { characterId: string; avatarUrl: string }) {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
    body: { characterId },
  });
  
  return (
    <Conversation>
      <ConversationContent>
        {messages.map(message => (
          <Message key={message.id} from={message.role}>
            {message.role === 'assistant' && (
              <img src={avatarUrl} className="w-10 h-10 rounded-full" />
            )}
            <MessageContent>
              {message.parts.map((part, i) => {
                if (part.type === 'text') {
                  return <MessageResponse key={i}>{part.text}</MessageResponse>;
                  // ↑ MessageResponse 内置 Markdown 渲染 + 代码高亮
                }
                if (part.type === 'reasoning') {
                  return <details key={i}><summary>思考过程</summary>{part.text}</details>;
                }
                return null;
              })}
            </MessageContent>
            {message.role === 'assistant' && (
              <MessageBranch>
                <MessageBranchTrigger direction="prev" />
                <MessageBranchTrigger direction="next" />
              </MessageBranch>
            )}
          </Message>
        ))}
      </ConversationContent>
      <PromptInput onSubmit={text => sendMessage({ text })}>
        <PromptInputTextarea placeholder="说点什么..." />
      </PromptInput>
    </Conversation>
  );
}
```

**AI SDK v5 → v6 关键变更（影响我们的部分）**：
| v5 | v6 | 影响 |
|----|----|----|
| `Experimental_Agent` | **`ToolLoopAgent`** | 我们暂不用 Agent，不影响 |
| `generateObject()` | **`generateText()` + `Output.object()`** | 我们不用结构化输出，不影响 |
| `CoreMessage` | **`ModelMessage`** | 类型名变了 |
| `convertToCoreMessages` | **`convertToModelMessages`**（异步） | 需要 await |
| Tool `parameters` | **`inputSchema`** | 我们暂不用 Tool |
| `toDataStreamResponse()` | **`toUIMessageStreamResponse()`** | ⚠️ 必须用新方法 |

#### 2. 角色卡 PNG 处理

**上传流程**（管理后台）：
```
管理员上传 .png 文件
  → 前端读取文件，用 png-chunks-extract 在浏览器端解析 tEXt chunk
  → 提取角色 JSON 元数据 + 显示预览
  → POST /api/cards/upload（multipart: PNG 文件 + 解析出的 JSON）
  → 后端存 PNG 到 Vercel Blob → 保存角色索引（JSON/KV）
```

**浏览器端 PNG 解析**（关键代码，移植自 SillyTavern）：
```typescript
// lib/png-parser.ts
import extract from 'png-chunks-extract';
import PNGtext from 'png-chunk-text';

export function readCharacterFromPNG(buffer: ArrayBuffer): CharacterCard {
  const chunks = extract(new Uint8Array(buffer));
  const textChunks = chunks
    .filter(c => c.name === 'tEXt')
    .map(c => PNGtext.decode(c.data));
  
  // 优先 V3 (ccv3)，其次 V2 (chara)
  const ccv3 = textChunks.find(c => c.keyword.toLowerCase() === 'ccv3');
  const chara = textChunks.find(c => c.keyword.toLowerCase() === 'chara');
  const target = ccv3 || chara;
  
  if (!target) throw new Error('Not a valid character card PNG');
  
  const json = JSON.parse(atob(target.text));
  return json.data || json; // V2 的数据在 .data 下，V1 在顶层
}
```

**头像显示**：
```
角色卡 PNG 存在 Vercel Blob → 得到 URL
→ 对话界面中 <img src={card.avatarUrl} /> 直接显示
```

不需要 SillyTavern 那样的缩略图代理。Vercel Blob CDN 自带全球加速。

#### 3. 数据模型

```typescript
// 存在服务端的角色卡索引
interface CharacterCard {
  id: string;
  name: string;
  avatarUrl: string;          // Vercel Blob URL (PNG)
  description: string;
  personality: string;
  scenario: string;
  first_mes: string;
  mes_example: string;
  system_prompt: string;
  post_history_instructions: string;
  alternate_greetings: string[];
  tags: string[];
  creator_notes: string;      // 仅管理员可见
  created_at: string;
  updated_at: string;
}

// 存在 localStorage 的对话
interface ChatSession {
  characterId: string;
  messages: { role: 'user' | 'assistant'; content: string; timestamp: number }[];
  createdAt: number;
  updatedAt: number;
}
```

#### 4. Prompt 组装
```typescript
function buildSystemPrompt(card: CharacterCard): string {
  return [
    card.system_prompt,
    card.description && `[Character: ${card.name}]\n${card.description}`,
    card.personality && `[Personality]\n${card.personality}`,
    card.scenario && `[Scenario]\n${card.scenario}`,
    card.mes_example && `[Example dialogue]\n${card.mes_example}`,
    card.post_history_instructions,
  ].filter(Boolean).join('\n\n');
}
```

#### 5. 角色卡管理（无管理后台）
- 角色卡 PNG 直接放在 `public/roles/` 目录下
- Next.js 自动将 `public/` 目录作为静态资源服务
- 启动时或构建时扫描 `public/roles/*.png`，解析每个 PNG 的 tEXt chunk 生成角色索引
- 新增/删除角色卡 = 往 `public/roles/` 加/删 PNG 文件 + 重新部署
- `.gitignore` 中添加 `public/roles/*.png`，开源仓库不包含第三方角色卡

#### 6. 模型配置
```env
# .env.local
OPENROUTER_API_KEY=sk-or-v1-xxx
MODEL_ID=deepseek/deepseek-chat
```

#### 7. 监管风险
- ✅ Vercel 美国服务器，API 走 OpenRouter 海外
- ✅ `.vercel.app` 子域名不需要备案
- ⚠️ 角色卡内容你自己把控
- 💡 建议用 Vercel 默认域名分享给朋友

---

## 四、功能分期（已确认）

### MVP
- [ ] 角色列表页（PNG 头像 + 名字 + 描述）
- [ ] 对话界面（AI Elements: Conversation + Message + PromptInput）
- [ ] 流式输出 + Markdown 渲染 + 代码高亮（MessageResponse + CodeBlock 内置）
- [ ] 角色 PNG 解析（tEXt chunk 元数据 + 头像显示）
- [ ] System Prompt 组装
- [ ] 多对话管理（新建/切换/清空）
- [ ] localStorage 对话持久化
- [ ] API Route 代理（固定 DeepSeek，隐藏 key）
- [ ] Swipe/重新生成（MessageBranch 组件）
- [ ] 消息编辑 & 删除（MessageToolbar + MessageAction）
- [ ] 简单 Persona（用户名 + 描述）
- [ ] 移动端适配（响应式）
- [ ] 暗色主题

### Phase 2（按需）
- [ ] 备选开场白选择
- [ ] 对话导出
- [ ] 速率限制
- [ ] 思维链展示（Reasoning 组件，DeepSeek R1）
- [ ] PWA 支持

---

## 五、SillyTavern 代码复用

### 直接移植（核心）
1. **`src/character-card-parser.js`**（99 行）— PNG tEXt chunk 读写，**MVP 就需要**
2. 依赖的两个包：`png-chunks-extract`、`png-chunk-text`
3. 如果需要浏览器端写入 PNG：`src/png/encode.js`（69 行，自定义 PNG 编码器）

### 参考但不复用
- Prompt 组装思路（我们简化为 ~30 行）
- 前端头像显示逻辑（我们直接用 URL，不需要缩略图代理）

### 完全不需要
- Express 后端、jQuery 前端、多 provider 适配
- 缩略图系统（Jimp 处理）
- 用户系统、文件系统存储

---

## 六、成本估算

| 项目 | 费用 |
|------|------|
| Vercel Hobby（免费层） | $0/月 |
| OpenRouter API（DeepSeek Chat） | ~$0.14/M input + $0.28/M output |
| 域名（可选） | $0（用 .vercel.app） |

> 几十个朋友使用，月成本预计 < $5。

---

## 七、项目名

**Campfire** 🔥 — 篝火。和 ai-werewolf 项目呼应。

---

## 八、AI SDK v6 关键特性备忘

### v6 新增（相比 v5）
- **`ToolLoopAgent`** 替代 `Experimental_Agent`，`system` → `instructions`
- **`generateObject` / `streamObject` 弃用**，改用 `generateText` + `Output.object()`
- **`convertToModelMessages` 变为异步**（需 await）
- Tool 严格模式从全局 `providerOptions` 改为每个 Tool 的 `strict` 属性
- Embedding 方法重命名：`textEmbeddingModel` → `embeddingModel`
- Token 详情结构变化：`cachedInputTokens` → `inputTokenDetails.cacheReadTokens`
- OpenAI provider 默认 `strictJsonSchema: true`

### 与 Campfire 直接相关的 API
```
// 服务端
streamText() → result.toUIMessageStreamResponse()

// 客户端
useChat({ transport: new DefaultChatTransport({ api, body }) })
messages → message.parts[] → part.type: 'text' | 'reasoning' | 'file' | 'source-url'
sendMessage() 替代 append()
regenerate() 替代 reload()

// 包依赖
ai@^6.0.0
@ai-sdk/react@^3.0.0
@ai-sdk/openai@^3.0.0 (OpenRouter 兼容)
ai-elements@^1.9.0 (CLI 安装组件到代码库)
```

### AI Elements 可用组件
| 组件 | 用途 |
|------|------|
| `Conversation` + `ConversationContent` | 对话容器，自动粘底滚动 |
| `Message` + `MessageContent` + `MessageResponse` | 消息气泡 + 内置 Markdown + 代码高亮 |
| `MessageBranch` + `MessageBranchTrigger` | Swipe/重新生成导航 |
| `MessageToolbar` + `MessageAction` | 消息操作（复制/编辑/删除） |
| `CodeBlock` | 代码高亮块 |
| `PromptInput` + `PromptInputTextarea` | 输入框 |
| `ConversationScrollButton` | 滚到底部按钮 |
| `ConversationEmptyState` | 空对话提示 |
| `Shimmer` | 流式加载动画 |
| `Reasoning` | 思维链展示（DeepSeek R1） |
