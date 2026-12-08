# Centipawn

Centipawn is an **unfinished** local-first chess review application. This repository contains a working initial review interface, not the complete product described in the development brief. See [the implementation checklist](docs/IMPLEMENTATION.md) for the current status and known limitations.

## Run locally

Use Node.js 22 or a compatible current version. Then run:

```sh
npm ci
npm run dev
```

Open the local address printed by Vite, paste a PGN, and choose Analyze. No account or API key is required. The single-threaded Stockfish WASM engine runs in a browser worker. Engine analysis can take substantial time on longer games, especially at higher depths.

The board supports click-to-move, dragging, legal moves and promotion in a variation. Click a move or use the arrow keys to navigate the imported game. Flip the board with the flip control. A variation currently receives an evaluation after the original game's analysis finishes.

## Testing and building

```sh
npm test
npm run build
npm run test:browser    # needs Playwright Chromium, or CHROMIUM_PATH to a local Chromium
npm run extension:zip
```

Production build output is `dist/`. Cloudflare Pages settings: root directory `.`, build command `npm run build`, output directory `dist`. No environment variables are used. Production deployment has **not** been verified.

## How analysis works

Stockfish 17.1 lite single-threaded runs locally in one worker. Original-game positions are evaluated at the selected depth; the selected position is moved to the front of the remaining queue after the current search. UCI scores are converted to White's perspective. The engine receives the starting FEN and game moves, including game history. Evaluations are cached in IndexedDB with engine version, depth, starting FEN, and game history. Preferences use localStorage. If storage fails, analysis can still proceed without the cache.

Move classifications are **provisional** and original to this project, not Chess.com's system. An engine-preferred move is labeled Best; otherwise the change in estimated expected score from the mover's perspective is used. Expected score = `1 / (1 + exp(-0.00368208 * cp))`, with centipawns clamped to ±10,000. The provisional loss bands are ≤2% Excellent, ≤5% Good, ≤10% Inaccuracy, ≤20% Mistake, >20% Blunder. These estimates have not been calibrated against a representative tactical suite. Book identifies moves in the included CC0 opening lines; Miss is restricted to a missed engine-reported forced mate after depth 16. These are independent approximations and can differ from Chess.com. The current coach describes directly observable facts (movement, capture, check, castling, promotion) and may name the engine's prior preferred move. It does not currently verify tactical explanations.

## Extension status

The unpacked `extension/` project tries to find the current Chess.com game in a player's public archive when the user clicks Analyze Game. It imports only a matching public game with an end timestamp, player results, and a completed PGN result. It searches only the most recent three archive months for up to eight player links on the current page; if this fails, use the manual PGN fallback. It performs no background monitoring and does not show engine moves on Chess.com. The pasted fallback checks the user-provided Result header, which is not independent proof of completion. The website transfer and archive lookup have not been verified in a real installed extension. The target deployment must exist before the extension can open the review website.

## Licensing

The bundled Stockfish.js binary is GPLv3. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), the included license, and the linked upstream source. Corresponding-source and asset-license verification must be finished before publishing.

## Highlights methodology

Accuracy is the mean of `100 × (1 − expected score loss)` for each player’s moves, using the evaluation conversion documented above. A player’s accuracy appears only when every one of their moves has both position evaluations. It is an original estimate, not Chess.com accuracy. Classification counts update as evaluations arrive, by player and original-game move only. An em dash indicates missing evidence or an unsupported classification. Game ratings and opening, tactics, strategy, and endgame assessments are unavailable until validated models and detectors are implemented; they are never fabricated.
