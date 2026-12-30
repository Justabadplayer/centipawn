# Coaching overhaul status

The goal is reliable, local, evidence-backed review. Items below distinguish implemented code from validated coverage; an unchecked item is not complete.

## Implemented

- [x] Compare a legal capture in the played position with the same capture before the move. Explain a lost defender only when the moved piece could legally recapture before the move and no immediate recapture remains afterward.
- [x] Show target and attacker highlights from the same evidence used by the coach.
- [x] Describe a narrow checking fork, double attack, and absolute pin only with a replayable supporting continuation. These do not establish a forced win.
- [x] List up to three provisional critical moments with matching-depth evaluations; offer solution navigation from the retry flow.
- [x] Summarize repeated, individually supported defender and checking-fork observations without claiming forced material loss.
- [x] Allow Miss for a lost engine-reported mate even if a large advantage remains, when searches have matching depth.
- [x] Do not label a move Best, Great, or Brilliant when the adjacent evaluation indicates a substantial loss.
- [x] Preserve evaluated game positions in memory across variation navigation, including when IndexedDB is unavailable.
- [x] Gracefully fall back when browser preference storage is blocked; wait for cache writes to finish.
- [x] Reject cancelled or failed worker searches, including cancellation during startup, and stop timed-out workers.
- [x] Add a provisional retry flow, hints and depth-matched expected-score comparison. A close result is not a guarantee of equal objective strength.
- [x] Add unit tests for defender evidence, false positives, contradictory Best labels, and retry comparisons.
- [x] Identify a narrow discovered attack only when a legal engine line demonstrates the newly uncovered slider capturing the same target; replay tactic and preferred-move lines on the board.
- [x] Suppress move labels when adjacent engine scores are incomplete or have different search depths.
- [x] Let a user explicitly save reviews for one side on this browser, view repeated supported observations with linked examples, and retry saved mistakes on a simple local schedule. The schedule is not a measure of mastery.

- [x] Add a local, deterministic phrase library with 248 modular templates, board-backed tactical and positional observations, and an opening-study suggestion for repeated early errors.
- [x] Display color-coded, optional arrows for verified current-board attacks, defenses, and open lines; future engine threats show the first legal reply only.
- [x] Display played and preferred moves in a compact review row with legally replayable, numbered continuation moves.

- [x] Preserve the candidate pass and verify every original-game position with a deeper single-PV search; choose matching-depth pairs throughout review, even while the deeper pass is incomplete.
- [x] Use a consistent, saturating centipawn-to-graph conversion and aggregate move accuracy with equal arithmetic and harmonic means rather than a simple average. The estimate is not CAPS2.

## Still required

- [ ] Establish a licensed, independently reviewed tactical corpus and measure precision, recall, relevance, abstention, latency, and memory on desktop and mobile.
- [ ] Detect and validate additional tactical motifs, compensation, missed material and defensive opportunities without equating a legal capture with a forced win.
- [ ] Rework and calibrate mate transitions, Brilliant, Great and Miss; review accuracy stability across depths.
- [ ] Benchmark a fast initial pass and selective MultiPV against the existing search; implement safe prioritization, bounded caching and user-facing retry after worker failures; validate cancellation in a real browser.
- [ ] Validate the provisional critical-moment ranking against a representative game corpus; expand and validate summaries and add carefully validated positional coaching.
- [ ] Validate retry, variation and annotations in real browsers and on mobile, including alternate moves, promotions and accessibility.
- [ ] Validate the new personal history, scheduled practice, and explanation-line navigation in real browsers and on mobile. The history is browser-local, capped at 100 explicitly saved reviews, and is not account sync.
- [ ] Verify public imports, installed-extension transfer, deployed Pages build, exact Stockfish corresponding source and all asset licenses.

The implemented detector describes a legal capture and the absence of an immediate legal recapture. It does not claim the capture wins material or that other defensive resources fail. The current single-PV continuation is not a proof that a tactic is forced.

The initial authored position corpus in `tests/fixtures` is a regression set; it is not independently reviewed or large enough to measure precision or recall. The MultiPV microbenchmark does not measure a complete browser review.
