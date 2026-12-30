# Centipawn

Centipawn is an **unfinished** local-first chess review application. This repository contains a working initial review interface, not the complete product described in the development brief. See [the implementation checklist](docs/IMPLEMENTATION.md) for the current status and known limitations.

## Run locally

Use Node.js 22 or a compatible current version. Then run:

```sh
npm ci
npm run dev
```

Open the local address printed by Vite, search for a Chess.com or Lichess username and select a recent completed standard game, or paste a PGN and choose Analyze. The username lookup uses public game APIs (up to 20 games; Chess.com searches the latest three available archive months). No account or API key is required. The single-threaded Stockfish WASM engine runs in a browser worker. Engine analysis can take substantial time on longer games, especially at higher depths.

The board supports click-to-move, dragging, legal moves and promotion in a variation. Click a move or use the arrow keys to navigate the imported game. Flip the board with the flip control. Exploring a variation pauses background game analysis and evaluates the selected variation position. Click moves in the engine line to explore that continuation; use the previous/next controls and Return to game to navigate.

## Testing and building

```sh
npm test
npm run build
npm run test:browser    # needs Playwright Chromium, or CHROMIUM_PATH to a local Chromium
npm run extension:zip
```

Production build output is `dist/`. Cloudflare Pages settings: root directory `.`, build command `npm run build`, output directory `dist`. No environment variables are used. Production deployment has **not** been verified.

## How analysis works

Stockfish 17.1 lite single-threaded runs locally in one worker. Original-game positions first use MultiPV (up to three candidate lines) at the selected depth. Every position then receives a deeper single-PV search (Quick 14, Standard 20, Deep 22), concentrating search nodes on the principal variation. The first pass remains available for depth-matched comparisons during the second pass and for the alternative-lines panel. The selected position is moved to the front of the remaining queue after the current search. UCI scores are converted to White's perspective. The engine receives the starting FEN and game moves, including game history. Evaluations are cached in IndexedDB with engine version, search mode, depth, starting FEN, and game history. Preferences use localStorage. If storage fails, analysis can still proceed without the cache.

Move classifications are **provisional** and original to this project, not Chess.com's system. An engine-preferred move is labeled Best; otherwise the change in estimated expected score from the mover's perspective is used. Expected score = `1 / (1 + exp(-0.00368208 * cp))`, with centipawns clamped to ±10,000. The provisional loss bands are ≤2% Excellent, ≤5% Good, ≤10% Inaccuracy, ≤20% Mistake, >20% Blunder. These estimates have not been calibrated against a representative tactical suite. Book combines the named opening snapshot and the same master-games database used by whatsthisposition (CC BY-SA 4.0; see public/data/MASTERS-CREDITS.txt); Miss is restricted to a missed engine-reported mate with matching searches at depth 16 or greater. These are independent approximations and can differ from Chess.com. For inaccurate moves, the coach replays legal Stockfish continuations to describe captures, possible recaptures, checks and engine-reported mates; it may also name the previous best move. These are conditional engine lines, not proof that every alternative fails, and it avoids inventing explanations when the line does not show a clear tactical consequence.

## Extension status

The unpacked `extension/` project tries to find the current Chess.com game in a player's public archive when the user clicks Analyze Game. It imports only a matching public game with an end timestamp, player results, and a completed PGN result. It searches only the most recent three archive months for up to eight player links on the current page; if this fails, use the manual PGN fallback. It performs no background monitoring and does not show engine moves on Chess.com. The pasted fallback checks the user-provided Result header, which is not independent proof of completion. The website transfer and archive lookup have not been verified in a real installed extension. The target deployment must exist before the extension can open the review website.

## Licensing

The bundled Stockfish.js binary is GPLv3. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), the included license, and the linked upstream source. Corresponding-source and asset-license verification must be finished before publishing.

## Highlights methodology

Each move receives `103.1668 × exp(−0.04354 × expected score loss in percentage points) − 3.1669` (clamped to 0–100), using the [published Lichess move-accuracy curve](https://lichess.org/page/accuracy) and the evaluation conversion above. Centipawn combines the arithmetic and harmonic means equally (with a one-point denominator floor and capped at the arithmetic mean) so major mistakes matter more than in a simple mean. A player's accuracy appears only once all their moves have a matched-depth comparison. This aggregation is independent of both Lichess's game-accuracy weighting and CAPS2. It is an original estimate, not Chess.com accuracy. The graph uses the principal evaluation and a fixed smooth signed scale (tanh of centipawns divided by 400), with mates reaching the edge; no invented interpolation or change to the graph UI. Classification counts update as evaluations arrive, by player and original-game move only. An em dash indicates missing evidence or an unsupported classification. Game ratings and opening, tactics, strategy, and endgame assessments are unavailable until validated models and detectors are implemented; they are never fabricated.

Brilliant is a conservative depth-18 heuristic requiring an engine-preferred piece move and a legal engine line that captures the offered piece and ends at least three pawns down in material. Capturing moves may qualify; matching search depths are required. It is provisional, not Chess.com’s algorithm, and can miss sacrifices. Great is a provisional only-good-move heuristic requiring two same-depth candidate lines and a material difference in expected score; it is not Chess.com’s algorithm.

The board shows the engine’s best-move arrow for the selected analyzed position by default. It can be turned off in Settings. Click a move in any engine line to explore it. Up to three ranked candidate lines are shown when the engine returns them. Variations are preserved while the game is open.

The MultiPV review and critical-position refinement are independently implemented, informed by the architecture documented in [whatsthisposition](https://github.com/acunli/whatsthisposition) (GPL-3.0-or-later). The master opening database includes move frequencies where its dataset has sufficient coverage. Coaching and tactical labels remain provisional.

## Coaching overhaul

The coach can identify a legally demonstrated lost defender, an immediate capture without legal recapture, and a checking fork, a double attack, or an absolute pin supported by a replayed engine continuation. These facts are not proof of a forced material win. The review includes provisional critical moments, evidence-backed observations when repeated, and a retry flow that compares moves at matching search depths. See [the overhaul status](docs/COACHING-OVERHAUL.md) for what remains unimplemented or unverified.

Run `node scripts/benchmark-engine.cjs` for a small local Stockfish MultiPV comparison. This is a smoke benchmark, not a browser or full-game performance measurement.
