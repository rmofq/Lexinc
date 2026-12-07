# DEPENDENCIES.md

## Runtime
- vue, pinia, break_infinity.js

## Integration contracts
- Store public API: `useGame()` returns refs + methods; components and tests rely on these names. Do not rename without updating callers.
- Dictionary: `isWord`, `isWordWithWildcards`, `isRawOnly`, `unlockRaw`, `loadClean`, `loadExtra`, `cleanSize`, `sampleWord`.
- Balance: `BALANCE` constant; base/growth/caps consumed by upgrades.
- RNG: `mulberry32`, `dailySeedFor` (re-exported from state).
- Sound: `playSound`, `isMuted`, `toggleMute`, `setMuted`.
- Action modules receive mutable state refs and callbacks through context interfaces; their imports must remain acyclic and must not reference the Pinia store.
- `boardActions.ts` owns submit/regenerate/shuffle/selection/grid growth. `upgradeActions.ts` owns upgrade purchases. `pagesUpgrades.ts`, `persistence.ts`, `challenges.ts`, `achievements.ts`, `idle.ts`, and `prestige.ts` own their named domains.

## Module import rules
- Engine modules must not import `state.ts`.
- Components import store via `../engine/state`.
