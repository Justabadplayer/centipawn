// Original, lightweight templates. All placeholders come from verified board/engine facts.
export const COACH_PHRASES = {
 best: [
  "That's the strongest move here.", "Excellent choice — the engine agrees.", "{actor} found a top move.", "Couldn't ask for a better move in this position."
 ],
 excellent: [
  "Nicely done. That's very close to the engine's top choice.", "Excellent move. Nicely played.", "That's a strong alternative.", "Good decision — very little was lost."
 ],
 good: [
  "A reasonable move.", "That works, although there was another option.", "Nothing major given away here.", "Solid enough to keep the game going."
 ],
 forced: [
  "There was only one legal move.", "No real choice this time.", "That's the only move available.", "The position forced this response."
 ],
 inaccuracy: [
  "A little slip, but nothing disastrous.", "Not quite the best way to handle this position.", "There was room for a small improvement.", "A slightly less accurate choice."
 ],
 mistake: [
  "That gives up some of the advantage.", "There was a much stronger option here.", "This is a turning point worth studying.", "Careful — that move makes the position harder."
 ],
 blunder: [
  "Ouch. That changes the position significantly.", "A costly slip here.", "That move gives away a lot.", "This is one to come back to and work through."
 ],
 unknown: [
  "Let's look at this position.", "There's no reliable move rating here yet.", "The position still needs a reliable evaluation.", "Take a moment to look at the board."
 ],
 checkmate: [
  "That's game! {actor} delivered checkmate with {san}.", "{san} ends the game. Checkmate!", "{actor} sealed it with {san}. Checkmate!", "No escape for the king after {san} — checkmate."
 ],
 check: [
  "{actor} gave check with {san}.", "Check! The king has to respond.", "{san} puts the king under attack.", "The king is in check now."
 ],
 doubleCheck: [
  "Double check! Two pieces attack the king at once.", "Both attackers give check — the king must move.", "Two checks in a single move. The king has to move.", "That's a double check; only a king move can answer it."
 ],
 escapeCheck: [
  "{actor} got out of check.", "The immediate check has been dealt with.", "The king is no longer in check.", "That takes care of the check."
 ],
 capture: [
  "{actor} captured {enemyPoss} {captured} on {to}.", "Off the board goes the {captured} on {to}.", "{san} takes the {captured}.", "{actor} took the {captured} on {to}."
 ],
 recapture: [
  "{actor} recaptured on {to}.", "And there's the recapture on {to}.", "{san} takes back on the same square.", "Another capture in the exchange on {to}."
 ],
 castle: [
  "{actor} castled {flank}. The king is now on {to}.", "Castling {flank}. A familiar way to tuck the king away.", "{actor} got the king off the center and moved the rook across.", "The king and rook have both changed places through {flank} castling."
 ],
 oppositeCastle: [
  "Opposite-side castling! Things could get lively.", "The kings have castled to opposite sides. Watch for pawn attacks.", "Different wings for the kings — a race of attacks could be coming.", "Now both sides have castled in opposite directions. Keep an eye on each king."
 ],
 development: [
  "{actor} developed the {piece} to {to}.", "{actor} got the {piece} off its starting square and onto {to}.", "{actor} brought the {piece} into play on {to}.", "{actor} brought the {piece} into the game on {to}."
 ],
 center: [
  "Striking at the center with the pawn on {to}.", "{actor} put a pawn directly in the center.", "The pawn on {to} claims some central space.", "A central pawn move — space matters."
 ],
 passed: [
  "The pawn on {to} is now passed. No opposing pawn is ahead of it on its file or the neighboring files.", "That's a new passed pawn on {to}.", "Keep an eye on the passed pawn on {to}.", "No opposing pawn remains ahead of the pawn on {to} on its file or either neighboring file."
 ],
 isolated: [
  "The pawn on {to} is now isolated.", "That pawn has no friendly pawn on a neighboring file.", "An isolated pawn has appeared on {to}.", "The pawn on {to} may need piece support; there are no friendly pawns on the adjacent files."
 ],
 doubled: [
  "There are now doubled pawns on the {file}-file.", "Two friendly pawns share the {file}-file.", "The pawn structure changed — those pawns are doubled.", "The pawn on {to} now shares its file with another friendly pawn."
 ],
 fork: [
  "The {piece} on {from} attacks the {target} on {targetSquare} and the {second} on {secondSquare}. The other side moves next.", "Two targets at once! The {piece} attacks {targetSquare} and {secondSquare}; look for the reply.", "A double attack: the {piece} attacks {targetSquare} and {secondSquare}. Look for the reply.", "The {piece} has two targets, {targetSquare} and {secondSquare}. There may still be a way to defend."
 ],
 discovered: [
  "Moving the {moved} uncovered an attack by the {piece} on {targetSquare}.", "Look behind the moved piece! The {piece} now attacks the {target}.", "A discovered attack — the {piece} on {from} has a new target on {targetSquare}.", "That move opened up a line from {from} to the {target} on {targetSquare}."
 ],
 pin: [
  "The {piece} pins the {target} on {targetSquare} to its king.", "The {target} is pinned to the king — it can't move off that line.", "Look at the line from {from} to the king. The {target} is pinned in between.", "An absolute pin! The {target} cannot expose its king to check."
 ],
 relativePin: [
  "The {target} on {targetSquare} is lined up in front of the more valuable {second}.", "A relative pin: moving the {target} could expose the {second}.", "The {piece} is putting pressure on two pieces along the same line.", "Moving the {target} away would open the line toward the {second}."
 ],
 skewer: [
  "The {piece} lines up the {target} and the {second} behind it.", "That's a skewer pattern: the more valuable {target} is in front.", "The {target} is under attack, with the {second} sitting behind it.", "Look down this line — if the {target} moves away, the {second} is exposed."
 ],
 diagonal: [
  "{actorPoss} bishop on {from} now has a clear diagonal to {to}.", "The bishop on {from} has more room along the diagonal toward {to}.", "That opened a diagonal for the bishop from {from} toward {to}.", "Notice the new line from the bishop on {from} toward {to}."
 ],
 openFile: [
  "{actor} put the rook on the open {file}-file.", "An open file for the rook — there are no pawns on the {file}-file.", "The rook takes up the open {file}-file.", "The rook now has a pawn-free file on {file}."
 ],
 semiOpen: [
  "{actor} moved the rook onto the semi-open {file}-file.", "The {file}-file has no friendly pawns blocking the rook.", "A semi-open {file}-file for the rook.", "There are only enemy pawns on the {file}-file, rather than friendly ones."
 ],
 attack: [
  "The {piece} on {from} now attacks the {target} on {targetSquare}.", "A new threat to the {target} on {targetSquare}.", "Watch the {target}: the {piece} now has it in range.", "The {piece} is targeting the {target} on {targetSquare}."
 ],
 defended: [
  "The {piece} on {from} now covers the {target} on {targetSquare}.", "A new defender for the {target} on {targetSquare}.", "Notice how the {piece} adds support to {targetSquare}.", "The {target} now has extra coverage from the {piece}."
 ],
 escaped: [
  "{actor} moved the attacked {piece} to {to}, where it is no longer attacked.", "The {piece} gets out of danger on {to}.", "That moves the {piece} away from the attack.", "The immediate attack on the {piece} has been avoided."
 ],
 hangingOwn: [
  "Careful! Your {target} on {targetSquare} is undefended and can be captured.", "You've left your {target} available to take.", "Watch your {target} on {targetSquare} — it's under attack without a defender.", "That leaves the {target} hanging. Look at {reply}."
 ],
 hangingOpp: [
  "They left their {target} hanging. There's a capture available!", "Look at their undefended {target} on {targetSquare}.", "That's an opportunity! Their {target} can be taken with {reply}.", "Their {target} is under attack with no defender. Consider {reply}."
 ],
 ignored: [
  "{actor} left the already attacked {target} on {targetSquare} undefended.", "That threat is still there — the {target} can be taken with {reply}.", "The attack on the {target} hasn't been addressed.", "The {target} is still hanging after that move."
 ],
 removedDefender: [
  "Moving the {moved} left the {target} on {targetSquare} without its only defender.", "The {target} has lost its sole defender and can now be taken with {reply}.", "Watch the {target} on {targetSquare}: its only defender just moved away.", "That move removed the {target}'s last defender. The capture {reply} is available."
 ],
 overloaded: [
  "The {moved} had more than one defensive job. Moving it leaves the {target} undefended.", "That {moved} was the sole defender of multiple attacked pieces. The {target} is now exposed.", "A defender with too many jobs — moving the {moved} left the {target} hanging.", "The {moved} was covering multiple attacked pieces alone. Now the {target} can be taken."
 ],
 backRankOwn: [
  "There's a back-rank mate available with {reply}!", "Look along the back rank. {reply} is checkmate.", "You can finish with {reply} — the king has no escape.", "The engine finds a back-rank checkmate: {reply}."
 ],
 backRankOpp: [
  "Watch your back rank! {reply} is checkmate.", "The opponent has a back-rank mate with {reply}.", "Your king has no escape from {reply} on the back rank.", "There's a back-rank checkmate against you: {reply}."
 ],
 betterUndefended: [
  "The stronger option was to take the undefended {bestTarget} with {best}.", "Look at {best} instead — the {bestTarget} had no defender.", "The engine preferred capturing the undefended {bestTarget}.", "{best} would have picked up the undefended {bestTarget} instead."
 ],
 forkSupport: [
  "The {defender} on {defenderSquare} also covers the {piece}.", "Notice the support from the {defender} on {defenderSquare}.", "The {piece} gets coverage from the {defender} on {defenderSquare}.", "The {defender} on {defenderSquare} helps cover that attacking piece."
 ],
 promotion: [
  "Promotion! The pawn becomes a {promoted} on {to}.", "{actor} made a new {promoted} on {to}.", "That pawn reached the other end of the board and promoted.", "The pawn's journey ends with promotion to a {promoted}!"
 ],
 kingActivity: [
  "{actor} moved the king to {to} in the endgame.", "The king is another piece to use in the endgame.", "The king steps over to {to}.", "Keep an eye on the king's activity in this endgame."
 ],
 offer: [
  "The {piece} can be captured in the engine's line, but the engine still favors this move.", "Interesting choice — the engine's continuation allows the {piece} to be taken.", "The {piece} is being offered. Check the continuation before judging the move.", "The engine likes this move even though its line includes taking the {piece}."
 ],
 mateOwn: [
  "Checkmate is coming if you play accurately.", "The engine sees a forced mate for you. Stay focused.", "You've got a mating sequence available.", "There is a forced mate in your favor according to the engine."
 ],
 mateOpp: [
  "Watch out — the engine sees a forced mate for your opponent.", "Your king is in serious trouble. The engine finds a mating sequence.", "The engine gives the other side a forced mate here.", "This position has a mating sequence against you."
 ],
 missedMate: [
  "{actor} let a forced mate slip away. {best} was the engine's choice.", "The engine found a mating sequence with {best}, but no longer reports it after this move.", "A forced mate was on the board before this move.", "The engine's mating line began with {best}; it no longer reports that forced mate."
 ],
 better: [
  "{best} was the engine's preferred move.", "A stronger option was {best}.", "Consider {best} instead.", "The engine would have gone with {best}."
 ],
 betterCapture: [
  "{best}, capturing the {bestTarget}, was stronger.", "The better option was to take the {bestTarget} with {best}.", "There was a stronger capture available: {best}.", "{actor} could have captured the {bestTarget} instead."
 ],
 betterCheck: [
  "The better move was to give check with {best}.", "{best} was a stronger way to put the king in check.", "A check with {best} was available instead.", "The engine prefers the forcing check {best}."
 ],
 betterAttack: [
  "{best} was stronger, attacking the {bestTarget} with the {bestPiece}.", "The engine preferred to attack the {bestTarget} with {best}.", "A better idea was {best}, putting the {bestTarget} under pressure.", "{best} would have brought the {bestPiece} into an attack on the {bestTarget}."
 ],
 book: [
  "That's a recognized opening-book move.", "{actor} followed a known opening line.", "Still in opening theory here.", "A familiar move from the opening book."
 ],
 great: [
  "Great find! The next-best engine option falls short.", "That's an important move to spot in this position.", "The engine rates this much higher than its runner-up.", "Nice — this is the strongest of the evaluated choices by a substantial margin."
 ],
 brilliant: [
  "A bold piece sacrifice! The engine's line supports it.", "Interesting sacrifice — the evaluated continuation keeps the position playable.", "The engine approves this piece sacrifice at the current depth.", "A striking idea. Check the continuation to see why the sacrifice works at this depth."
 ],
 miss: [
  "There was a chance to finish the game that slipped away.", "A mating opportunity was missed here.", "This was a missed opportunity according to the engine.", "Let's look at the mating chance the engine found before this move."
 ],
 openingBook: [
  "A few early moves cost you. Try reviewing the opening book and the ideas behind those moves.", "Your opening could use attention. Understanding the book moves, not just memorizing them, may help.", "Let's spend some time on opening theory and the stronger early alternatives.", "Review the book moves and focus on why they work — there were some costly decisions early on."
 ],
 futureCaptureOwn: [
  "Careful — there's a capture available after that move.", "A piece is vulnerable here. Let's look at the reply.", "Watch what the opponent can take next.", "That move gives the other side a chance to capture."
 ],
 futureCaptureOpp: [
  "They've given you a capture to consider!", "Look at what they left available to take.", "There's an opportunity here. Check the reply.", "Their move leaves a possible capture for you."
 ],
 futureFork: [
  "Watch for a double attack in the engine line.", "There's a tactical idea to be aware of.", "The continuation reveals a fork pattern.", "Pay attention to the two targets in the suggested line."
 ],
 futurePin: [
  "Look at the pin that becomes possible here.", "The line exposes a pin to the king.", "There's a pin worth examining.", "Follow the engine's pin idea."
 ],
 futureDiscovered: [
  "Watch what the next move uncovers.", "A hidden attack appears in the engine line.", "There's a discovered attack in the continuation.", "Look behind the piece that moves next."
 ],
 opening: [
  "Your opening could use some attention. Review the early moves and focus on development, central control, and king safety.", "Spend a little time on your opening. Several early decisions gave away winning chances.", "Let's work on the opening first. Review the stronger alternatives before the middlegame.", "There were some costly early moves. Studying the opening's ideas may help you reach a better middlegame."
 ],
} as const;
export type PhraseKind = keyof typeof COACH_PHRASES;
export type PhraseValues = Record<string,string>;

// Pure and stable: navigating back never changes a caption, but different moves vary it.
export function coachPhrase(kind:PhraseKind, seed:string, values:PhraseValues={}):string {
 let hash=2166136261;
 for(const c of kind+'|'+seed)hash=Math.imul(hash^c.charCodeAt(0),16777619);
 const lines=COACH_PHRASES[kind];
 return lines[(hash>>>0)%lines.length].replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
}
