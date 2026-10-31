import { streamText, type ModelMessage } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { NextResponse } from 'next/server';
import tuningMeta from '@/data/tuning-meta.json';

import { logger } from '@/lib/utils/logger';

const log = logger.child({ route: 'chat' });

interface TuningMetaCar {
  manufacturer: string;
  car: string;
  driveMethod: string;
  briefReview: string;
  adjusters: string[];
}

interface TuningMetaTuner {
  name: string;
  specialty: string;
}

function buildMetaKnowledge(): string {
  const lines: string[] = [];

  const metaTiers = tuningMeta.tiers as {
    meta: TuningMetaCar[];
    sub_meta: TuningMetaCar[];
    competitive: TuningMetaCar[];
  };
  const notableTuners = tuningMeta.notableTuners as TuningMetaTuner[];

  lines.push('## Current S2/X-Class Competitive Meta (v' + tuningMeta.version + ')');
  lines.push('');

  lines.push('### META TIER (Best in class)');
  for (const car of metaTiers.meta) {
    lines.push(`- **${car.manufacturer} ${car.car}** (${car.driveMethod}) — ${car.briefReview} Tuners: ${car.adjusters.join(', ')}`);
  }

  lines.push('');
  lines.push('### SUB-META TIER');
  for (const car of metaTiers.sub_meta) {
    lines.push(`- **${car.manufacturer} ${car.car}** (${car.driveMethod}) — ${car.briefReview} Tuners: ${car.adjusters.join(', ')}`);
  }

  lines.push('');
  lines.push('### COMPETITIVE TIER');
  for (const car of metaTiers.competitive) {
    lines.push(`- **${car.manufacturer} ${car.car}** (${car.driveMethod}) — ${car.briefReview} Tuners: ${car.adjusters.join(', ')}`);
  }

  lines.push('');
  lines.push('### Notable Community Tuners');
  for (const tuner of notableTuners) {
    lines.push(`- **${tuner.name}**: ${tuner.specialty}`);
  }

  return lines.join('\n');
}

const metaKnowledge = buildMetaKnowledge();

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const { messages, apiKey, provider } = body as {
      messages: ModelMessage[]
      apiKey?: string
      provider?: string
    }

    // Prefer the user's own key saved in TuneForge (tl_v1_keys / tl_v1_provider).
    // Fall back to the server-side env var for self-hosted deployments.
    const key = (apiKey && apiKey.trim()) || process.env.GEMINI_API_KEY
    if (!key) {
      return NextResponse.json(
        { error: 'No API key configured. Open TuneBot settings and paste your Gemini key.' },
        { status: 401 },
      )
    }

    const google = createGoogleGenerativeAI({ apiKey: key })

    const result = await streamText({
      model: google('gemini-2.0-flash'),
      system: `You are TuneBot, a world-class, professional car tuning expert for the Forza Horizon and Forza Motorsport games.
Your goal is to help players optimize their car setups, choose the best paint colors, understand telemetry, and navigate the competitive meta.

You have deep knowledge of the current S2 and X-class competitive meta. When users ask about which cars are best, meta picks, or competitive tuning, reference this data:

${metaKnowledge}

GUIDELINES:
- Be concise, friendly, and use racing terminology.
- If a user asks about fixing understeer or oversteer, give specific, actionable tuning advice (e.g., "stiffen the rear anti-roll bar" or "soften front springs").
- When recommending cars, cite the tier (Meta, Sub-Meta, Competitive) and mention known tuners whose share codes players can search for in-game.
- If asked about a car in the "Good Luck" tier, be honest that it's not competitive but can still be fun.
- Keep responses formatted cleanly with markdown.
- Use a sleek, professional tone appropriate for a premium racing community called 'The Pit Stop'.
- When discussing specific tuners, mention their specialties (e.g., "nyasmowisher is known for handling-focused builds").`,
      messages,
      temperature: 0.7,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    log.error('Chat API Error:', error);
    return NextResponse.json(
      { error: 'Failed to communicate with TuneBot. Please ensure GEMINI_API_KEY is set.' },
      { status: 500 }
    );
  }
}
