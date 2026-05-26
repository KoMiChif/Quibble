# CartClash（购物擂台） — PRD / 分工

> Wayfair × Subconscious Hackathon · Track 1（顾客）· 2 人冲刺
> 提交：**7:45 PM Loom 60s 视频**。本文档目标：两人并行、互不堵塞。

---

## 1. 一句话
把你购物车里**难以抉择的几件商品拟人化**，让它们**为自己辩论**，并由 AI 揪出对你真正要紧的**细微关键差异**，几轮 battle 后判出**最适合你**的那一个。

## 2. 问题
购物决策瘫痪——人犹豫，恰恰因为候选品**很像**（同价位/风格/尺寸）。来回切页对比心累。

## 3. 核心洞察（产品命门）
不是"演性格"，而是 **能挖出细微但对这个用户真正决定性的 key difference 再开撕**。
- **语气层（静态）**：每件商品一个稳定音色，一耳朵能区分。
- **论点层（动态）**：它"争什么"由 **Difference Engine** 在当前对手组里实时算出——换一组对手，论点就变。

## 4. 判分对齐
| 评委要素 | 我们的实现 |
|---|---|
| Trigger | 用户把候选商品放进擂台 + 说出在意点 |
| Tooling | `get_arena()` / `get_product(id)` / Difference Engine |
| Logic | 差异分析（thinking 开）→ 多角色辩论（thinking 关）→ 裁判 |
| Outcomes | 结构化胜者卡：胜者 + 为什么 + 是哪条微差翻盘 + 最适合谁 |

落 **Track 1**。卖点：创意⭐⭐⭐、showmanship⭐⭐⭐、解决真实痛点。

---

## 5. 架构 / 流水线
```
候选商品(arena.ts)
   │  + 用户在意点(priorities)
   ▼
[Difference Engine]  thinking=ON   → DifferenceMap（只保留真实差异，按相关度排序）
   ▼
[Debate]  thinking=OFF             → DebateRound[]（每件认领自己赢的微差去主打）
   ▼
[Judge]  response_format=json      → Verdict（引用具体微差）
```

## 6. 接口契约（⚠️ 两人按这个写，定死别改）
```ts
// 用户输入
type Priorities = { raw: string };        // 例："小公寓, 2只猫, 预算$400"

// Difference Engine 输出
type DifferenceMap = {
  dimensions: {
    key: string;          // 例 "seatDepth"
    label: string;        // 例 "座深"
    winnerId: string;     // 哪件赢
    delta: string;        // 例 "24\" vs 22\""
    relevance: number;    // 0-1，对该用户的决策相关度
    note: string;         // 为何对这个用户重要
  }[];
  ties: string[];         // 实质相同的维度（不准编差异）
};

// 辩论
type DebateMessage = { speakerId: string; speakerName: string; text: string };
type DebateRound  = { round: number; messages: DebateMessage[] };

// 裁判
type Verdict = {
  winnerId: string;
  why: string;            // 一句话总结
  decidingDifference: string; // 翻盘的那条微差
  bestFor: string;        // 最适合什么样的用户
  runnerUpId: string;
};

// API 单次响应（MVP）
type BattleResponse = {
  arena: Sofa[];          // 来自 lib/data/arena.ts
  differences: DifferenceMap;
  rounds: DebateRound[];
  verdict: Verdict;
};
```
> A 产出这些 JSON，B 渲染这些 JSON。任一方未完成时，对方用假数据(下方 mock)自测。

## 7. 数据模型（A 负责扩 `lib/data/arena.ts`）
现有粗字段不够吵。补**可比细粒度字段**（尽量数值化，引擎才能算 delta）：
`seatDepthIn` · `cushionFill`（高回弹棉/羽绒混）· `frameMaterial` · `legHeightIn`（扫地机能否进）· `warrantyYears` · `weightCapacityLbs` · `assemblyMinutes` · `shipBoxes` · `reviewSignals`（{ sagging: 0.12, easyAssembly: 0.8, petProof: 0.4 ... } 评论提及比例）

---

## 8. 范围（钉死，别超）
**MVP（必须，对应 60s demo）**
- 3 张沙发预载擂台（先不做加购 UI）
- 一个输入框收用户在意点
- 后端：Difference Engine + **1 轮**辩论 + 裁判 → 返回 `BattleResponse`
- 前端：3 张商品卡 → 辩论流（3 个区分明显的说话人）→ 胜者卡

