/**
 * Battle pipeline knobs. Output language defaults to English for the
 * Wayfair-Boston judges; flip to "Chinese" (or any language) in one place.
 */
export const OUTPUT_LANGUAGE = "English";

/** MVP keeps it to a single debate round to stay well under the 8192-token context. */
export const DEBATE_ROUNDS = 1;

/** Max discriminating dimensions the Difference Engine surfaces. */
export const MAX_DIFFERENCES = 4;
