# (appended)

## 14. Implementation status (as-built, 2026-12-01)

### Status table
| Milestone | Status | Notes |
|---|---|---|
| M0 Project setup | done | Node 18.20.8, Vite 5.4, Vue 3.4, TS 5.4, Tailwind 3.4, Vitest 1.6 |
| M1 Engine skeleton | done | break_infinity.js, delta ticker, Pinia store, versioned save, export/import, offline 8h cap |
| M2 Dictionary pipeline | done | normalize.mjs, clean 425,950 / extra 61,378, verify:dict PASS, 21-vector tests |
| M3 Active Board | done | weighted letters, exact solvability with planting fallback, select/submit/scoring, Copy letters, Clean board toggle (UI only), fixed 480x480 rect, gapless grid |
| M4 Upgrades | partial | 5 visible (grid, tileValue, lengthMult, idleGrids, idleSpeed); reroll/wildcard hidden (unwired) |
| M5 Idle side | partial | simulated mini-grids, upgrades, boost stub |
| M6 First prestige (Publish) | partial | Pages = floor(log10(points+1)), reset/keep, no upgrade tree yet |
| M7 Polish | partial | offline progress, stats (codex, totalWords, longestWord), autosave, base64 export/import. Achievements UI not implemented |

### Stubs / unwired (not implemented)
- reroll, wildcard upgrades (hidden from shop)
- idle boost interaction with active board
- Clean board toggle (UI only, effects not wired)
- Achievements UI
- Auto-solver, auto-submit
- Challenge runs, daily seeded board
- Web Worker for dictionary loading
- Export/import base64 UI (implemented)

### Numeric values (guess)
Tile values, lengthMult exponent 1.3, idle income 0.5, prestige Pages formula, cost bases/growths, offline cap 8h, wildcard chance.

### Decision log (additional rows)
| Date | Decision |
|---|---|
| 2026-12-01 | break_infinity.js for big numbers |
| 2026-12-01 | Idle income formula n * 0.5 * speed * dt |
| 2026-12-01 | Prestige Pages = floor(log10(points+1)) |
| 2026-12-01 | Grid growth: lowest tile count next step, cap 12x12 |
| 2026-12-01 | Solvability: known deviation, replaced by D2 (rejection sampling) |
| 2026-12-01 | Clean board toggle: checkbox (not yet wired to effects) |

### D1 — Board geometry: Option B (stretch to fill)
- Outer rectangle fixed 480x480, never moves/resizes.
- Cell size = 480/cols x 480/rows. Tile centered with small padding. Font size = min(cellW, cellH) * 0.5, floor 10px.
- Thin board frame (border-2 border-indigo-500) drawn.
- Matches helper's board-corners calibration: TL + ((col+0.5)*w/cols, (row+0.5)*h/rows).

### D2 — Solvability: rejection sampling + shuffle button
- Generation invariant: every board has at least one valid word >= 2 letters.
- Method: generate randomly, exact check (all tile pairs, both orders, against active dict Set). Regenerate if none. Cap 50 attempts.
- Fallback: plant a short word's letters into two tiles.
- Exact check cost: ~cols*rows*(cols*rows-1) lookups (~20k at 12x12). Measured: 2x2 10,000 boards in 24.7ms; 12x12 1,000 boards in 12.9ms.
- Shuffle button: player-initiated, available from start with cooldown (5s), or free while no valid word. (Not yet implemented in UI.)