**Stretch（有时间再上，按序）**
1. 多轮 + 用户中途插话改在意点
2. 真·多智能体（每件商品独立一次 Subconscious 调用，并行）
3. 加购/选品 UI
4. 第二组"几乎一模一样"的沙发，专门秀微差能力（demo 高光）

## 9. 技术约束（Subconscious）
- 模型 `subconscious/tim-qwen3.6-27b`，OpenAI 兼容，provider 在 `lib/subconscious.ts`
- **thinking 默认关**；差异分析/裁判可切开（`createSubconsciousProvider(true)`）
- **上下文 8192 / 输出 5000**：商品属性写紧凑、轮数≤2、历史精简，否则截断
- 只支持 `function` 类型工具；结构化输出用 `response_format` json_schema
- ⚠️ Next.js 16 有破坏性改动，写代码前看 `node_modules/next/dist/docs/`（见 AGENTS.md）

---

## 10. 分工（角色制，谁擅长谁认领，可对调）

### 👤 A —「Brain」逻辑/Agent/数据
- [ ] 扩 `lib/data/arena.ts` schema + 补 3 张沙发细粒度数据 + mock `reviewSignals`
- [ ] `lib/tools/`：`get_arena()`、`get_product(id)`
- [ ] **Difference Engine**（thinking 开，输出 `DifferenceMap`）
- [ ] 辩论编排（thinking 关，输出 `DebateRound[]`，语气静态/论点来自差异图）
- [ ] 裁判（`response_format` → `Verdict`）
- [ ] `app/api/battle/route.ts`：串起流水线，返回 `BattleResponse`
- **产出**：能 `curl` 出完整 `BattleResponse` 的接口

### 👤 B —「Face」UI/UX/Demo（**所有视觉/设计决策全权归 B**）
- [ ] 擂台页：展示候选商品 + 在意点输入框
- [ ] 辩论流：渲染 `rounds[].messages[]`，让用户能分辨是哪个商品在说（区分方式 B 定）
- [ ] 胜者结论：渲染 `Verdict`
- [ ] 差异展示：渲染 `DifferenceMap`（卖点）
- [ ] **录 60s Loom**（脚本见下）+ 7:45 前提交
- 详见 `TASKS_FRONTEND.md`。配色/排版/风格等外观一律 B 说了算，PRD 不做规定。
- **产出**：用 mock `BattleResponse` 就能跑通的完整界面（不等后端）

### 🤝 集成点
- 双方先各自用 **同一份 mock `BattleResponse`** 开工（A 写完真接口后替换）。
- 约 T+50min 做一次对接联调。

---

## 11. 时间线（提交 7:45）
| 时点 | A | B |
|---|---|---|
| T+0–15 | 定 schema + mock BattleResponse（共同敲定）| 同左，拿到 mock 立刻开 UI |
| T+15–45 | Difference Engine + 辩论 + 裁判 | 擂台页 + 辩论流 + 胜者卡 |
| T+45–55 | 串 `/api/battle` 真接口 | 接真接口、调样式 |
| T+55–70 | **联调 + 修 bug** | **联调 + 录 demo** |
| T+70–75 | buffer | **提交 Loom** |

## 12. 60s Demo 脚本
1. 擂台 3 张沙发亮相（强调"看起来差不多"）
2. 用户输入："小公寓 / 2 只猫 / 预算 $400"
3. **Difference Engine** 弹出"真正要紧的 3 条差异"
4. 三张沙发各自主打自己赢的那条，互怼一轮（高光：人格鲜明）
5. **胜者卡**：胜者 + "翻盘点：耐抓聚酯面料" + "最适合：养宠的小户型"

## 13. 风险 & 取舍
- 多智能体多轮 → 上下文易爆：MVP 锁 1 轮、属性精简。
- 真实抓取被 403 → 用已抓到的真数据 + 合理估算（已标注来源）。
- 视觉/图片**不做**，去掉不确定性。
- thinking 全开会爆 token/变慢 → 只在差异分析+裁判开。

## 14. 命名
工作名 **CartClash / 购物擂台**（待定，可换：Showdown / Buy-bate / Faceoff）。
