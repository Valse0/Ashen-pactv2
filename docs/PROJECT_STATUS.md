# Ashen Pact — Project Status

_Last verified: 2026-12-03_

## Current state
- Vite + React + TypeScript single-player card duel is implemented in this checkout.
- Turkish portrait UI, editable 20-card deck, 40-card playable catalog with custom pixel-style SVG art, collection filters, persistent deck/settings, central combat/AP/turn engine, and a basic AI opponent are present.
- During a duel, tapping a hand card twice opens its detail modal; a face-up monster on either field can also be inspected with a second tap.
- The title screen uses a generated pixel-art cathedral backdrop and a more game-like menu layout.
- The linked source's 98 active Core Set candidates and 202 remaining candidates are imported into a separate, read-only archive in the collection screen. Core card titles are localized in Turkish; source AP values and monster ATK/DEF values are retained. Source records are not added to decks because their effects do not map safely to the current engine.
- The archive has separate Playable, Core Set and Future Pool tabs. It shows imported card IDs, types, contributors and available AP/ATK/DEF values. It states clearly that archived cards cannot be played yet.
- Added 20 original Turkish cards to the playable catalog: 12 standard Monsters, 4 Spells using supported effects, 2 attack-triggered freeze Traps, and 2 continuous Relics using supported buff/heal effects. The starter deck and game rules remain unchanged; players can add the new cards in Deck Builder.
- Seven Future Pool records have no AP value in the selected source text; GEM-006 and GEM-037 are explicitly title-only in the source handoff. Missing values remain blank rather than being inferred.
- Special card mechanics in the current catalog include frost markers, stored cards, fusion, ritual, tribute summon, special summon/revive, attack-triggered traps, and continuous relic bonuses.
- Localization discovers `src/i18n/locales/*.json`; missing keys fall back to Turkish. Turkish is currently the only locale file.
- Sound/music toggles persist, but audio assets/playback are not implemented yet.

## Last verified
- `npm run build` — passed after adding the 20 playable cards.
- `npm test` — last recorded run passed 12 tests before the 20-card addition; not rerun in this pass.
- Tests cover starting HP/hands/decks, draw limits, dice/AP cap and carry, reroll, first-turn restrictions, summoning costs, combat/lethal, fusion, trap triggering, and a valid AI turn.
- A browser/device visual smoke test was not recorded.

## Important rule implementation
- AP reroll is once per duel and remains consumed across later turns.
- Reroll is disabled after AP has been spent in the current turn, so actions already taken with the first roll cannot be retroactively invalidated.
- The starter deck is exactly 20 cards; the AI receives its own separately shuffled copy.

## Git handoff / next action
- Local branch: `main`; changes are uncommitted. Do not commit or push unless requested.
- `origin/main` is at `8627a3a`; this checkout includes the title, collection and duel UI.
- Linked source used: `Valse0/ashen-pact` commit `9c39ccf762c99e77f90c6eb3d0ce6bce18a855c1`.
- Next useful work: translate and implement individual card effects only after matching them to existing engine behavior or making a separately reviewed engine change. Do not treat archive records as playable.

## Next useful work
1. Run the app and do a real mobile-sized browser smoke test of menu → deck → match → AI turn → result.
2. Add/verify any remaining card interactions found during that smoke test; keep engine tests alongside rule changes.
3. Add audio playback only when suitable sound/music assets are available; current settings only store preferences.
