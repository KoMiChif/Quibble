"use client";

import { FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import type { BattleResponse } from "@/lib/battle-types";
import { MOCK_BATTLE } from "@/lib/mock-battle";
import type { Sofa } from "@/lib/data/arena";

const fallbackPriorities = "Small apartment, 2 cats, $400 budget";

const ENGLISH_DEMO_BATTLE: BattleResponse = {
  ...MOCK_BATTLE,
  priorities: { raw: fallbackPriorities },
  differences: {
    dimensions: [
      {
        key: "petProofFabric",
        label: "Pet-resistant fabric",
        winnerId: "serta-gabi-dreamglide",
        delta: "Scratch-resistant woven polyester vs standard fabric blends",
        relevance: 0.9,
        note: "With two cats, fabric durability is not a nice-to-have. It determines whether the sofa still looks decent after daily use.",
      },
      {
        key: "footprintWidth",
        label: "Apartment footprint",
        winnerId: "latitude-run-tufted-convertible",
        delta: '55.5 in wide vs 78 in vs 85 in',
        relevance: 0.8,
        note: "In a small apartment, a few inches can decide whether the sofa fits the wall, walkway, or elevator.",
      },
      {
        key: "price",
        label: "Price vs budget",
        winnerId: "latitude-run-tufted-convertible",
        delta: "$347 vs $399 vs roughly $899",
        relevance: 0.75,
        note: "A $400 budget is a hard constraint. The premium sleeper makes a strong argument, but it is in a different price band.",
      },
    ],
    ties: ["All three can seat at least two people", "Ratings are close enough to avoid over-indexing on stars"],
  },
  rounds: [
    {
      round: 1,
      messages: [
        {
          speakerId: "latitude-run-tufted-convertible",
          speakerName: "Latitude Run",
          text: "I am $347, compact, and still convert into a guest bed. For a small apartment with a real budget, I solve the most constraints at once.",
        },
        {
          speakerId: "minimore-etta-modern",
          speakerName: "Minimore",
          text: "You can fit me into an actual living room story. I bring the roomy three-seat comfort, cleaner silhouette, and color choice that makes the place feel intentional.",
        },
        {
          speakerId: "serta-gabi-dreamglide",
          speakerName: "Serta",
          text: "Two cats change the math. Cheap fabric becomes expensive when it looks tired in a year. My durable weave and queen sleeper are built for the long game.",
        },
      ],
    },
  ],
  verdict: {
    winnerId: "latitude-run-tufted-convertible",
    why: "Latitude Run wins because it stays under the $400 ceiling while solving the small-space problem and still adding sleeper utility.",
    decidingDifference:
      "Price vs budget beats pet fabric this time: durability matters, but the premium option costs more than twice the stated budget.",
    bestFor: "Renters with tight floor plans, strict budgets, and occasional overnight guests.",
    runnerUpId: "serta-gabi-dreamglide",
  },
};

const productPresentation: Record<
  string,
  {
    image: string;
    persona: string;
    strength: string;
    accent: string;
    initials: string;
  }
> = {
  "latitude-run-tufted-convertible": {
    image: "/sofas/latitude-run.png",
    persona: "The Budget Acrobat",
    strength: "Compact footprint",
    accent: "var(--latitude-accent)",
    initials: "LR",
  },
  "minimore-etta-modern": {
    image: "/sofas/minimore-etta.png",
    persona: "The Style Favorite",
    strength: "Roomy 3-seater",
    accent: "var(--minimore-accent)",
    initials: "ME",
  },
  "serta-gabi-dreamglide": {
    image: "/sofas/serta-gabi.png",
    persona: "The Long-Game Pick",
    strength: "Pet-tough sleeper",
    accent: "var(--serta-accent)",
    initials: "SG",
  },
};

export default function Home() {
  const [priorities, setPriorities] = useState(fallbackPriorities);
  const [battle, setBattle] = useState<BattleResponse>(ENGLISH_DEMO_BATTLE);
  const [isLoading, setIsLoading] = useState(false);
  const [dataSource, setDataSource] = useState<"mock" | "api">("mock");

  const productsById = useMemo(() => {
    return new Map(battle.arena.map((product) => [product.id, product]));
  }, [battle.arena]);

  const winner = productsById.get(battle.verdict.winnerId);
  const runnerUp = productsById.get(battle.verdict.runnerUpId);
  const topDifference = battle.differences.dimensions[0];

  async function runBattle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/battle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priorities: { raw: priorities } }),
      });

      if (!response.ok) {
        throw new Error(`Battle API failed with ${response.status}`);
      }

      setBattle((await response.json()) as BattleResponse);
      setDataSource("api");
    } catch {
      setBattle({ ...ENGLISH_DEMO_BATTLE, priorities: { raw: priorities } });
      setDataSource("mock");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="cartclash-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">CartClash</p>
          <h1>Let your cart argue before you buy.</h1>
          <p>
            Three similar sofas enter the arena. The AI finds the tiny differences
            that actually matter for your life, then lets each product make its case.
          </p>
        </div>

        <form className="priority-card" onSubmit={runBattle}>
          <div>
            <span>Decision context</span>
            <label htmlFor="priorities">What do you care about?</label>
          </div>
          <textarea
            id="priorities"
            value={priorities}
            onChange={(event) => setPriorities(event.target.value)}
            rows={3}
            placeholder="Small apartment, 2 cats, $400 budget"
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Running the arena..." : "Start the battle"}
          </button>
          <small>
            {dataSource === "api"
              ? "Using live /api/battle"
              : "Using demo data until the agent endpoint is ready"}
          </small>
        </form>
      </section>

      <section className="arena-section" aria-label="Sofa arena">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Arena</p>
            <h2>The contenders look close. The details are not.</h2>
          </div>
          <span className="arena-count">{battle.arena.length} products</span>
        </div>

        <div className="product-grid">
          {battle.arena.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="story-grid" aria-label="Battle analysis">
        <div className="difference-panel">
          <div className="panel-heading">
            <p className="section-kicker">Difference Engine</p>
            <h2>The deciding details</h2>
            <p>
              Ranked by relevance to: <strong>{battle.priorities.raw}</strong>
            </p>
          </div>

          <div className="difference-list">
            {battle.differences.dimensions.map((dimension, index) => {
              const product = productsById.get(dimension.winnerId);
              const tone = getProductPresentation(dimension.winnerId);

              return (
                <article className="difference-card" key={dimension.key}>
                  <div className="rank" style={{ background: tone.accent }}>
                    {index + 1}
                  </div>
                  <div>
                    <div className="difference-title">
                      <h3>{dimension.label}</h3>
                      <span>{Math.round(dimension.relevance * 100)}%</span>
                    </div>
                    <p className="delta">{dimension.delta}</p>
                    <p>{dimension.note}</p>
                    <strong>Edge: {product?.brand ?? dimension.winnerId}</strong>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="tie-row" aria-label="Ties">
            {battle.differences.ties.map((tie) => (
              <span key={tie}>{tie}</span>
            ))}
          </div>
        </div>

        <div className="debate-panel">
          <div className="panel-heading">
            <p className="section-kicker">Live Debate</p>
            <h2>Each sofa argues from its strongest edge.</h2>
          </div>

          <div className="message-list">
            {battle.rounds.flatMap((round) =>
              round.messages.map((message) => {
                const product = productsById.get(message.speakerId);
                const tone = getProductPresentation(message.speakerId);

                return (
                  <article
                    className="message-card"
                    key={`${round.round}-${message.speakerId}`}
                    style={{ borderLeftColor: tone.accent }}
                  >
                    <div className="speaker-avatar" style={{ background: tone.accent }}>
                      {tone.initials}
                    </div>
                    <div>
                      <div className="speaker-line">
                        <h3>{message.speakerName}</h3>
                        <span>{tone.persona}</span>
                      </div>
                      <p>{message.text}</p>
                      <small>
                        {product ? `${product.brand} · ${tone.strength}` : tone.strength}
                      </small>
                    </div>
                  </article>
                );
              }),
            )}
          </div>
        </div>
      </section>

      <section className="verdict-section" aria-label="Verdict">
        <div className="winner-card">
          <p className="section-kicker">Judge</p>
          <h2>{winner ? `${winner.brand} wins` : battle.verdict.winnerId}</h2>
          <p>{battle.verdict.why}</p>
          {topDifference ? (
            <div className="top-difference">
              <span>Most relevant signal</span>
              <strong>{topDifference.label}</strong>
            </div>
          ) : null}
        </div>

        <div className="verdict-grid">
          <article>
            <span>Deciding difference</span>
            <strong>{battle.verdict.decidingDifference}</strong>
          </article>
          <article>
            <span>Best for</span>
            <strong>{battle.verdict.bestFor}</strong>
          </article>
          <article>
            <span>Runner-up</span>
            <strong>{runnerUp?.brand ?? battle.verdict.runnerUpId}</strong>
          </article>
        </div>
      </section>
    </main>
  );
}

function ProductCard({ product }: { product: Sofa }) {
  const presentation = getProductPresentation(product.id);
  const petSignal = product.reviewSignals.petProof ?? product.reviewSignals.durableFabric ?? 0;
  const budgetLabel = product.priceEstimated ? "estimated" : "listed";

  return (
    <article className="product-card" style={{ borderTopColor: presentation.accent }}>
      <div className="product-image-wrap">
        <Image
          src={presentation.image}
          alt={`${product.brand} ${product.name}`}
          fill
          sizes="(max-width: 960px) 100vw, 33vw"
          priority={product.id === "latitude-run-tufted-convertible"}
        />
        <span style={{ background: presentation.accent }}>{presentation.persona}</span>
      </div>

      <div className="product-title">
        <h3>{product.brand}</h3>
        <p>{product.name}</p>
      </div>

      <div className="price-row">
        <strong>${product.priceUsd}</strong>
        <span>{budgetLabel}</span>
      </div>

      <p className="tagline">{product.tagline}</p>

      <dl className="stats-grid">
        <div>
          <dt>Width</dt>
          <dd>{product.dimensions.width} in</dd>
        </div>
        <div>
          <dt>Seats</dt>
          <dd>{product.seats}</dd>
        </div>
        <div>
          <dt>Pet signal</dt>
          <dd>{Math.round(petSignal * 100)}%</dd>
        </div>
        <div>
          <dt>Setup</dt>
          <dd>{product.assemblyMinutes} min</dd>
        </div>
      </dl>
    </article>
  );
}

function getProductPresentation(productId: string) {
  return (
    productPresentation[productId] ?? {
      image: "/sofas/latitude-run.png",
      persona: "The Contender",
      strength: "Balanced pick",
      accent: "var(--brand)",
      initials: "CC",
    }
  );
}
