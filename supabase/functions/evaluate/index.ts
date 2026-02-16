// Supabase Edge Function: POST /evaluate
// Deterministic supplement evaluation with audit logging

import { evaluate } from "../../../packages/rules-engine/src/index";
import type {
  Supplement,
  UserProfile,
  Goal,
} from "../../../packages/rules-engine/src/types";

const VALID_GOALS: Goal[] = ["sleep", "stress", "energy", "gut", "skin"];

const DISCLAIMER =
  "Bu değerlendirme tıbbi tavsiye niteliğinde değildir. Takviye kullanımından önce bir sağlık profesyoneline danışınız.";

// Simple in-memory rate limiter
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 30; // requests per window
const RATE_WINDOW_MS = 60_000; // 1 minute

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  entry.count++;
  return entry.count <= RATE_LIMIT;
}

// Validate request body
function validateRequest(body: unknown): {
  valid: boolean;
  error?: string;
  data?: { supplement_id: string; goal: Goal; user_profile: UserProfile };
} {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Request body gerekli" };
  }

  const b = body as Record<string, unknown>;

  if (!b.supplement_id || typeof b.supplement_id !== "string") {
    return { valid: false, error: "supplement_id (string) gerekli" };
  }

  if (!b.goal || !VALID_GOALS.includes(b.goal as Goal)) {
    return {
      valid: false,
      error: `goal gerekli: ${VALID_GOALS.join(", ")}`,
    };
  }

  if (!b.user_profile || typeof b.user_profile !== "object") {
    return { valid: false, error: "user_profile (object) gerekli" };
  }

  const p = b.user_profile as Record<string, unknown>;

  if (!p.age_band || typeof p.age_band !== "string") {
    return { valid: false, error: "user_profile.age_band gerekli" };
  }

  const profile: UserProfile = {
    age_band: p.age_band as string,
    pregnant_or_breastfeeding: Boolean(p.pregnant_or_breastfeeding),
    chronic_conditions: Array.isArray(p.chronic_conditions)
      ? p.chronic_conditions
      : [],
    meds: Array.isArray(p.meds) ? p.meds : [],
    allergy_history: Boolean(p.allergy_history),
    caffeine_sensitive: Boolean(p.caffeine_sensitive),
    hypertension: Boolean(p.hypertension),
    red_flags: Boolean(p.red_flags),
    tried_before: Boolean(p.tried_before),
    adverse_effects: Boolean(p.adverse_effects),
    goal: b.goal as Goal,
  };

  return {
    valid: true,
    data: {
      supplement_id: b.supplement_id as string,
      goal: b.goal as Goal,
      user_profile: profile,
    },
  };
}

