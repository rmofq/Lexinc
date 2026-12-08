<!-- GENERATED FILE — DO NOT EDIT MANUALLY. Regenerate with: npx tsx scripts/generate-agent-context.ts -->
# Entry Points

Generated: 2026-12-08T11:39:38.954Z
Source: scripts/generate-agent-context.ts

Application startup files and major engine entry points.

## Application entry points

- src/App.vue — Root layout, toast, mute, keyboard, init
- src/main.ts — Vue application bootstrap

## Engine entry points

- src/engine/boardActions.ts — Board selection, shuffle, grid growth, submission
- src/engine/challenges.ts — Challenge restrictions, challenge/daily lifecycle
- src/engine/dictionary.ts — Word sets, loading, validation, raw unlock
- src/engine/idle.ts — Idle income calculation, ticking loop
- src/engine/persistence.ts — Save migration, serialization, import/export
- src/engine/prestige.ts — Publish threshold, page calculations, prestige reset
- src/engine/scoring.ts — Tile values, word scoring, breakdown
- src/engine/sound.ts — WebAudio, mute persistence
- src/engine/state.ts — Pinia composition root, reactive state, wiring

## Shared services (imported broadly)

- src/engine/balance.ts — Source file
- src/engine/dictionary.ts — Word sets, loading, validation, raw unlock
- src/engine/normalize.ts — Dictionary entry normalization
- src/engine/rng.ts — Seeded RNG, daily seed
- src/engine/sound.ts — WebAudio, mute persistence
- src/engine/themes.ts — Layer themes
- src/engine/upgrades.ts — Source file
