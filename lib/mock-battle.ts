/**
 * Shared demo-quality mock. B develops the UI against this with ZERO backend.
 * A targets this exact shape; once /api/battle is live, B swaps the import for a fetch.
 * Content here is also the reference for the 60s demo narrative.
 */
import { ARENA } from "./data/arena";
import type { BattleResponse } from "./battle-types";

export const MOCK_BATTLE: BattleResponse = {
  arena: ARENA,
  priorities: { raw: "小公寓 · 2 只猫 · 预算 $400" },
  differences: {
    dimensions: [
      {
        key: "petProofFabric",
        label: "面料抗抓（养宠耐用度）",
        winnerId: "serta-gabi-dreamglide",
        delta: "高质聚酯（防抓）vs 普通织物 / 聚酯混纺",
        relevance: 0.9,
        note: "你有 2 只猫——面料抗不抗抓，直接决定这张沙发能撑多久。",
      },
      {
        key: "footprintWidth",
        label: "占地宽度",
        winnerId: "latitude-run-tufted-convertible",
        delta: "55.5\" vs 78\" vs 85\"",
        relevance: 0.8,
        note: "小公寓，沙发越窄越实际，55.5\" 明显更友好。",
      },
      {
        key: "price",
        label: "价格 vs 预算",
        winnerId: "latitude-run-tufted-convertible",
        delta: "$347 vs $399 vs ~$899",
        relevance: 0.75,
        note: "预算 $400 是硬线，Serta 超支 2 倍多，不在同一档。",
      },
    ],
    ties: ["座位数（都坐得下 2 人）", "评分（4.3–4.5 差距可忽略）"],
  },
  rounds: [
    {
      round: 1,
      messages: [
        {
          speakerId: "latitude-run-tufted-convertible",
          speakerName: "Latitude（精算小钢炮）",
          text: "$347，预算内还省 $53。我才 55.5 寸宽——是真的塞得进小公寓那种。还带 USB、杯架、能变客床。这有什么好纠结的？",
        },
        {
          speakerId: "minimore-etta-modern",
          speakerName: "Minimore（氛围咖）",
          text: "亲，$347 的混纺料配俩杯架，那叫机场候机椅，不叫客厅。我 21 种配色、三人位蓬松靠背——家，是要好看、要有氛围的。",
        },
        {
          speakerId: "serta-gabi-dreamglide",
          speakerName: "Serta（老法师）",
          text: "你俩这轮都要输。两只猫，普通织物撑不到 18 个月你就得重买。我是防抓聚酯，还是能贴墙展开的真 queen 床。预算咬咬牙花一次，十年不操心。",
        },
      ],
    },
  ],
  verdict: {
    winnerId: "latitude-run-tufted-convertible",
    why: "在 $400 硬预算内，只有它同时兼顾了小户型尺寸和多功能；Serta 更抗猫抓，但 $899 超支两倍多，已不是同一预算档的选择。",
    decidingDifference:
      "‘价格 vs 预算’这条压过了‘面料抗抓’——耐用很重要，但前提得买得起。",
    bestFor: "预算卡死、空间紧、偶尔留客过夜的租房党。",
    runnerUpId: "serta-gabi-dreamglide",
  },
};
