# Evida MVP - Uygulama Planı

## Proje Özeti
Evida, takviye/sağlık iddiaları için **kanıt ve risk değerlendirme** yapan bir mobil uygulamadır.
Skorlar deterministik rules engine ile hesaplanır; LLM yalnızca açıklama metni üretir.

## Teknoloji Stack
- **Mobil**: React Native + Expo + TypeScript
- **State**: TanStack Query (React Query) + Zod validation
- **Auth/DB**: Supabase (Postgres + Auth)
- **Backend**: Supabase Edge Functions (TypeScript)
- **Test**: Vitest (rules engine unit testleri)
- **Shared**: Rules engine hem Edge Function hem mobil tarafında kullanılabilir

## Klasör Yapısı
```
proofly/
├── apps/
│   └── mobile/                    # Expo + React Native
│       ├── app/                   # Expo Router (file-based routing)
│       │   ├── (tabs)/            # Tab navigator
│       │   │   ├── index.tsx      # Home: hedef seçimi + arama
│       │   │   └── history.tsx    # History: önceki değerlendirmeler
│       │   ├── supplement/
│       │   │   └── [id].tsx       # Supplement detail
│       │   ├── profile.tsx        # Profile form (10 soru)
│       │   └── result.tsx         # Result: skor kartları + karar
│       ├── components/            # Paylaşılan UI bileşenleri
│       ├── hooks/                 # Custom hooks (useEvaluate, useSupplements)
│       ├── lib/                   # Supabase client, API helpers
│       ├── types/                 # TypeScript tipleri
│       ├── app.json
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── rules-engine/              # Shared rules engine
│       ├── src/
│       │   ├── index.ts           # Ana export
│       │   ├── evidence.ts        # evidence_score hesaplama
│       │   ├── risk.ts            # risk_score hesaplama
│       │   ├── fit.ts             # fit_score hesaplama
│       │   ├── verdict.ts         # Karar (AL/BEKLE/GEREK YOK)
│       │   ├── types.ts           # Shared tipler
│       │   └── constants.ts       # Eşik değerler, tag ağırlıkları
│       ├── __tests__/
│       │   ├── evidence.test.ts
│       │   ├── risk.test.ts
│       │   ├── fit.test.ts
│       │   └── verdict.test.ts
│       ├── package.json
│       ├── tsconfig.json
│       └── vitest.config.ts
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql # Postgres schema
│   ├── seed.sql                   # 30+ takviye seed data
│   └── functions/
│       └── evaluate/
│           └── index.ts           # POST /evaluate Edge Function
├── .env.example
├── PLAN.md
├── CLAUDE.md
└── README.md
```

## Adım Adım Uygulama

### Adım 1: Repo İskeleti + Yapılandırma
- [x] Klasör yapısını oluştur
- [x] Root package.json (workspaces)
- [x] .env.example (SUPABASE_URL, SUPABASE_ANON_KEY, LLM_KEY)
- [x] Rules engine package.json + tsconfig + vitest config

### Adım 2: Postgres Schema + Seed Data
- [x] `supplements` tablosu: id, name, claims[], evidence_tags[], risk_tags[], contraindications[], notes
- [x] `user_profiles` tablosu: id, user_id, age_range, pregnancy, chronic_conditions[], medications[], allergies[], goal, caffeine_sensitive, hypertension, red_flags[], previous_supplements[]
- [x] `evaluations` tablosu: id, user_id, supplement_id, scores, verdict, created_at
- [x] `audit_logs` tablosu: id, function_name, request_body, response_body, rule_trace, created_at
- [x] 30+ popüler takviye seed data

### Adım 3: Rules Engine + Unit Tests
- [x] evidence_score: evidence_tags üzerinden (0–5)
- [x] risk_score: risk_tags + user_profile (warfarin, SSRI, MAOI, gebelik vb.) (0–5)
- [x] fit_score: goal + claims uyumu (0–5)
- [x] verdict eşikleri:
  - Risk ≥ 4 → BEKLE
  - Risk = 3 ve Evidence ≤ 2 → GEREK YOK
  - Evidence ≥ 4 ve Risk ≤ 2 ve Fit ≥ 3 → AL
  - Diğer → BEKLE
- [x] rule_trace: hangi kural hangi puanı verdi (JSON)
- [x] Unit testler TÜMÜ geçmeli

### Adım 4: Supabase Edge Function
- [x] POST /evaluate endpoint
- [x] Input validation (Zod)
- [x] Rules engine çağrısı
- [x] Audit log yazma
- [x] Rate limiting (basit)
- [x] Disclaimer her yanıtta

### Adım 5: Mobil Ekranlar
- [x] Home: hedef seçimi + takviye arama
- [x] Supplement detail: özet + "Değerlendir" butonu
- [x] Profile form: 10 soru
- [x] Result: skor kartları + karar + uyarılar + alternatifler
- [x] History: önceki değerlendirmeler

### Adım 6: LLM Entegrasyonu + Fallback
- [x] Rationale üretimi (max 80 kelime)
- [x] Alternatives üretimi (max 3 madde)
- [x] User-friendly microcopy
- [x] Fallback metin (LLM yoksa)
- [x] "Bu tıbbi tavsiye değildir" disclaimer

## Temel Kurallar
1. **Skorlar deterministik**: LLM skorları DEĞİŞTİREMEZ
2. **Tıbbi tavsiye YOK**: Tanı/tedavi önerisi yapılmaz
3. **Kırmızı bayrak = BEKLE**: Otomatik doktora yönlendirme
4. **Audit trail**: Her evaluate çağrısı loglanır
5. **Türkçe UI**: Kısa, net, abartısız metinler
