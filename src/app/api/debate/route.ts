import { NextRequest, NextResponse } from 'next/server';

type Lang = 'he' | 'en';
type ElfId = 'barnaby' | 'pip' | 'ziggy';

interface DebateBody {
  lang?: Lang;
  language?: Lang;
  recipientName?: string;
  recipient?: string;
  interests?: string;
  budget?: number;
  roundSeed?: number;
}

const CYCLE_ORDER: ElfId[] = ['barnaby', 'pip', 'ziggy'];
let memoryCycleIndex = -1;

function pickNextWinner(roundSeed?: number): ElfId {
  if (typeof roundSeed === 'number' && Number.isFinite(roundSeed) && roundSeed > 0) {
    const idx = Math.abs(Math.floor(roundSeed)) % CYCLE_ORDER.length;
    memoryCycleIndex = idx;
    return CYCLE_ORDER[idx];
  }
  memoryCycleIndex = (memoryCycleIndex + 1) % CYCLE_ORDER.length;
  return CYCLE_ORDER[memoryCycleIndex];
}

function getApiKey(): string {
  return (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    ''
  ).trim();
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetriableStatus(status: number): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

function computeDistinctPrices(budget: number): Record<ElfId, number> {
  const b = Math.max(10, Math.round(budget));
  const rawBarnaby = Math.max(5, Math.round(b * 0.62));
  let rawPip = Math.max(5, Math.round(b * 0.81));
  let rawZiggy = Math.max(5, Math.min(b, Math.round(b * 0.96)));

  if (rawPip === rawBarnaby) rawPip = Math.min(b, rawBarnaby + 7);
  if (rawZiggy === rawPip || rawZiggy === rawBarnaby) {
    rawZiggy = Math.max(5, Math.min(b, Math.max(rawBarnaby, rawPip) + 6));
  }
  if (rawZiggy === rawPip) rawZiggy = Math.max(5, rawPip - 5);

  return {
    barnaby: rawBarnaby,
    pip: rawPip,
    ziggy: rawZiggy,
  };
}

function buildFallbackCouncil(
  lang: Lang,
  recipient: string,
  interests: string,
  budget: number,
  chosenWinner: ElfId
) {
  const isHe = lang === 'he';
  const primaryInterest =
    (interests.split(',')[0] || interests).trim() ||
    (isHe ? 'התחביבים שלהם' : 'their hobbies');
  const maxBudget = Math.max(10, Math.round(Number(budget) || 80));
  const prices = computeDistinctPrices(maxBudget);

  const pitchByElf: Record<
    ElfId,
    { gift: string; priceNum: number; line: string }
  > = isHe
    ? {
        barnaby: {
          gift: `ערכת ${primaryInterest} מקצועית`,
          priceNum: prices.barnaby,
          line: `ל${recipient} בתקציב של $${maxBudget}, שדרוג ${primaryInterest} שימושי ועמיד שווה כל דולר.`,
        },
        pip: {
          gift: `מארז ${primaryInterest} אישי ומעוצב`,
          priceNum: prices.pip,
          line: `שכחו מציוד קר — מארז ${primaryInterest} מרגש ל${recipient} יישאר זיכרון לכל החיים.`,
        },
        ziggy: {
          gift: `הפתעת ${primaryInterest} מוטרפת`,
          priceNum: prices.ziggy,
          line: `למה ללכת על בטוח כשאפשר להפתיע את ${recipient} עם טוויסט ${primaryInterest} בלתי נשכח?`,
        },
      }
    : {
        barnaby: {
          gift: `Pro ${primaryInterest} Utility Kit`,
          priceNum: prices.barnaby,
          line: `For ${recipient} under $${maxBudget}, a durable ${primaryInterest} upgrade beats flashy gimmicks every day.`,
        },
        pip: {
          gift: `Custom Engraved ${primaryInterest} Keepsake`,
          priceNum: prices.pip,
          line: `Forget cold specs—a heartfelt ${primaryInterest} keepsake gives ${recipient} a memory that lasts.`,
        },
        ziggy: {
          gift: `Wild Limited-Edition ${primaryInterest} Drop`,
          priceNum: prices.ziggy,
          line: `Play it safe and bore ${recipient}, or unleash a bold ${primaryInterest} surprise right inside budget!`,
        },
      };

  const winItem = pitchByElf[chosenWinner];

  return {
    debate: [
      {
        speaker: 'barnaby',
        pitchedGift: pitchByElf.barnaby.gift,
        estimatedPrice: `$${pitchByElf.barnaby.priceNum}`,
        message: pitchByElf.barnaby.line,
      },
      {
        speaker: 'pip',
        pitchedGift: pitchByElf.pip.gift,
        estimatedPrice: `$${pitchByElf.pip.priceNum}`,
        message: pitchByElf.pip.line,
      },
      {
        speaker: 'ziggy',
        pitchedGift: pitchByElf.ziggy.gift,
        estimatedPrice: `$${pitchByElf.ziggy.priceNum}`,
        message: pitchByElf.ziggy.line,
      },
    ],
    santaVerdict: {
      winningElf: chosenWinner,
      winningGift: winItem.gift,
      estimatedPrice: `$${winItem.priceNum}`,
      rationale: isHe
        ? `סנטה בחר ב${winItem.gift} ($${winItem.priceNum} מתוך $${maxBudget}) כמתנה המנצחת עבור ${recipient}.`
        : `Santa crowns ${winItem.gift} ($${winItem.priceNum} within $${maxBudget}) as the top pick for ${recipient}.`,
      giftTagNote: isHe ? `חג שמח ${recipient}! בול בשבילך.` : `Happy Holidays, ${recipient}!`,
    },
    source: 'workshop-synced-final',
  };
}

async function callGeminiWithFallback(apiKey: string, prompt: string) {
  const models = [
    'gemini-3.5-flash-lite',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
  ];

  let lastErrorText = '';
  let lastStatus = 503;

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.9,
              responseMimeType: 'application/json',
            },
          }),
        });

        const text = await resp.text();
        if (resp.ok) {
          const jsonResp = JSON.parse(text);
          const candidateText =
            jsonResp?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          if (candidateText) {
            return JSON.parse(candidateText);
          }
        }

        lastStatus = resp.status;
        lastErrorText = text;

        if (!isRetriableStatus(resp.status)) {
          break;
        }
        await sleep(650 * (attempt + 1));
      } catch (err) {
        lastErrorText = err instanceof Error ? err.message : String(err);
        await sleep(650 * (attempt + 1));
      }
    }
  }

  throw new Error(`Gemini unavailable (${lastStatus}): ${lastErrorText.slice(0, 240)}`);
}

