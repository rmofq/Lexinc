# State Architecture

## Role

`src/engine/state.ts` is the Pinia composition root. It owns reactive state, initialization, public store API compatibility, and wiring of domain action factories. Engine domain modules do not import `state.ts`.

## Composition responsibilities

- Reactive refs and computed values.
- Store initialization (`init`).
- Domain action factory wiring.
- Persistence context construction.
- Public API compatibility aliases.

## Domain ownership

- Board: `boardActions.ts`, `boardGeneration.ts`, `scoring.ts`
- Upgrades/economy: `upgradeActions.ts`, `pagesUpgrades.ts`, `upgrades.ts`, `balance.ts`
- Persistence: `persistence.ts`
- Achievements: `achievements.ts`
- Challenges/daily: `challenges.ts`
- Idle: `idle.ts`
- Prestige: `prestige.ts`
- Shared services: `dictionary.ts`, `sound.ts`, `rng.ts`, `themes.ts`, `normalize.ts`

## Dependency relationships

Domain modules receive mutable state refs and callbacks through context interfaces. They may import shared services directly (`dictionary`, `balance`, `sound`, `upgrades`) but must not import `state.ts`.

## Remaining shared-file risks

- `state.ts` remains the integration point for new domain actions.
- Alias clusters preserve backward-compatible public APIs.
- Shared definitions (`balance.ts`, `upgrades.ts`, `dictionary.ts`) require single-owner coordination.
