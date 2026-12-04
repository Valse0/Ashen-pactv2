# Ashen Pact — Project Status

_Last verified: 2026-12-03_

## Current state
- Vite + React + TypeScript single-player card duel is implemented in this checkout.
- Turkish portrait UI, editable deck containing the full playable collection by default, 105-card catalog, collection filters, persistent deck/settings, central combat/AP/turn engine, and a basic AI opponent are present.
- During a duel, tapping a hand card twice opens its detail modal; a face-up monster on either field can also be inspected with a second tap.
- The title screen uses a generated pixel-art cathedral backdrop and a more game-like menu layout.
- 65 of the 98 active Core Set candidates are in the card catalog and Deck Builder with Turkish names and effect descriptions. Their source AP costs and monster ATK/DEF values are retained; non-monsters do not receive accidental ATK/DEF stats. The remaining 33 candidates stay outside the playable catalog.
- The collection has Playable, Core Set and Future Pool tabs. The 202 remaining source records stay in the read-only Future Pool archive; records with missing source values remain blank.
- Added 20 original Turkish cards to the playable catalog: 12 standard Monsters, 4 Spells using supported effects, 2 attack-triggered freeze Traps, and 2 continuous Relics using supported buff/heal effects. The starter deck and game rules remain unchanged; players can add the new cards in Deck Builder.
- Each turn now draws one card, including the first player's first turn; the turn log explains when the hand cap or an empty deck prevents a draw. The default player and AI decks each contain every playable catalog card once and are shuffled independently at duel start.
- Normal Summons can be placed face-up in Attack or face-down in Defense. Face-down monsters conceal their identity and stats until attacked; they cannot be changed to Attack position while hidden.
- Fusion now requires choosing two face-up Monsters on your field. Both go to the Graveyard and the Fusion result replaces the first material; materials are not taken from the hand.
- Seven Future Pool records have no AP value in the selected source text; GEM-006 and GEM-037 are explicitly title-only in the source handoff. Missing values remain blank rather than being inferred.
- Special card mechanics in the current catalog include frost markers, stored cards, fusion, ritual, tribute summon, special summon/revive, attack-triggered traps, and continuous relic bonuses.
- Added a declarative card-ability model for activated and event-triggered effects. 63 Core Set cards have at least one mapped ability and two use existing passive rules. Abilities can pay AP/HP and resolve ordered operations for damage, healing, AP changes, draw/discard, destroy/bounce, ATK/DEF changes, frost, position changes, graveyard recovery, deck search, tokens, special summons, and attack negation. Effects that need response chains, equipment attachment, or card-specific multi-choice procedures still need engine work.
- Localization discovers `src/i18n/locales/*.json`; missing keys fall back to Turkish. Turkish is currently the only locale file.
- Sound/music toggles persist, but audio assets/playback are not implemented yet.

## Last verified
- `npm run build` — passed after switching the default deck to the full playable catalog.
- `git diff --check` — clean.
- `npm test` — existing draw and Fusion expectations were updated for the new behavior; tests were not rerun in this pass.
- Existing tests cover starting HP/hands/decks, draw limits, dice/AP cap and carry, reroll, first-turn draws and attack restriction, summoning costs, combat/lethal, field-based Fusion, trap triggering, and a valid AI turn. Tests were updated but not rerun for this fix.
- A browser/device visual smoke test was not recorded.

## Important rule implementation
- AP reroll is once per duel and remains consumed across later turns.
- Reroll is disabled after AP has been spent in the current turn, so actions already taken with the first roll cannot be retroactively invalidated.
- The default deck has no fixed card-count limit; it includes every playable collection card once. The AI receives its own separately shuffled copy.

## Git handoff / next action
- Local branch: `main`; changes are uncommitted. Do not commit or push unless requested.
- `origin/main` is at `8627a3a`; this checkout includes the title, collection and duel UI.
- Linked source used: `Valse0/ashen-pact` commit `9c39ccf762c99e77f90c6eb3d0ce6bce18a855c1`.
- Next useful work: finish the ability mappings for the selected 65 cards, especially response windows, equipment attachment, and ritual/fusion procedures.

## Next useful work
1. Run the app and do a real mobile-sized browser smoke test of menu → deck → match → AI turn → result.
2. Add/verify any remaining card interactions found during that smoke test; keep engine tests alongside rule changes.
3. Add audio playback only when suitable sound/music assets are available; current settings only store preferences.
