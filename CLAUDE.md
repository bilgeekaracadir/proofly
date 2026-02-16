# CLAUDE.md — Evida Codebase Guide

## Project Overview

**Evida** is a mobile health supplement evidence & risk evaluation app. Users select a supplement and a health goal, fill in a short profile, and receive a deterministic score-based verdict: **AL** (take), **BEKLE** (wait/consult doctor), or **GEREK_YOK** (not needed).

Key principle: **Scores are deterministic** — computed by a rules engine. An LLM only generates explanatory text (rationale/alternatives) and can NEVER modify scores or verdicts.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native + Expo (SDK 52) + TypeScript |
| Routing | Expo Router (file-based) |
| State | TanStack Query (React Query v5) |
| Validation | Zod (Edge Function input validation) |
| Backend | Supabase Edge Functions (Deno) |
| Database | Supabase Postgres |
| Auth | Supabase Auth (JWT) |
| Rules Engine | Shared TypeScript package |
| Tests | Vitest |
| LLM | OpenAI-compatible API (fallback text if unavailable) |

## Repository Structure

```
proofly/
├── apps/
│   └── mobile/                     # Expo + React Native app
│       ├── app/                    # Expo Router screens (file-based routing)
│       │   ├── _layout.tsx         # Root layout (QueryClientProvider + Stack)
│       │   ├── (tabs)/             # Tab navigator
│       │   │   ├── _layout.tsx     # Tab config
│       │   │   ├── index.tsx       # Home: goal selection + supplement search
│       │   │   └── history.tsx     # History: past evaluations
│       │   ├── supplement/
│       │   │   └── [id].tsx        # Supplement detail + "Değerlendir" button
│       │   ├── profile.tsx         # Profile form (10 questions)
│       │   └── result.tsx          # Result: score cards + verdict + cautions
│       ├── components/             # Shared UI components
│       │   ├── ScoreCard.tsx       # Score visualization (0-5 bar)
│       │   └── VerdictBadge.tsx    # AL/BEKLE/GEREK_YOK badge
│       ├── hooks/                  # Custom React hooks
│       │   ├── useSupplements.ts   # Supplement queries
│       │   └── useEvaluate.ts      # Evaluation mutation + history query
│       ├── lib/                    # Client libraries
│       │   ├── supabase.ts         # Supabase client init
│       │   └── api.ts              # API helper functions
│       ├── types/                  # TypeScript type definitions
│       │   └── index.ts            # App-level types + re-exports
│       ├── app.json                # Expo config
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── rules-engine/               # Shared deterministic scoring engine
│       ├── src/
│       │   ├── index.ts            # Main export: evaluate()
│       │   ├── evidence.ts         # Evidence score calculation (0-5)
│       │   ├── risk.ts             # Risk score calculation (0-5)
│       │   ├── fit.ts              # Fit score calculation (0-5)
│       │   ├── verdict.ts          # Verdict determination (AL/BEKLE/GEREK_YOK)
│       │   ├── types.ts            # All shared TypeScript types
│       │   └── constants.ts        # Weights, thresholds, keyword mappings
│       ├── __tests__/
│       │   ├── evidence.test.ts    # 10 tests
│       │   ├── risk.test.ts        # 14 tests
│       │   ├── fit.test.ts         # 10 tests
│       │   └── verdict.test.ts     # 12 tests
│       ├── package.json
│       ├── tsconfig.json
│       └── vitest.config.ts
├── supabase/
│   ├── migrations/
│   │   └── 001_init.sql            # DB schema (4 tables)
│   ├── seed.sql                    # 31 supplement seed data
│   └── functions/
│       └── evaluate/
│           └── index.ts            # POST /evaluate Edge Function
├── .env.example                    # Environment variable template
├── .gitignore
├── package.json                    # Root workspace config
├── PLAN.md                         # Implementation plan
├── CLAUDE.md                       # This file
└── README.md
```

## Architecture & Data Flow

```
User → Home Screen → Select Goal → Search Supplement → Supplement Detail
  → "Değerlendir" → Profile Form (10 questions) → Submit
  → Edge Function /evaluate
      → Fetch supplement from DB
      → Rules Engine evaluate(supplement, userProfile)
          → calculateEvidenceScore(evidence_tags) → 0-5
          → calculateRiskScore(risk_tags, userProfile) → 0-5 + cautions
          → calculateFitScore(claims, goal) → 0-5
          → determineVerdict(scores) → AL | BEKLE | GEREK_YOK
      → Generate LLM rationale (or fallback)
      → Write audit_log (fire-and-forget)
      → Save evaluation (fire-and-forget)
      → Return response with scores + verdict + disclaimer
  → Result Screen (score cards + verdict + cautions + alternatives)
```

## Database Schema (4 tables)

### `supplements`
- `id` UUID PK, `name` TEXT UNIQUE, `claims` TEXT[], `evidence_tags` TEXT[], `risk_tags` TEXT[], `contraindications` TEXT[], `notes` TEXT
- Seeded with 31 popular Turkish supplements

### `user_profiles`
- `user_id` UUID, `age_band` TEXT, `pregnant_or_breastfeeding` BOOL, `chronic_conditions` TEXT[], `meds` TEXT[], `allergy_history` BOOL, `caffeine_sensitive` BOOL, `hypertension` BOOL, `red_flags` BOOL, `tried_before` BOOL, `adverse_effects` BOOL

### `evaluations`
- `user_id`, `supplement_id` FK, `goal`, `evidence_score` INT, `risk_score` INT, `fit_score` INT, `verdict` TEXT, `cautions` TEXT[], `rationale`, `alternatives` TEXT[], `rule_trace` JSONB

