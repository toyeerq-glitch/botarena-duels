[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/toyeerq-glitch/botarena-duels/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/toyeerq-glitch/botarena-duels/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

# BotArena Duels

Open **game/index.html** in desktop Chrome. The app works directly from disk with no build, dependencies or network. Optionally run `python -m http.server 8080 --bind 127.0.0.1 --directory game` and open http://127.0.0.1:8080/.

## Watch and diagnose

Choose two bots and an unsigned 32-bit seed in Arena. Click **New duel** and **Play**. Jump with the numbered tiles or step across the swap. Teal means A, coral means B and gray means unclaimed. Dashed capacity cells were spent on the current order.

Each leg offers the same 30 orders of 1–5 units with ceilings of 8–28. Each bot starts each leg with 24 units. A valid sealed integer bid exceeds three times size, fits the ceiling and requires enough remaining capacity. The lowest valid bid wins, with seat 1 winning ties. Only the winner spends units and scores its bid less cost. No valid bid leaves the order unclaimed. Seats reverse for leg two. Higher combined points win and equal totals draw.

Replay regenerates any match from its ordered pair and seed. Use Left and Right to step, Space to play or pause, and Home and End to jump between endpoints with focus outside the controls. The step audit shows both totals before and after scoring. The eight hex digits identify the full log using FNV-1a over compact UTF-8 JSON. Developer exports every step and checks imported fields against a fresh simulation. Object key order and whitespace may differ. Keep a copy of your bot source when changing versions.

Leaderboard runs every unordered pair once with both legs. A win earns three league points and a draw earns one. Average score breaks points ties. Compare tests X and Y on the last three other registered bots and three consecutive seeds, wrapping to zero after 4294967295. A changed order has a different winning side or award. Open X or Y to inspect it.

## Add a bot

Add a comma after the last property of `bots` in **game/bots.js**, insert a uniquely named property like this and reload.

```js
Nova: ({size, ceiling, cost, capacity, left, roll}) => {
  if (capacity < size) return null
  const price = cost + (left > 6 ? 4 : 1)
  return price <= ceiling ? price : null
}
```

Return an integer or pass with null. The frozen input gives the current order, its cost, your remaining units, the count of orders left including this one and a seeded fraction in [0, 1). Use only these inputs. Keep functions synchronous, pure and bounded. Use trusted local code only. Relay V1 takes a fixed share of margin, V2 reserves capacity, Blitz targets volume, Vault stays near ceiling, Dice uses the seeded roll and Finch favors small orders.

## Package

Run `node main.ts` under Node 22.18+ with a fresh output directory. The destination is chosen from `MAKEFUN_OUTPUT_DIR`, the first command argument, then `/output` in descending priority. For example, use `node main.ts ./out` when the variable is unset. The entry copies game and screenshots and builds dossier.json with the unmodified official make.fun module in vendor. Four genuine Chrome captures belong in screenshots before packaging. The browser uses only native APIs.
