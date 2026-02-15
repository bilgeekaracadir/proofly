# Evida

Supplement evidence & risk evaluation mobile app. Deterministic scoring with LLM-generated explanations.

## Quick Start

```bash
# Install & test rules engine
cd packages/rules-engine && npm install && npm test

# Start mobile app
cd apps/mobile && npm install && npx expo start
```

## Stack

- **Mobile**: React Native + Expo + TypeScript
- **Backend**: Supabase Edge Functions
- **Database**: Supabase Postgres
- **Rules Engine**: Shared TypeScript package (Vitest)

See [CLAUDE.md](./CLAUDE.md) for full architecture documentation.