// LLM rationale generation (with fallback)
async function generateRationale(
  supplementName: string,
  verdict: string,
  cautions: string[],
  goal: string
): Promise<{ rationale: string; alternatives: string[] }> {
  const llmKey = Deno.env.get("LLM_KEY");

  // Fallback if no LLM key
  if (!llmKey) {
    return getFallbackRationale(supplementName, verdict, cautions, goal);
  }

  try {
    const llmModel = Deno.env.get("LLM_MODEL") || "gpt-4o-mini";
    const prompt = `Sen takviye değerlendirme asistanısın. Kısa ve net Türkçe yaz. Tıbbi tavsiye VERME.

Takviye: ${supplementName}
Hedef: ${goal}
Karar: ${verdict}
Uyarılar: ${cautions.join("; ") || "Yok"}

1. "rationale": Neden bu karar verildi? (max 80 kelime, Türkçe)
2. "alternatives": Bu hedef için alternatif 3 öneri (takviye veya yaşam tarzı). Her biri 1 cümle.

JSON formatında yanıtla: {"rationale": "...", "alternatives": ["...", "...", "..."]}`;

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${llmKey}`,
        },
        body: JSON.stringify({
          model: llmModel,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.3,
          max_tokens: 300,
        }),
      }
    );

    if (!response.ok) {
      console.error("LLM API error:", response.status);
      return getFallbackRationale(supplementName, verdict, cautions, goal);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    // Try to parse JSON from LLM response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        rationale:
          typeof parsed.rationale === "string"
            ? parsed.rationale.slice(0, 500)
            : "",
        alternatives: Array.isArray(parsed.alternatives)
          ? parsed.alternatives.slice(0, 3).map((a: unknown) => String(a))
          : [],
      };
    }

    return getFallbackRationale(supplementName, verdict, cautions, goal);
  } catch (err) {
    console.error("LLM generation failed:", err);
    return getFallbackRationale(supplementName, verdict, cautions, goal);
  }
}

function getFallbackRationale(
  supplementName: string,
  verdict: string,
  cautions: string[],
  goal: string
): { rationale: string; alternatives: string[] } {
  const verdictText: Record<string, string> = {
    AL: "Mevcut kanıtlar ve risk profiliniz göz önünde bulundurulduğunda, bu takviyeyi deneyebilirsiniz.",
    BEKLE:
      "Şu an için bu takviyeyi başlamadan önce bir sağlık profesyoneline danışmanızı öneriyoruz.",
    GEREK_YOK:
      "Mevcut kanıt düzeyi ve risk profiliniz göz önünde bulundurulduğunda, bu takviyeye gerek olmayabilir.",
  };

  const rationale =
    verdictText[verdict] ||
    "Değerlendirme tamamlandı. Lütfen sonuçları dikkatlice inceleyin.";

  return {
    rationale:
      cautions.length > 0
        ? `${rationale} Dikkat: ${cautions[0]}.`
        : rationale,
    alternatives: [
      `${goal} hedefi için düzenli egzersiz ve uyku hijyeni önerilir.`,
      "Dengeli beslenme takviyelerden daha etkili olabilir.",
      "Bir diyetisyen veya doktorla görüşmeyi düşünün.",
    ],
  };
}

// @ts-ignore: Deno.serve
Deno.serve(async (req: Request) => {
  // CORS
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Yalnızca POST desteklenir" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const startTime = Date.now();

  try {
    // Parse body
    const body = await req.json();

    // Extract user ID from auth header (Supabase JWT)
    const authHeader = req.headers.get("Authorization") || "";
    const userId = body.user_id || "anonymous";

    // Rate limit
    if (!checkRateLimit(userId)) {
      return new Response(
        JSON.stringify({ error: "Rate limit aşıldı. Lütfen bekleyin." }),
        { status: 429, headers: { "Content-Type": "application/json" } }
      );
    }

    // Validate
    const validation = validateRequest(body);
    if (!validation.valid) {
      return new Response(
        JSON.stringify({ error: validation.error }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const { supplement_id, goal, user_profile } = validation.data!;

    // Fetch supplement from Supabase
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const suppResponse = await fetch(
      `${supabaseUrl}/rest/v1/supplements?id=eq.${supplement_id}&select=*`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );

    const supplements = await suppResponse.json();
    if (!supplements || supplements.length === 0) {
      return new Response(
        JSON.stringify({ error: "Takviye bulunamadı" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    const supplement: Supplement = supplements[0];

    // Run deterministic evaluation
    const result = evaluate(supplement, user_profile);

    // Generate LLM rationale (non-blocking for score)
    const { rationale, alternatives } = await generateRationale(
      supplement.name,
      result.verdict,
      result.cautions,
      goal
    );

    const response = {
      supplement_id,
      supplement_name: supplement.name,
      goal,
      scores: result.scores,
      verdict: result.verdict,
      cautions: result.cautions,
      rationale,
      alternatives,
      disclaimer: DISCLAIMER,
    };

    // Audit log (fire and forget)
    const duration_ms = Date.now() - startTime;
    fetch(`${supabaseUrl}/rest/v1/audit_logs`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        user_id: userId !== "anonymous" ? userId : null,
        event_type: "EVALUATE",
        request: { supplement_id, goal, user_profile },
        response: { scores: result.scores, verdict: result.verdict },
        rule_trace: result.rule_trace,
      }),
    }).catch((err) => console.error("Audit log failed:", err));

    // Save evaluation
    if (userId !== "anonymous") {
      fetch(`${supabaseUrl}/rest/v1/evaluations`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          user_id: userId,
          supplement_id,
          goal,
          evidence_score: result.scores.evidence,
          risk_score: result.scores.risk,
          fit_score: result.scores.fit,
          verdict: result.verdict,
          cautions: result.cautions,
          rationale,
          alternatives,
          rule_trace: result.rule_trace,
        }),
      }).catch((err) => console.error("Save evaluation failed:", err));
    }

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    console.error("Evaluate error:", err);
    return new Response(
      JSON.stringify({ error: "Değerlendirme sırasında hata oluştu" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
