# Implementation status

This is an honest progress record for the initial, uncommitted implementation. Unchecked items are not implemented or not adequately verified. Do not deploy as a completed product.

## Implemented and checked

- [x] Minimal PGN entry with parsing errors; legal mainline chess rules through chess.js and custom starting FEN.
- [x] Board replay, move list, click-to-move, drag-to-move, promotion selection, flipping, keyboard navigation and autoplay.
- [x] Original game preservation and a linear exploratory variation with return to game.
- [x] Stockfish 17.1 single-threaded WASM worker, genuine progressive results, score perspectives, engine version/depth/history cache keys and cache clear.
- [x] Preliminary six-category expected-score classification; provisional counts; evaluation bar and graph with gaps for missing positions.
- [x] Compact layout inspired by the supplied screenshot, responsive board, three board palettes and saved depth/theme.
- [x] Coach states directly observable move facts and may cite a legal engine-preferred alternative; Explain displays a suggested-move arrow.
- [x] Unit checks for basic PGNs, custom FEN/promotion, illegal moves, clock annotations, score perspective, move classification and simple coaching.
- [x] Actual Chromium smoke test of a short game (check script output for the latest run).

## Incomplete or blocked

- [ ] Robust PGN support for imported side variations, all annotation styles and FEN validity edge cases.
- [ ] Nested variation navigation, independent variation history, live variation searches while game review is running, and promotion/variation browser edge cases.
- [ ] Full preliminary-plus-refinement scheduler, cancellation/restart robustness, advanced engine candidate evaluation, MultiPV and terminal/mate calibration.
- [ ] Book, forced, brilliant, great and missed-opportunity classifications; calibrated thresholds and deeper verification of candidates.
- [ ] Tactical and positional detectors, extensive phrase library, verified position-specific explanations, verified tactical arrows and playable suggested lines.
- [ ] Estimated accuracy, opening names, critical moments and highlights beyond counts.
- [ ] Position editor, full piece sets, sound and the remaining settings.
- [ ] Full graphical evaluation history with mate/swing indicators, scrubbing, and more accessible controls.
- [ ] Verify automated Chess.com public archive extraction on actual completed-game pages and rejection of ongoing games. An initial user-triggered archive lookup and pasted-PGN fallback are implemented, but neither has been tested in an installed extension. The fallback Result header is user-supplied and not independent completion evidence.
- [ ] Full Chrome/Edge extension-to-deployed-website testing, complete desktop/mobile browser suite, error recovery and stress tests.
- [ ] Verify exact corresponding Stockfish source, build materials, and distribution compliance; review all third-party notices before release.
- [ ] Production deployment and URL verification. The GitHub repository was empty; nothing has been committed or deployed.
