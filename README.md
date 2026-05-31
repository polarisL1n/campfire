# 🔥 Campfire — 轻量级 AI 角色对话平台

> 围着篝火，和角色对话。
> An AI-native lightweight role-play chat web app, powered by Vercel AI SDK v6 and TavernCard V2.

[![Made with Next.js 16](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![Vercel AI SDK v6](https://img.shields.io/badge/Vercel%20AI%20SDK-v6-black)](https://sdk.vercel.ai/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind-4-38bdf8)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](https://opensource.org/licenses/MIT)

---

## ✨ 这是什么

Campfire 是一个 **AI 原生**的角色对话 Web 应用，可以理解为「**SillyTavern 的轻量 Web 版**」——但去掉了所有臃肿的本地配置、付费墙、复杂界面，专注做一件事：**让你和角色卡里的角色聊天**。

设计目的：

- ✅ 验证 **Vercel AI SDK v6** 的流式对话工程范式
- ✅ 落地 **TavernCard V2** 角色卡协议（PNG 内嵌 JSON metadata）
- ✅ 实践 **AI 原生 Web 应用**的最小可用工程结构
- ✅ 给朋友 / 自己 / 创作者一个开箱即用的角色对话工具

---

## 🎯 核心特性

| 特性 | 实现 |
|---|---|
| **流式对话** | Vercel AI SDK `streamText` + UIMessage Stream，SSE 推送 |
| **角色卡协议** | TavernCard V2 标准（PNG `tEXt` chunk 内嵌 base64 JSON） |
| **System Prompt 动态构建** | 根据角色卡的 `description` / `personality` / `scenario` / `mes_example` 拼装 |
| **Persona 注入** | 用户可设置自己的人设，注入到对话上下文 |
| **零账号系统** | 对话历史用 localStorage，不需要登录 |
| **暗色主题** | shadcn/ui + Tailwind CSS 4，篝火意象配色 |
| **模型可接** | OpenAI 兼容协议（默认 DeepSeek 官方 API），改 baseURL 即可换其他兼容厂商 |

---

## 🏗 技术栈

```
┌────────────────────────────────────────────────────────┐
│  Next.js 16 (App Router, React 19, Turbopack)          │
│  ├─ app/                                               │
│  │  ├─ page.tsx                  # 首页：角色列表       │
│  │  ├─ chat/[characterId]/       # 对话页              │
│  │  └─ api/                                            │
│  │     ├─ chat/route.ts          # streamText 主路由   │
│  │     └─ characters/route.ts    # 角色卡列表 API      │
│  ├─ components/                                        │
│  │  ├─ character-card.tsx                              │
│  │  └─ ui/ (shadcn/ui)                                 │
│  └─ lib/                                               │
│     ├─ characters.ts             # 角色卡加载器        │
│     ├─ png-parser.ts             # TavernCard V2 解析  │
│     ├─ prompt-builder.ts         # System Prompt 构建  │
│     └─ types.ts                                        │
└────────────────────────────────────────────────────────┘
              ↓
┌────────────────────────────────────────────────────────┐
│  Vercel AI SDK v6  ─────────────►  DeepSeek 官方 API    │
│  (streamText / UIMessageStream)    (OpenAI 兼容协议)    │
└────────────────────────────────────────────────────────┘
```

**关键依赖**：
- `next@16.2.2` · `react@19.2.4`
- `ai@^6.0.145` · `@ai-sdk/openai@^3.0.50` · `@ai-sdk/react@^3.0.147`
- `png-chunks-extract` + `png-chunk-text`（解析 TavernCard PNG）
- `tailwindcss@4` · `shadcn/ui` · `@base-ui/react`

---

## 🚀 快速启动

### 前置条件

- Node.js 20+ / pnpm（推荐）或 npm
- DeepSeek API Key（[申请地址](https://platform.deepseek.com/api_keys)，价格极优）

### 步骤

```bash
# 1. 克隆
git clone https://github.com/polarisL1n/campfire.git
cd campfire

# 2. 安装依赖
pnpm install   # 或 npm install

# 3. 配置环境
cp .env.example .env.local
# 编辑 .env.local，填入你的 DEEPSEEK_API_KEY

# 4. （可选）放入角色卡
# 把 TavernCard V2 PNG 文件放到 public/roles/ 下
# 项目自带一个 example.png 用于测试

# 5. 启动开发服务器
pnpm dev
# 浏览器访问 http://localhost:3000
```

### 一键部署到 Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/polarisL1n/campfire&env=DEEPSEEK_API_KEY,MODEL_ID&envDescription=DeepSeek%20official%20API%20key%20required.%20Model%20ID%20defaults%20to%20deepseek-chat.)

---

## 📖 关键设计决策

### 为什么用 TavernCard V2 PNG 而不是 JSON？

PNG 角色卡是开源社区事实标准，**同一个文件既是头像又是元数据载体**：

```
character.png
  ├─ 图像数据（用作头像，浏览器可直接 <img src> 显示）
  └─ tEXt chunk
      └─ keyword: "chara"
          └─ value: base64(JSON.stringify(TavernCardV2))
```

读取流程：
1. `png-chunks-extract` → 切出所有 chunks
2. 过滤 `name === 'tEXt'`
3. `png-chunk-text.decode` → `{ keyword, text }`
4. 找到 `keyword === 'chara'`
5. `Buffer.from(text, 'base64').toString('utf8')` → JSON 字符串
6. JSON.parse 即可

兼容 SillyTavern、Risu、Agnaistic 等社区生态导出的卡片。

### 为什么不存对话到数据库？

- 大多数用户的对话内容**敏感**或**只属于自己**
- 数据库引入用户系统、运维成本、隐私合规问题
- localStorage 在 Web 平台已经够用（角色数 × 对话数 × token 限制远低于 5MB 上限）
- **无账号 = 朋友收到链接立刻可用，零摩擦**

### 为什么固定 DeepSeek 不让用户选？

- 简化首屏配置，零学习成本
- DeepSeek 中文表现 + 价格极优，单角色对话场景性价比最高
- env 可改，部署者愿意切到 Claude / GPT 也只需要改一行

---

## 🗺 路线图（Roadmap）

- [x] v0.1 — 基础对话 + 角色卡 + Persona
- [ ] v0.2 — 对话编辑 / 删除 / 重新生成
- [ ] v0.3 — 多角色群聊（Agent 协作场景探索）
- [ ] v0.4 — 角色卡上传 UI（不止 `public/roles/` 文件管理）
- [ ] v0.5 — 主题市场 / 角色市场

---

## 📝 License

MIT

---

## 🙏 致谢

- [SillyTavern](https://github.com/SillyTavern/SillyTavern) — 角色卡协议的开源基石
- [Vercel AI SDK](https://sdk.vercel.ai/) — AI 原生工程的事实标准
- [shadcn/ui](https://ui.shadcn.com/) — 让 Tailwind 项目有了好看的组件起点

---

> Made with 🔥 by [polarisL1n](https://github.com/polarisL1n)