### `audit_logs`
- `user_id`, `event_type` TEXT ('EVALUATE'), `request` JSONB, `response` JSONB, `rule_trace` JSONB

## Rules Engine — Scoring Logic

### Evidence Score (0-5)
- Based on `evidence_tags` array from supplement
- Takes best tag weight as primary score, minor bonuses for supporting evidence
- Penalizes conflicting evidence (-0.5)
- Weights: `meta_analysis`=5, `rct`=4, `cohort_study`=3, `case_control`=2, etc.

### Risk Score (0-5)
- Base severity from `risk_tags`
- **Amplifiers** from user profile:
  - Medication detection (keyword matching against `meds[]`) → +1.5 per interaction
  - `pregnant_or_breastfeeding` + pregnancy_risk tag → +2
  - Chronic condition matching → +1 per match
  - `hypertension` + hypertension_risk → +1
  - `caffeine_sensitive` + stimulant → +0.5
  - `red_flags` = true → minimum risk = 4
  - `age_band` = "60+" → +0.5
  - `adverse_effects` = true → +0.5

### Fit Score (0-5)
- Matches supplement `claims` against `goal` keywords
- Uses `GOAL_CLAIM_KEYWORDS` mapping (Turkish + English)
- Score brackets: 0 matches=0, 1=2, 2=3, 3-4=4, 5+=5
- Bonus for direct goal word in claims

### Verdict Thresholds (evaluated in order)
1. **Risk >= 4** → `BEKLE` (consult doctor)
2. **Risk = 3 AND Evidence <= 2** → `GEREK_YOK`
3. **Evidence >= 4 AND Risk <= 2 AND Fit >= 3** → `AL`
4. **Everything else** → `BEKLE`

## Key Commands

```bash
# Run rules engine tests (46 tests)
cd packages/rules-engine && npx vitest run

# Run tests in watch mode
cd packages/rules-engine && npx vitest

# Start Expo dev server
cd apps/mobile && npx expo start

# Run from root
npm test
```

## Environment Variables

```
SUPABASE_URL              # Supabase project URL
SUPABASE_ANON_KEY         # Supabase anonymous key
SUPABASE_SERVICE_ROLE_KEY # Supabase service role key (Edge Functions only)
LLM_KEY                   # OpenAI API key for rationale generation
LLM_MODEL                 # LLM model name (default: gpt-4o-mini)
EXPO_PUBLIC_SUPABASE_URL  # Exposed to mobile app
EXPO_PUBLIC_SUPABASE_ANON_KEY
```

## Conventions & Rules for AI Assistants

### Critical Rules
1. **Scores are DETERMINISTIC** — the LLM generates ONLY explanatory text (rationale + alternatives). It can NEVER change scores or verdicts.
2. **No medical advice** — Never generate diagnosis or treatment recommendations. Always include disclaimer.
3. **Red flag = BEKLE** — If `red_flags` is true, verdict MUST be BEKLE with doctor referral.
4. **Audit trail required** — Every `/evaluate` call must be logged to `audit_logs`.
5. **Turkish UI** — All user-facing text is in Turkish, concise, no exaggeration.
6. **Verdict values** — Use exact strings: `AL`, `BEKLE`, `GEREK_YOK` (with underscore, not space).

### Code Conventions
- TypeScript strict mode everywhere
- Shared types in `packages/rules-engine/src/types.ts` — single source of truth
- React Query for all async state (no raw useState for server data)
- File-based routing via Expo Router
- Functional components only, hooks for logic
- StyleSheet.create for React Native styles (no inline objects)
- Edge Functions use Deno runtime (`Deno.serve`, `Deno.env`)

### Testing
- Rules engine has comprehensive Vitest tests (46 tests across 4 files)
- All tests MUST pass before merging: `npm test`
- Test file naming: `__tests__/<module>.test.ts`
- Use `makeProfile()` helper in risk tests for partial profile overrides

### Adding New Supplements
1. Add SQL INSERT to `supabase/seed.sql`
2. Use existing tag vocabulary from `constants.ts` where possible
3. Tags are free-form strings in DB but typed in rules engine — if adding new evidence/risk tags, update both `types.ts` and `constants.ts`

### Adding New Rules
1. Update the relevant scoring function in `packages/rules-engine/src/`
2. Add corresponding entries to `constants.ts` if new weights/mappings needed
3. Add rule trace entries for auditability
4. Write tests that cover the new rule
5. Run `npm test` to verify all 46+ tests pass

### Mobile Screen Flow
```
(tabs)/index.tsx → supplement/[id].tsx → profile.tsx → result.tsx
                                                          ↑
(tabs)/history.tsx ─────────────────────────────────────┘
```

### API Contract (POST /evaluate)
```json
// Request
{
  "supplement_id": "uuid",
  "goal": "sleep|stress|energy|gut|skin",
  "user_profile": {
    "age_band": "30-44",
    "pregnant_or_breastfeeding": false,
    "chronic_conditions": ["diyabet"],
    "meds": ["metformin"],
    "allergy_history": false,
    "caffeine_sensitive": false,
    "hypertension": false,
    "red_flags": false,
    "tried_before": false,
    "adverse_effects": false
  }
}

// Response
{
  "supplement_id": "uuid",
  "supplement_name": "Magnezyum",
  "goal": "sleep",
  "scores": { "evidence": 3, "risk": 1, "fit": 4 },
  "verdict": "AL",
  "cautions": [],
  "rationale": "...",
  "alternatives": ["...", "...", "..."],
  "disclaimer": "Bu değerlendirme tıbbi tavsiye niteliğinde değildir..."
}
```
