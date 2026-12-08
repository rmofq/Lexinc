# sound.md — Sound Domain

## Responsibility

WebAudio sound effects and mute persistence. Plays tone-based cues for game events.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/sound.ts` | WebAudio tone generation, mute state, ambient drone |
| `src/App.vue` | UI consumer — mute/ambient toggle buttons, ambient start on init |
| `src/engine/boardActions.ts` | Consumer — plays sounds on shuffle, board events |
| `src/engine/pagesUpgrades.ts` | Consumer — page chime sound |
| `src/engine/prestige.ts` | Consumer — Page Press unlock chord |
| `src/engine/upgradeActions.ts` | Consumer — upgrade purchase sound |

## Dependencies and Imports

- Imports: browser WebAudio API only.
- Does NOT import `state.ts`.
- Multiple engine modules import sound for event cues.

## Public Interfaces and Contracts

| Export | Description |
|---|---|
| `playSound(type, streak?)` | Play a sound effect by type |
| `isMuted()` | boolean — mute state |
| `toggleMute()` | boolean — toggle mute, return new state |
| `setMuted(muted)` | Set mute state |
| `isAmbientOn()` | boolean — ambient sound state |
| `toggleAmbient()` | boolean — toggle ambient, return new state |

Sound types:
- `valid` — valid word submitted
- `invalid` — invalid word
- `shuffle` — board shuffle
- `publish` — prestige/publish
- `purchase` — upgrade purchase
- `ping` — notification
- `page` — page upgrade chime
- `unlock` — Page Press unlock chord
- `combo` — combo milestone (pitch scales with streak)

## Consumers

- `App.vue`: mute/ambient toggle buttons, ambient start on init.
- `boardActions.ts`: shuffle sound.
- `pagesUpgrades.ts`: page chime.
- `prestige.ts`: Page Press chord.
- `upgradeActions.ts`: purchase sound.
- `ActiveBoard.vue`: combo sound (via `playSound("combo", streak)`).
- Tests: sound is not directly unit-tested.

## Shared Files and Contention

Medium shared risk. Sound is a shared service — coordinate sound type additions.

## Important Implementation Details

- Ambient sound: 110 Hz sine wave drone (A2), 0.015 gain, fades out over 0.5s on toggle off.
- Mute state is persisted.
- Combo sound: two tones (base frequency 440 + streak*60, and 1.5x harmonic).
- Sound starts only after user interaction (browser autoplay policy) — ambient starts on mount if not muted.

## Common Pitfalls

- WebAudio context requires user gesture — ambient sound starts on mount but may be suspended until first interaction.
- Do not add sound types without updating all call sites and the `SoundType` union.

## Relevant Tests

- Sound is not directly unit-tested.
