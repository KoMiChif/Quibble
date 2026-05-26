/**
 * Judge — weighs the discriminating differences against the shopper's priorities,
 * honors hard constraints (e.g. budget), and names the single difference that tipped it.
 *
 * thinking OFF for clean JSON; reasoning lives in `why` / `decidingDifference`.
 */
import { generateObject } from "ai";
import { z } from "zod";
import { subconsciousModel } from "@/lib/subconscious";
import type { Sofa } from "@/lib/data/arena";
import type {
  DebateRound,
  DifferenceMap,
  Priorities,
  Verdict,
} from "@/lib/battle-types";
import { OUTPUT_LANGUAGE } from "./config";

const verdictSchema = z.object({
  winnerId: z.string(),
  why: z.string().describe("one-line summary of the decision"),
  decidingDifference: z.string().describe("the subtle difference that tipped it"),
  bestFor: z.string().describe("the kind of shopper this best fits"),
  runnerUpId: z.string(),
});

export async function judge(
  arena: readonly Sofa[],
  priorities: Priorities,
  differences: DifferenceMap,
  rounds: readonly DebateRound[],
): Promise<Verdict> {
  const ids = arena.map((s) => s.id);
  const validIds = new Set(ids);
  const diffLines = differences.dimensions
    .map((d) => `- ${d.label}: winner=${d.winnerId} relevance=${d.relevance} (${d.delta}) — ${d.note}`)
    .join("\n");
  const transcript = rounds
    .flatMap((r) => r.messages.map((m) => `${m.speakerName}: ${m.text}`))
    .join("\n");

  const { object } = await generateObject({
    model: subconsciousModel,
    schema: verdictSchema,
    maxOutputTokens: 700,
    system:
      `You are an impartial shopping judge. Respond in ${OUTPUT_LANGUAGE}. Pick the single best ` +
      `match for THIS shopper. Rules: (1) Honor hard constraints first — a stated budget cap is ` +
      `a hard line; a product far over it is a different class, not a "stretch". (2) Then weigh ` +
      `the high-relevance differences. (3) winnerId and runnerUpId MUST be from the given ids and ` +
      `differ. (4) decidingDifference must name a concrete difference, not a platitude.`,
    prompt:
      `Shopper priorities: "${priorities.raw}"\n\n` +
      `Candidate ids: ${ids.join(", ")}\n\n` +
      `Key differences:\n${diffLines}\n\n` +
      `Debate transcript:\n${transcript}`,
  });

  // Guard against drift: ensure ids are valid and distinct.
  const winnerId = validIds.has(object.winnerId) ? object.winnerId : ids[0];
  let runnerUpId = validIds.has(object.runnerUpId) ? object.runnerUpId : ids[1];
  if (runnerUpId === winnerId) {
    runnerUpId = ids.find((id) => id !== winnerId) ?? ids[1];
  }

  return { ...object, winnerId, runnerUpId };
}
