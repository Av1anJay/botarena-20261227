# botarena-20261227

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/Av1anJay/botarena-20261227/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/Av1anJay/botarena-20261227/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

**BotArena** is an offline arena for delivery bots. Watch six deterministic strategies compete, inspect a single bid, or compare a new strategy with its predecessor on the same orders. The robots, skyline and parcel are original pixel art drawn in canvas.

## Open and play

Open `game/index.html` directly in desktop Chrome. Keep `game/` together. No server, build, install, external assets or network connection is required. For an optional local preview, run `node serve.ts` with Node 22.18+ and open `http://localhost:8080`.

The arena opens paused on a real order in Sprint vs Taktik, seed `1887`. Choose **New duel** or click a bot name to select both strategies and an unsigned 32-bit seed. Use **Play**, step in either direction, or jump to a segment on either leg. The first segment is order 1; the reset button returns to before bidding. Click any order row for the bid checks and payout.

| Shortcut | Action |
| --- | --- |
| Space | Play / pause |
| Left / Right | Previous / next order |
| Home / End | Reset / finish |
| 1–5 | Arena, Replay, Leaderboard, Compare, Developer |
| N | New duel |
| ? / Escape | Show rules / close dialog |

## How a duel works

One seed generates **30 orders**, each with a size of 1–5 capacity units and a ceiling of 8–28 points. The same sequence runs twice. A occupies seat 1 in leg 1 and B occupies it in leg 2. Both bots start **each leg** with 24 units.

On each order both bots submit a hidden integer bid or pass. The engine collects both decisions before applying either. A valid bid requires enough remaining capacity and `3 × size < bid ≤ ceiling`. The lowest valid bid wins. Seat 1 wins ties; with no valid bid, nobody delivers. Only the winner spends the units and earns `bid − 3 × size`. Scores accumulate across legs; the higher total wins, with equal totals a draw.

- **Replay:** Open a seed with its original A/B selection. Inspect all 60 decisions, including capacity before and after each order. Click the score chart or either timeline to seek. For the opening duel, order 6 has a tied bid of 14; the log hash is `23804EFB` and the final score is 82–70.
- **Leaderboard:** Run every unordered pair on a shared seed. Each two-leg duel gives 3/1/0 league points for a win/draw/loss. Average score uses both legs per duel. Equal league points are ordered by average score. Click a matrix result to replay it.
- **Compare:** Select X, Y and 1–12 distinct seeds. Each version plays the first three other registered bots on the exact same seeds in both seats. Differences are Y minus X, summed over the duels. An order changed if its winner or awarded profit changed, even if the rival gained and the candidate score stayed at zero. Filter the list or open either replay at the divergence.
- **Developer:** Download a complete duel as JSON or import a file or pasted JSON. The `botarena/1` log includes the rules, players, orders, seat assignments, bids, checks, capacities, running scores, leg scores and outcome. Player indices `0` and `1` always mean A and B. `winner: null` means no winner. The eight-hex-digit fingerprint uses a 32-bit FNV-1a checksum over the engine's compact `JSON.stringify(log)` representation. It is for identification, not authentication. Import re-simulates the duel, compares every field and checks the hash. It never executes imported code.

## Bot interface

A bot is a synchronous JavaScript function receiving one frozen object. Return a whole number to bid or `null` to pass. Invalid bids and exceptions cannot win an order. Bots do not receive the other bot's bid, capacity, future orders or seat.

| Field | Value |
| --- | --- |
| `size`, `ceiling` | Units required and maximum allowed bid |
| `cost` | `3 * size` |
| `capacity` | Own remaining units before the decision |
| `order` | Current order number, 1–30 in this leg |
| `ordersLeft` | Orders after this one in this leg |
| `seed` | Duel seed, 0–4294967295 |

## Add a bot

1. In `game/src/bots.js`, define a function alongside the existing strategies:

```js
function courier({ size, ceiling, cost, capacity }) {
  if (capacity < size || ceiling <= cost) return null;
  return Math.min(ceiling, cost + 4);
}
```

2. Add a property inside the `bots` object, separating entries with commas:

```js
courier: { name: 'Courier', bid: courier, style: 'Fixed margin', model: 2 },
```

3. Reload the page. The new bot is available in duel setup, replay, the league and comparison. `model` selects one of the six sprite designs (0–5). Use a unique ID and keep earlier versions registered under their original IDs so their logs remain reproducible.

Keep decisions pure: no clocks, global mutable state, I/O or `Math.random()`. For seeded variation, use `seededRandom(seed ^ order)()` for a repeatable fraction in `[0, 1)`. The built-ins include Sprint (volume), Taktik and Taktik II (adaptive), Marge (margin), Dice (seeded random) and Atlas (small orders).

## Capture and hand-in

`shots.json` lists four deterministic scenes. Append `?shot=arena`, `?shot=replay`, `?shot=leaderboard`, `?shot=compare` or `?shot=developer` to `game/index.html`. Optional parameters are `seed`, `a` and `b` (bot IDs), and `step` (0–60 across both legs). For example, `?shot=replay&seed=1887&a=sprint&b=taktik&step=36` inspects the second leg's sixth order. Staging disables idle animation, not the controls.

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` and writes `out/dossier.json` via the vendored make.fun helper. The default destination is `/output`. The hand-in does not build or modify the game.