export async function POST(req: NextRequest) {
  let body: DebateBody = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const lang: Lang = body.lang === 'en' || body.language === 'en' ? 'en' : 'he';
  const targetLanguageName = lang === 'en' ? 'English ONLY' : 'Hebrew ONLY';

  const recipient = String(
    body.recipientName || body.recipient || (lang === 'he' ? 'חבר קרוב' : 'Friend')
  ).trim();
  const interests = String(
    body.interests || (lang === 'he' ? 'קפה, גאדג׳טים וטיולים' : 'Coffee, gadgets, travel')
  ).trim();
  const budget = Math.max(10, Math.round(Number(body.budget) || 100));
  const chosenWinner: ElfId = pickNextWinner(body.roundSeed);
  const prices = computeDistinctPrices(budget);

  const apiKey = getApiKey();
  if (!apiKey) {
    return NextResponse.json(
      buildFallbackCouncil(lang, recipient, interests, budget, chosenWinner)
    );
  }

  const prompt = `
You are the orchestrator of Santa's Live Elf Council in a theatrical holiday workshop.
Generate a punchy, fast-paced live gift debate STRICTLY in ${targetLanguageName} for:
- Recipient: ${recipient}
- Interests: ${interests}
- Max Budget: $${budget}

CRITICAL RULES:
1. EVERY SINGLE WORD of pitchedGift, message, rationale, and giftTagNote MUST be written in ${targetLanguageName} (NEVER mix Hebrew and English words in the same sentence).
2. Character names are ALWAYS in English: "Barnaby" (Practical Elf), "Pip" (Sentimental Elf), "Ziggy" (Chaotic Elf), "Santa".
3. Each elf must pitch a CONCRETE, specific real-world gift item in pitchedGift (3-6 words) matching ${interests} and $${budget}.
4. Each elf's message must be ONE sharp, witty sentence (10-16 words max) reacting to the other elves' ideas and the $${budget} budget.
5. Distinct prices within $${budget}:
   - Barnaby estimatedPrice: "$${prices.barnaby}"
   - Pip estimatedPrice: "$${prices.pip}"
   - Ziggy estimatedPrice: "$${prices.ziggy}"
6. The winningElf MUST be "${chosenWinner}". Santa's rationale must be ONE crisp sentence explaining why ${chosenWinner}'s gift won within the $${budget} budget.

Return STRICT JSON matching this exact shape:
{
  "debate": [
    { "speaker": "barnaby", "pitchedGift": "...", "estimatedPrice": "$${prices.barnaby}", "message": "..." },
    { "speaker": "pip", "pitchedGift": "...", "estimatedPrice": "$${prices.pip}", "message": "..." },
    { "speaker": "ziggy", "pitchedGift": "...", "estimatedPrice": "$${prices.ziggy}", "message": "..." }
  ],
  "santaVerdict": {
    "winningElf": "${chosenWinner}",
    "winningGift": "...",
    "estimatedPrice": "$${prices[chosenWinner]}",
    "rationale": "...",
    "giftTagNote": "..."
  }
}
`;

  try {
    const parsed = await callGeminiWithFallback(apiKey, prompt);
    if (Array.isArray(parsed?.debate) && parsed?.santaVerdict) {
      parsed.santaVerdict.winningElf = chosenWinner;
      const winnerTurn = parsed.debate.find(
        (item: { speaker?: string }) => item?.speaker === chosenWinner
      );
      if (winnerTurn?.pitchedGift) {
        parsed.santaVerdict.winningGift = winnerTurn.pitchedGift;
      }
      parsed.santaVerdict.estimatedPrice = `$${prices[chosenWinner]}`;
      return NextResponse.json(parsed);
    }
    return NextResponse.json(
      buildFallbackCouncil(lang, recipient, interests, budget, chosenWinner)
    );
  } catch {
    return NextResponse.json(
      buildFallbackCouncil(lang, recipient, interests, budget, chosenWinner)
    );
  }
}
