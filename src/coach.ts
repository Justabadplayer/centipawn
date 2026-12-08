import {Chess,type Move} from 'chess.js';
import {formatUci,type Evaluation,type Classification} from './chess';
const names:Record<string,string>={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
const unfavorable=new Set<Classification>(['Inaccuracy','Mistake','Miss','Blunder']);
/** An attack is reported only when the moved piece has a legal capture in a hypothetical pass position.
 * It is a threat, not a claim that material will be won: the opponent has a turn to respond. */
function pieceTargets(move:Move):string[]{
 try{const actual=new Chess(move.after);if(actual.isCheck())return [];const fields=move.after.split(' ');fields[1]=move.color;fields[3]='-';const probe=new Chess(fields.join(' '));return probe.moves({square:move.to,verbose:true}).filter(m=>m.captured&&m.captured!=='p').map(m=>`${names[m.captured!]} on ${m.to}`)}catch{return []}
}
function positionalFact(move:Move):string|null {
 const home=move.color==='w'?['b1','g1','c1','f1']:['b8','g8','c8','f8'];
 if((move.piece==='n'||move.piece==='b')&&home.includes(move.from))return `It develops the ${names[move.piece]} from its starting square.`;
 if(move.piece==='p'&&['d4','e4','d5','e5'].includes(move.to))return `It places a pawn on the central square ${move.to}.`;
 if(move.flags.includes('k')||move.flags.includes('q'))return 'Castling also brings the rook toward the center.';
 return null;
}
/** Describes only legal moves, verifiable position facts, and qualified engine continuations. */
export function coachText(move:Move,quality?:Classification,before?:Evaluation,afterEval?:Evaluation):string {
 const after=new Chess(move.after);if(after.isCheckmate())return `${move.san} delivers checkmate.`;
 const details:string[]=[];const bad=!!quality&&unfavorable.has(quality);
 if(quality==='Great'&&before?.lines?.[1]){const alternative=formatUci(move.before,before.lines[1].pv,1);details.push(alternative?`Stockfish's next-best option, ${alternative}, scores substantially worse at this search depth.`:'Stockfish’s next-best option scores substantially worse at this search depth.')}
 else if(quality==='Brilliant')details.push('Stockfish’s continuation shows a piece sacrifice that keeps the position playable. This assessment is provisional.');
 else if(quality==='Miss'&&before?.mate!=null)details.push('Stockfish found a forced mate before this move, but the continuation played no longer shows it.');
 if(after.isCheck())details.push(`${move.san} gives check.`);
 else if(move.promotion)details.push(`The pawn promotes to a ${names[move.promotion]} on ${move.to}.`);
 else if(move.captured)details.push(`The ${names[move.piece]} captures a ${names[move.captured]} on ${move.to}.`);
 else if(move.flags.includes('k')||move.flags.includes('q'))details.push(`${move.san} castles the king and rook.`);
 if(quality&&!bad){const targets=pieceTargets(move);const fact=positionalFact(move);if(targets.length)details.push(`From ${move.to}, the ${names[move.piece]} attacks the ${targets.slice(0,2).join(' and the ')}; the opponent can respond to the threat.`);else if(fact)details.push(fact);}
 if(bad){
  if(afterEval?.pv[0])try{const u=afterEval.pv[0],response=after.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});if(response?.san.endsWith('#'))details.push(`${response.san} is checkmate in the engine’s line.`);else if(response?.captured)details.push(`The engine’s reply ${response.san} captures a ${names[response.captured]}.`);else if(response?.san.endsWith('+'))details.push(`The engine’s reply ${response.san} gives check.`)}catch{/* Suppress an invalid continuation. */}
  if(before?.pv.length){const alternative=formatUci(move.before,before.pv,1);if(alternative)details.push(`The engine preferred ${alternative} before this move.`)}
 }
 if(!details.length)details.push(`${move.san} moves the ${names[move.piece]} from ${move.from} to ${move.to}.`);
 return details.slice(0,3).join(' ');
}
