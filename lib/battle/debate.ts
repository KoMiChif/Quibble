/**
 * Debate — each sofa argues for itself in its own voice, leaning on the
 * dimension(s) it wins in the Difference Map. Voices are static (from arena
 * persona); the argument angle is dynamic (from the differences).
 *
 * thinking OFF: in-character text, fast, clean.
 */
import { generateObject } from "ai";
import { z } from "zod";
import { subconsciousModel } from "@/lib/subconscious";
import type { Sofa } from "@/lib/data/arena";
import type {
  DebateRound,
  DifferenceMap,
  Priorities,
} from "@/lib/battle-types";
import { sofaBriefForDebate, speakerNameFor } from "./format";
import { OUTPUT_LANGUAGE } from "./config";

const debateSchema = z.object({
  messages: z.array(
    z.object({
      speakerId: z.string(),
      text: z.string().describe("1-2 sentences, in-character"),
    }),
  ),
});

export async function runDebate(
  arena: readonly Sofa[],
  priorities: Priorities,
  differences: DifferenceMap,
  round = 1,
): Promise<DebateRound> {
  const nameById = new Map(arena.map((s) => [s.id, speakerNameFor(s)]));
  const profiles = arena.map(sofaBriefForDebate).join("\n\n");
  const diffLines = differences.dimensions
    .map((d) => `- ${d.label}: winner=${d.winnerId} (${d.delta}) — ${d.note}`)
    .join("\n");

  const { object } = await generateObject({
    model: subconsciousModel,
    schema: debateSchema,
    maxOutputTokens: 1600,
    system:
      `Each sofa is a debater arguing why the shopper should pick IT. Respond in ${OUTPUT_LANGUAGE}. ` +
      `Rules: (1) Stay in each sofa's voice. (2) Each lead with the dimension it WINS in the ` +
      `difference map, tied to the shopper's priorities. (3) May jab rivals, but NEVER lie about ` +
      `specs. (4) 1-2 sentences each, punchy. (5) Output exactly one message per candidate id, ` +
      `in the given order.`,
    prompt:
      `Shopper priorities: "${priorities.raw}"\n\n` +
      `Key differences:\n${diffLines}\n\n` +
      `Debaters:\n\n${profiles}`,
  });

  // Attach deterministic display names; keep only valid, known speakers.
  const messages = object.messages
    .filter((m) => nameById.has(m.speakerId))
    .map((m) => ({
      speakerId: m.speakerId,
      speakerName: nameById.get(m.speakerId) as string,
      text: m.text,
    }));

  return { round, messages };
}
