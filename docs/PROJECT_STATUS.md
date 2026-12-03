# Ashen Pact — Project Status

_Last verified: 2026-12-03_

## Current state
- Vite + React + TypeScript single-player card duel is implemented in this checkout.
- Turkish portrait UI, editable 20-card deck, 19-card catalog with custom pixel-style SVG art, collection filters, persistent deck/settings, central combat/AP/turn engine, and a basic AI opponent are present.
- Special card mechanics in the current catalog include frost markers, stored cards, fusion, ritual, tribute summon, special summon/revive, attack-triggered traps, and continuous relic bonuses.
- Localization discovers `src/i18n/locales/*.json`; missing keys fall back to Turkish. Turkish is currently the only locale file.
- Sound/music toggles persist, but audio assets/playback are not implemented yet.

## Last verified
- `npm run build` — passed.
- `npm test` — 12 tests passed.
- Tests cover starting HP/hands/decks, draw limits, dice/AP cap and carry, reroll, first-turn restrictions, summoning costs, combat/lethal, fusion, trap triggering, and a valid AI turn.
- A browser/device visual smoke test was not recorded.

## Important rule implementation
- AP reroll is once per duel and remains consumed across later turns.
- Reroll is disabled after AP has been spent in the current turn, so actions already taken with the first roll cannot be retroactively invalidated.
- The starter deck is exactly 20 cards; the AI receives its own separately shuffled copy.

## Git handoff / next action
- Local branch: `main`.
- Game implementation commit: `4f64177` (`Build playable Ashen Pact card duel`). The Codex handoff files were added in a later local commit; use `git log -2 --oneline` to see the current HEAD.
- `origin` points to `https://github.com/Valse0/Ashen-pactv2.git`.
- The last `git push origin main` was rejected with HTTP 403 (`Permission to Valse0/Ashen-pactv2.git denied to Valse0`). The local implementation and handoff commits have not been confirmed on GitHub.
- After authenticating, check `gh auth status` and confirm the selected account has write access; then run `git push origin main`. If Git still returns 403, the account needs repository write permission or a writable fork/remote.

## Next useful work
1. Push the local game commit after resolving GitHub write access.
2. Run the app and do a real mobile-sized browser smoke test of menu → deck → match → AI turn → result.
3. Add/verify any remaining card interactions found during that smoke test; keep engine tests alongside rule changes.
4. Add audio playback only when suitable sound/music assets are available; current settings only store preferences.
