import {Chess,type Move,type Square} from 'chess.js';
import {formatUci,type Evaluation,type Classification} from './chess';
import {tacticalEvidence,type CoachingEvidence} from './coaching/evidence';
import {coachPhrase} from './coaching/phrases';

const names:Record<string,string>={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
const errors:Classification[]=['Inaccuracy','Mistake','Miss','Blunder'];

/** Replay only legal engine moves; an invalid continuation is never used as evidence. */
function continuation(fen:string,pv:string[]):{moves:Move[];positions:Chess[]} {
 const board=new Chess(fen),moves:Move[]=[],positions:Chess[]=[];
 for(const uci of pv.slice(0,6)) {
  try {
   if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci))break;
   const move=board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});
   if(!move)break;
   moves.push(move);positions.push(new Chess(board.fen()));
  } catch {break}
 }
 return {moves,positions};
}

function capturedSquare(move:Move):Square {
 return move.flags.includes('e') ? `${move.to[0]}${move.from[1]}` as Square : move.to;
}

/** Explain only what the legal first move of the preferred line actually does. */
function preferredAlternative(move:Move,before?:Evaluation):string | undefined {
 if(!before || before.depth<=0 || before.pv[0]===move.lan)return;
 const {moves,positions}=continuation(move.before,before.pv);
 const best=moves[0];
 if(!best || best.lan===move.lan)return;
 if(positions[0].isCheckmate())return `Instead, ${best.san} would have delivered checkmate.`;
 if(best.captured) {
  const target=`the opponent's ${names[best.captured]} on ${capturedSquare(best)}`;
  if(moves[1]?.captured && moves[1].to===best.to)
   return `Stockfish preferred ${best.san}, capturing ${target}; its line continues ${moves[1].san}, recapturing.`;
  return `Stockfish preferred ${best.san}, capturing ${target}.`;
 }
 if(moves[1] && moves[2]?.captured) {
  const reply=moves[1],follow=moves[2];
  return `Stockfish preferred ${best.san}. One possible continuation is ${reply.san} ${follow.san}, capturing the opponent's ${names[follow.captured!]} on ${capturedSquare(follow)}.`;
 }
 // A legal attack by the moved piece in the preferred position is factual.
 try{
  const fields=positions[0].fen().split(' ');fields[1]=best.color;fields[3]='-';
  const original=new Chess(move.before);
  const target=new Chess(fields.join(' ')).moves({square:best.to,verbose:true}).find(m=>m.captured&&m.captured!=='k'&&!original.attackers(m.to,best.color).includes(best.from));
  if(target?.captured)return coachPhrase('betterAttack',move.before+best.lan,{best:best.san,bestPiece:names[best.promotion??best.piece],bestTarget:names[target.captured]});
 }catch{/* Retain the verified SAN fallback. */}
 return `Stockfish preferred ${best.san} before this move.`;
}

/** Explain an actual legal continuation, rather than guessing at tactical intent. */
function consequence(move:Move,afterEval?:Evaluation):string | undefined {
 if(!afterEval || afterEval.depth<=0)return;
 const {moves,positions}=continuation(move.after,afterEval.pv);
 const first=moves[0];
 if(first?.san.endsWith('#'))return `After ${move.san}, the opponent can play ${first.san}, which is checkmate.`;
 const opponentMate=afterEval.mate!=null && (move.color==='w'?afterEval.mate<0:afterEval.mate>0);
 if(opponentMate) {
  const firstMove=first?` The line begins with ${first.san}.`:'';
  return `Stockfish sees a forced mate for the opponent in ${Math.abs(afterEval.mate!)} move${Math.abs(afterEval.mate!)===1?'':'s'}.${firstMove}`;
 }
 if(first?.captured) {
  const target=capturedSquare(first);
  const recaptures=positions[0].moves({verbose:true}).filter(reply=>reply.to===first.to && reply.captured);
  const subject=`your ${names[first.captured]} on ${target}`;
  if(recaptures.length===0)return `After ${move.san}, the opponent can play ${first.san} and capture ${subject}; there is no immediate legal recapture.`;
  if(moves[1]?.to===first.to && moves[1].captured)return `After ${move.san}, the opponent can capture ${subject} with ${first.san}. Stockfish's line continues ${moves[1].san}, recapturing.`;
  return `After ${move.san}, the opponent can capture ${subject} with ${first.san}. A recapture is available, so this is not necessarily a free piece.`;
 }
 // A later capture in the PV is described as a conditional line, not a guaranteed loss.
 const captureIndex=moves.findIndex((m,i)=>i>0&&i%2===0&&!!m.captured);
 if(captureIndex>0) {
  const capture=moves[captureIndex];const line=moves.slice(0,captureIndex+1).map((m,i)=>`${i%2===0?'…':''}${m.san}`).join(' ');
  return `One Stockfish continuation is ${line}, in which your ${names[capture.captured!]} on ${capturedSquare(capture)} is captured.`;
 }
 if(first?.san.includes('+'))return `After ${move.san}, Stockfish's continuation starts with ${first.san}, a check.`;
 return;
}

/** Descriptions are limited to the board, legal engine lines and engine evaluations. */
export function coachText(move:Move, quality?:Classification, before?:Evaluation, afterEval?:Evaluation,providedEvidence?:CoachingEvidence|null):string {
 const after=new Chess(move.after);
 if(after.isCheckmate())return `${move.san} delivers checkmate.`;
 if(quality&&errors.includes(quality)) {
  const details:string[]=[];
  const sign=move.color==='w'?1:-1;
  if(quality==='Miss' && before && afterEval && before.depth>0 && before.depth===afterEval.depth && before.mate!=null && sign*before.mate>0 && !(afterEval.mate!=null && sign*afterEval.mate>0)) details.push('Stockfish found a forced mate for your side before this move, but no longer sees it at the same search depth afterward.');
  const reason=(providedEvidence===undefined?tacticalEvidence(move,afterEval):providedEvidence)?.text ?? consequence(move,afterEval);if(reason)details.push(reason);
  else details.push(`Stockfish evaluates the position as less favorable after ${move.san}, but the available line does not show a clear tactical reason.`);
  const alternative=preferredAlternative(move,before);if(alternative)details.push(alternative);
  return details.join(' ');
 }
 const details:string[]=[];
 if(quality==='Great'&&before?.lines?.[1]){const alternative=formatUci(move.before,before.lines[1].pv,1);details.push(alternative?`Stockfish's next-best option, ${alternative}, scores substantially worse at this search depth.`:'Stockfish’s next-best option scores substantially worse at this search depth.')}
 else if(quality==='Brilliant')details.push('Stockfish’s continuation shows a piece sacrifice that keeps the position playable. This assessment is provisional.');
 if(after.isCheck())details.push(`${move.san} gives check.`);
 else if(move.flags.includes('k')||move.flags.includes('q'))details.push(`${move.san} castles the king and rook.`);
 else if(move.promotion)details.push(`The pawn promotes to a ${names[move.promotion]} on ${move.to}.`);
 else if(move.captured)details.push(`The ${names[move.piece]} captures a ${names[move.captured]} on ${capturedSquare(move)}.`);
 else if(!details.length)details.push(`The ${names[move.piece]} moves from ${move.from} to ${move.to}.`);
 if(quality==='Best')details.push('Stockfish selected this as its preferred move.');
 return details.join(' ');
}
