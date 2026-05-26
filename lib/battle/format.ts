/**
 * Compact serializations of sofas for prompts. Context is 8192 tokens at this
 * deployment, so we send only decision-relevant fields, not the whole object.
 */
import type { Sofa } from "@/lib/data/arena";

/** Display name used as the speaker in the debate (kept deterministic, not model-invented). */
export function speakerNameFor(sofa: Sofa): string {
  return sofa.brand;
}

/** Granular, comparable facts — input to the Difference Engine. */
export function sofaBriefForDiff(sofa: Sofa): string {
  const signals = Object.entries(sofa.reviewSignals)
    .map(([k, v]) => `${k} ${(v * 100).toFixed(0)}%`)
    .join(", ");
  return [
    `id: ${sofa.id}`,
    `name: ${sofa.brand} ${sofa.name}`,
    `price: $${sofa.priceUsd}`,
    `width: ${sofa.dimensions.width}in, depth: ${sofa.dimensions.depth}in`,
    `seatDepth: ${sofa.seatDepthIn}in, legHeight: ${sofa.legHeightIn}in`,
    `seats: ${sofa.seats}, sleeper: ${sofa.isSleeper ? sofa.sleeperSize : "no"}`,
    `fabric: ${sofa.fabric}`,
    `cushionFill: ${sofa.cushionFill}, frame: ${sofa.frameMaterial}`,
    `weight: ${sofa.weightLbs}lb, capacity: ${sofa.weightCapacityLbs}lb`,
    `warranty: ${sofa.warrantyYears}yr, assembly: ${sofa.assemblyMinutes}min, boxes: ${sofa.shipBoxes}`,
    `rating: ${sofa.rating} (${sofa.reviewCount} reviews)`,
    `reviewSignals: ${signals}`,
  ].join("\n  ");
}

/** Persona + selling points — input to the debate. */
export function sofaBriefForDebate(sofa: Sofa): string {
  return [
    `id: ${sofa.id}`,
    `name: ${speakerNameFor(sofa)} — ${sofa.tagline}`,
    `voice: ${sofa.persona}`,
    `price: $${sofa.priceUsd}`,
    `pros: ${sofa.pros.join("; ")}`,
    `cons: ${sofa.cons.join("; ")}`,
  ].join("\n  ");
}
