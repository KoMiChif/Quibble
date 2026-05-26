/**
 * Difference Engine — the product's core. Given the candidates and the shopper's
 * priorities, surface the dimensions where they ACTUALLY differ and that matter
 * to THIS shopper, ranked by relevance. No fabricated differences.
 *
 * thinking is OFF (structured output): clean JSON requires it. The model reasons
 * inside the `note` field instead of a discarded preamble.
 */
import { generateObject } from "ai";
import { z } from "zod";
import { subconsciousModel } from "@/lib/subconscious";
import type { Sofa } from "@/lib/data/arena";
import type { DifferenceMap, Priorities } from "@/lib/battle-types";
import { sofaBriefForDiff } from "./format";
import { MAX_DIFFERENCES, OUTPUT_LANGUAGE } from "./config";

const differenceSchema = z.object({
  key: z.string().describe("machine key, e.g. petProofFabric"),
  label: z.string().describe("short human label"),
  winnerId: z.string().describe("id of the product that wins this dimension"),
  delta: z.string().describe("the concrete gap, e.g. '24in vs 22in'"),
  relevance: z.number().describe("0-1, how decision-relevant for THIS shopper"),
  note: z.string().describe("one sentence: why it matters to this shopper"),
});

const differenceMapSchema = z.object({
  dimensions: z.array(differenceSchema),
  ties: z.array(z.string()).describe("dimensions that are effectively equal"),
});

export async function analyzeDifferences(
  arena: readonly Sofa[],
  priorities: Priorities,
): Promise<DifferenceMap> {
  const validIds = new Set(arena.map((s) => s.id));
  const candidates = arena.map(sofaBriefForDiff).join("\n\n");

  const { object } = await generateObject({
    model: subconsciousModel,
    schema: differenceMapSchema,
    maxOutputTokens: 1400,
    system:
      `You are a meticulous furniture-comparison analyst. Respond in ${OUTPUT_LANGUAGE}. ` +
      `Find the dimensions where these candidates GENUINELY differ AND that matter to THIS ` +
      `shopper's stated priorities. Rules: (1) Only real differences present in the data — ` +
      `never invent one. (2) If a dimension is effectively equal, put it in "ties", not ` +
      `"dimensions". (3) Rank "dimensions" by relevance descending, at most ${MAX_DIFFERENCES}. ` +
      `(4) winnerId MUST be one of the given ids. (5) Honor hard constraints (e.g. a budget cap) ` +
      `in your relevance scoring.`,
    prompt:
      `Shopper priorities: "${priorities.raw}"\n\n` +
      `Candidates:\n\n${candidates}`,
  });

  // Validate ids and clamp, since the model can drift.
  const dimensions = object.dimensions
    .filter((d) => validIds.has(d.winnerId))
    .map((d) => ({ ...d, relevance: clamp01(d.relevance) }))
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, MAX_DIFFERENCES);

  return { dimensions, ties: object.ties };
}

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(1, n));
}
