# Ashen Pact — Project Status

_Last verified: 2026-12-03_

## Current state
- Vite + React + TypeScript single-player card duel is implemented in this checkout.
- Turkish portrait UI, editable 20-card deck, 19-card catalog with custom pixel-style SVG art, collection filters, persistent deck/settings, central combat/AP/turn engine, and a basic AI opponent are present.
- During a duel, tapping a hand card twice opens its detail modal; a face-up monster on either field can also be inspected with a second tap.
- The title screen uses a generated pixel-art cathedral backdrop and a more game-like menu layout.
- The linked Core Set source contains 98 active candidate cards, but its own status keeps card-by-card review and owner approval pending; those cards have not been added to the playable catalog.
- Special card mechanics in the current catalog include frost markers, stored cards, fusion, ritual, tribute summon, special summon/revive, attack-triggered traps, and continuous relic bonuses.
- Localization discovers `src/i18n/locales/*.json`; missing keys fall back to Turkish. Turkish is currently the only locale file.
- Sound/music toggles persist, but audio assets/playback are not implemented yet.

## Last verified
- `npm run build` — passed after the title screen and card inspection changes.
- `npm test` — 12 tests passed.
- Tests cover starting HP/hands/decks, draw limits, dice/AP cap and carry, reroll, first-turn restrictions, summoning costs, combat/lethal, fusion, trap triggering, and a valid AI turn.
- A browser/device visual smoke test was not recorded.

## Important rule implementation
- AP reroll is once per duel and remains consumed across later turns.
- Reroll is disabled after AP has been spent in the current turn, so actions already taken with the first roll cannot be retroactively invalidated.
- The starter deck is exactly 20 cards; the AI receives its own separately shuffled copy.

## Git handoff / next action
- Local branch: `main`; local UI/art changes are uncommitted.
- `origin/main` is at `a34ed7e` (`Update GitHub deployment handoff status`).
- Game implementation commit: `4f64177` (`Build playable Ashen Pact card duel`). The Codex handoff files were added in later commits.
- `origin` points to `https://github.com/Valse0/Ashen-pactv2.git`.
- The previous GitHub 403 is resolved; the local branch and `origin/main` point to the same commit.

## Next useful work
1. Run the app and do a real mobile-sized browser smoke test of menu → deck → match → AI turn → result.
2. Add/verify any remaining card interactions found during that smoke test; keep engine tests alongside rule changes.
3. Add audio playback only when suitable sound/music assets are available; current settings only store preferences.
