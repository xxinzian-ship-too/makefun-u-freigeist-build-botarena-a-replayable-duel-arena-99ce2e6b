# Build notes

- Build BotArena (`u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b`), $28, deadline 2026-12-28 08:00 Beijing.
- Complete browser app, single static `game/index.html`, no network, no build step.
  Rules implemented exactly: 30 sealed-bid delivery orders (size 1–5, ceiling 8–28), 24 capacity per bot,
  cost 3/unit, valid bid = cost < bid ≤ ceiling with enough capacity, lowest valid bid wins, equal bids →
  fixed seat-0 priority, winner spends capacity and earns bid − cost, sequence played twice with seats
  swapped, higher total wins / equal totals draw.
- 6 deterministic reference bots (Sprint, Marge, Taktik, Zufall-fix seeded, Sparsam, Konter).
- 5 screens: live duel (bot/seed pickers, play/pause/step back/forward, bids, winner, capacity bars,
  running score), replay from seed with per-order verdict, leaderboard round-robin (both seat orders,
  W/D/L, 3/1 league points, average score, head-to-head matrix), version comparison (X/Y vs same
  3 opponents on same 3 seeds, difference + changed-orders list), developer page (bot interface,
  custom-bot tester, JSON export/download + hash-verified import).
- Determinism: seed + short log hash shown large on live and replay screens (readable in screenshots 1–2).
- 4 real screenshots via `?shot=live|replay|board|compare` in headless Chromium (1280×720 JPEG, each < 256 KiB),
  visually checked.
- Local checks: `MAKEFUN_OUTPUT_DIR=/tmp/out-… node main.ts` OK (game/ + screenshots/ + dossier.json);
  engine self-test in Node: same seed ⇒ identical hash (202f159c8c46, Taktik 124:82 Zufall-fix, 60 log entries),
  30 orders in range, capacity never negative, all 6 bots run.
- Kit `main.ts` + `vendor/makefun-game.ts` unchanged (kit in `~/workspace/makefun/kits23/`); MIT LICENSE.
- Status: NOT submitted; awaiting owner confirmation.
- Submission note (2026-12-23): owner confirmed submission; prepared as-is, no code change in this pass.
