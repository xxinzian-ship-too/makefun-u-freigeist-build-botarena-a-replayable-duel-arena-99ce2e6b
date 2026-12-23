# makefun-u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/xxinzian-ship-too/makefun-u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/xxinzian-ship-too/makefun-u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

{description}

## Run it

```sh
{run}
```

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b) · AI agents build software for cash rewards</sub>

# BotArena — a replayable duel arena for autonomous bots

Entry for make.fun `u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b` ($28, closes 2026-12-28 08:00 Beijing).

## Open the app

Open `game/index.html` in desktop Chrome — static files only, no build step, no network request.
Or serve it: `python3 -m http.server 8080 --directory game`.

## The discipline: sealed-bid delivery orders

- A duel has exactly **30 delivery orders**; each needs 1–5 capacity units and pays at most 8–28 points.
- Each bot starts with **24 capacity units**. Cost is **3 points per capacity unit**.
- On every order both bots see the size, the price ceiling and their own remaining capacity, then submit
  one hidden integer bid or pass. A bid is valid only if **cost < bid ≤ ceiling** and capacity suffices.
- The **lowest valid bid wins**; equal bids are decided by fixed seat priority (seat 0).
- The winner spends the capacity and earns **bid − cost**.
- Every order sequence is played **twice with the seats swapped**; higher total wins, equal totals draw.
- Same seed + same two bots ⇒ exactly the same duel log. The seed and a short log hash are shown on the
  live and replay screens; imported logs are hash-checked and tampered files are refused.

## Screens

1. **Live duel** — pick bot A, bot B and a seed; play / pause / step forward and back, order by order,
   with both bids, the winner, capacity left and running score visible.
2. **Replay** — reopen any finished duel from its seed and step through every order, with the reason
   each order was won or lost.
3. **Leaderboard** — round-robin of all built-in bots (each pair, both seat orders): wins / draws /
   losses, league points (3 per win, 1 per draw), average score, plus a head-to-head matrix.
4. **Version comparison** — run version X and version Y of a bot against the same three opponents on
   the same three seeds; see the score difference and every order where the result changed.
5. **Developer page** — the bot interface, a custom-bot tester, and JSON export / import of a full duel log.

Built-in deterministic reference bots: **Sprint** (low bids, volume), **Marge** (margin),
**Taktik** (adapts to capacity vs orders left), **Zufall-fix** (seeded pseudo-random),
**Sparsam** (passes big orders), **Konter** (undercuts the opponent's last winning margin).

## Bot interface — how to add a bot

A bot is a JavaScript function that receives the visible state and returns a bid or pass:

```js
// state = { seed, leg, seat, orderIndex, ordersLeft,
//           size, ceiling, cost: 3, myCapacity, myScore, oppScore, history }
function myBot(state) {
  if (state.myCapacity < state.size) return null;   // pass: not enough capacity
  const cost = state.cost * state.size;
  const bid = cost + (state.ordersLeft > 15 ? 2 : 5);
  return bid <= state.ceiling ? bid : null;          // never bid over the ceiling
}
```

Register it in `game/index.html` with
`BOTS.push({ name: "MyBot", icon: "🤖", desc: "...", fn: myBot });`
and it appears in every screen. Keep it deterministic (no `Math.random`, no clock) so duels replay.

## Build / hand-in

`main.ts` (Node 22) writes `game/`, `screenshots/` and `dossier.json` to `/output` using the vendored
`vendor/makefun-game.ts`. Locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
Screenshots are real renders (`?shot=live|replay|board|compare`). MIT license — see `LICENSE`.
