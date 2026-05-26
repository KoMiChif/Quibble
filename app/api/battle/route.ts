import { z } from "zod";
import { runBattle } from "@/lib/battle";
import { requireSubconsciousApiKey } from "@/lib/subconscious";

export const maxDuration = 300;

const requestSchema = z.object({
  priorities: z.object({
    raw: z.string().min(1, "Tell us what you care about").max(500),
  }),
});

export async function POST(request: Request) {
  try {
    requireSubconsciousApiKey();
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Missing API key" },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid request", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const battle = await runBattle(parsed.data.priorities);
    return Response.json(battle);
  } catch (error) {
    console.error("[battle] pipeline failed:", error);
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Battle pipeline failed",
      },
      { status: 502 },
    );
  }
}
