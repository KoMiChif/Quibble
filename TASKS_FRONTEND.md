# 前端任务书 — B（UI）

> 配套 `PRD.md`。本文件只规定**要渲染什么数据 / 要满足什么功能**。
> **所有视觉决策——配色、排版、字体、布局、动效、persona 视觉形象、整体风格——100% 由你定。本文档与 PRD 不做任何外观规定。**

---

## 0. 你现在就能开工（不依赖后端）
已经给你两份现成文件：
- `lib/battle-types.ts` —— 数据契约（TypeScript 类型）。这是你和 A 之间的唯一约定。
- `lib/mock-battle.ts` —— 一份符合契约的**完整假数据** `MOCK_BATTLE`。

直接：
```ts
import { MOCK_BATTLE } from "@/lib/mock-battle";
```
拿它把整个界面渲染出来。A 的后端没好之前，你完全不用等。

---

## 1. 目标
把一个 `BattleResponse` 变成完整体验：用户看到几个候选商品 → 说出在意点 → 看商品们围绕**关键差异**辩论 → 得到一个带理由的**胜者结论**。怎么把它做得好看、好用、好演——你说了算。

## 2. 功能需求（只讲"要有什么"，不讲"怎么长")

**a. 候选商品展示（Arena）**
- 展示 `BattleResponse.arena` 里的每个商品。
- 可用字段（`Sofa` 类型，见 `lib/data/arena.ts`）：`name`、`brand`、`tagline`、`priceUsd`、`dimensions`、`fabric`、`features[]`、`rating`、`reviewCount`、`pros[]`、`cons[]` 等。挑哪些展示、怎么展示，你定。

**b. 在意点输入**
- 一个让用户输入自由文本在意点的入口（对应 `Priorities.raw`，例："小公寓 / 2 只猫 / 预算 $400"）。
- 提交后触发一次 battle（MVP 阶段可先直接读 `MOCK_BATTLE`）。

**c. 关键差异展示（Difference Map）**
- 展示 `differences.dimensions[]`：每条有 `label`、`winnerId`、`delta`、`relevance`(0–1)、`note`。
- 这是产品的核心卖点——"它揪出了真正要紧的细微差异"。怎么强调，你定。

**d. 辩论流（Debate）**
- 渲染 `rounds[].messages[]`，每条有 `speakerId`、`speakerName`、`text`。
- **唯一功能要求**：用户能轻松分辨是哪个商品在说话。用什么手段区分（颜色/头像/位置/标签…）完全你定。

**e. 胜者结论（Verdict）**
- 渲染 `verdict`：`winnerId`、`why`、`decidingDifference`、`bestFor`、`runnerUpId`。
- 让"谁赢了、为什么、是哪条微差翻的盘"一眼可见。形式你定。

## 3. 集成（mock → 真接口）
A 会做出 `POST /api/battle`，请求体 `{ priorities: { raw } }`，响应体就是 `BattleResponse`。
你只需把读 `MOCK_BATTLE` 的地方换成：
```ts
const res = await fetch("/api/battle", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ priorities: { raw } }),
});
const battle: BattleResponse = await res.json();
```
契约一致，所以这一步基本就是改个数据源。约 T+50min 跟 A 联调。

## 4. 文件归属（避免和 A 冲突）
- ✅ **你改**：`components/**`、`app/page.tsx`（或自建新路由/页面）、`app/globals.css`、`app/layout.tsx`
- ⛔ **别动（A 的）**：`lib/data/`、`lib/tools/`、`lib/agents/`、`lib/subconscious.ts`、`app/api/battle/`
- 🔒 **双方都别改**：`lib/battle-types.ts`、`lib/mock-battle.ts`（要改先喊一声）
- 现有 `components/chat-app.tsx` 可参考写法（`@ai-sdk/react`、`"use client"`），但建议**新建** battle 组件，别在它上面改，省得冲突。

## 5. 完成标准（DoD，纯功能、不含外观）
- [ ] 不连后端、只用 `MOCK_BATTLE` 就能完整跑通：商品 → 在意点输入 → 差异 → 辩论 → 胜者。
- [ ] 三个说话人在辩论里能被清楚区分。
- [ ] 差异的 `note` 和 `relevance`、胜者的 `decidingDifference` 都有体现（这是卖点）。
- [ ] 接 `/api/battle` 后端后仍正常。
- [ ] `pnpm dev`（已在跑）下无报错、首页能打开。

## 6. Demo（你负责录制 + 提交）
- 60 秒 Loom，**7:45 PM 前交**。脚本见 `PRD.md §12`。
- 录之前确认与 A 的真接口已联通（或退而用 `MOCK_BATTLE` 录，画面一致）。

## 7. 技术备注
- Next.js 16（有破坏性改动，写法拿不准时看 `node_modules/next/dist/docs/`，见 `AGENTS.md`）。
- 交互组件记得 `"use client"`。
- 范围别超 `PRD.md §8` 的 MVP；多轮辩论、加购 UI 等都是 stretch。
