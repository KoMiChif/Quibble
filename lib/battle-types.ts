/**
 * Shared contract between A (model/backend) and B (UI).
 * A produces these shapes; B renders them. Do not change without telling the other.
 * See PRD.md §6.
 */
import type { Sofa } from "./data/arena";

export type Priorities = {
  /** raw user input, e.g. "small apartment, 2 cats, $400 budget" */
  readonly raw: string;
};

/** One discriminating dimension the Difference Engine found between candidates. */
export type Difference = {
  readonly key: string; // machine key, e.g. "petProofFabric"
  readonly label: string; // human label, e.g. "面料抗抓"
  readonly winnerId: string; // which product wins this dimension
  readonly delta: string; // the concrete gap, e.g. "scratch-resistant vs standard blend"
  readonly relevance: number; // 0–1, how decision-relevant for THIS user
  readonly note: string; // why it matters to this user
};

export type DifferenceMap = {
  readonly dimensions: readonly Difference[]; // sorted by relevance desc
  readonly ties: readonly string[]; // dimensions that are effectively equal (no fake diffs)
};

export type DebateMessage = {
  readonly speakerId: string; // sofa id
  readonly speakerName: string; // display name incl. persona, e.g. "Latitude（精算小钢炮）"
  readonly text: string;
};

export type DebateRound = {
  readonly round: number;
  readonly messages: readonly DebateMessage[];
};

export type Verdict = {
  readonly winnerId: string;
  readonly why: string; // one-line summary
  readonly decidingDifference: string; // the subtle diff that tipped it
  readonly bestFor: string; // the kind of user this best fits
  readonly runnerUpId: string;
};

/** The single payload returned by POST /api/battle (MVP). */
export type BattleResponse = {
  readonly arena: readonly Sofa[];
  readonly priorities: Priorities;
  readonly differences: DifferenceMap;
  readonly rounds: readonly DebateRound[];
  readonly verdict: Verdict;
};
