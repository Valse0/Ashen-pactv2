# Ashen Pact — Codex Project Guidance

## Project
- Türkçe varsayılanlı, dikey mobil ekranı hedefleyen, tek oyunculu kart düellosu.
- Oyun kuralları ve kart verileri UI bileşenlerinden bağımsız `src/game/` içinde kalır.
- Kart kimlikleri dil bağımsızdır; ekranda görünen metinler `src/i18n/locales/` üzerinden gelir.

## Before changing code
- Read `docs/PROJECT_STATUS.md` for the latest verified handoff, current blockers, and next steps.
- Treat the current code and tests as the source of truth; do not assume old conversation context is available.
- Preserve the established rules: 3000 starting HP, four 0–250 dice per turn, AP carry and 1500 cap, one full reroll per duel, 20-card decks, five-card opening hands, seven-card hand cap, 5 monster slots, and 3 shared support slots.
- Do not silently change game rules or card definitions. Update tests and `docs/PROJECT_STATUS.md` when material behavior or project state changes.

## Structure
- `src/game/types.ts`, `engine.ts`, `cards.ts`, `ai.ts`: game data, rules, catalog, and opponent.
- `src/ui/`: React interface and mobile styling.
- `src/i18n/`: locale discovery, fallback, and translations.
- `docs/PROJECT_STATUS.md`: concise, current handoff. Keep it factual and replace stale status rather than appending chat transcripts.
- `README.md`: setup and player/developer overview.

## Verification
- Run `npm run build` and `npm test` after gameplay changes.
- Do not report browser/mobile visual checks unless they were actually performed.
- Keep generated output (`dist/`, `node_modules/`, `*.tsbuildinfo`) out of commits.

## Git
- Never put credentials or tokens in repository files.
- Do not commit or push unless the user requests it. Report remote permission failures as blockers; do not work around them by changing remotes or credentials without direction.
