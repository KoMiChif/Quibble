/**
 * Battle orchestrator: arena + priorities → differences → debate → verdict.
 * Returns the single BattleResponse the UI renders.
 */
import { getArena } from "@/lib/data/arena";
import type { BattleResponse, Priorities } from "@/lib/battle-types";
import { analyzeDifferences } from "./difference-engine";
import { runDebate } from "./debate";
import { judge } from "./judge";

export async function runBattle(priorities: Priorities): Promise<BattleResponse> {
  const arena = getArena();

  const differences = await analyzeDifferences(arena, priorities);
  const round = await runDebate(arena, priorities, differences);
  const rounds = [round];
  const verdict = await judge(arena, priorities, differences, rounds);

  return { arena, priorities, differences, rounds, verdict };
}
