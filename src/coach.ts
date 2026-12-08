import {Chess,type Move} from 'chess.js';
import {formatUci,type Evaluation,type Classification} from './chess';
const names:Record<string,string>={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
/** Only describes moves that are legal in the position or engine-provided principal variation. */
export function coachText(move:Move, quality?:Classification, before?:Evaluation, afterEval?:Evaluation):string {
 const after=new Chess(move.after);
 if(after.isCheckmate()) return `${move.san} delivers checkmate.`;
 const details:string[]=[];
 if(quality==='Great'&&before?.lines?.[1]){const alternative=formatUci(move.before,before.lines[1].pv,1);details.push(alternative?`Stockfish's next-best option, ${alternative}, scores substantially worse at this search depth.`:'Stockfish’s next-best option scores substantially worse at this search depth.')}
 else if(quality==='Brilliant')details.push('Stockfish’s continuation shows a piece sacrifice that keeps the position playable. This assessment is provisional.');
 else if(quality==='Miss'&&before?.mate!=null)details.push(`Stockfish found a forced mate before this move, but the continuation played no longer shows it.`);
 if(after.isCheck())details.push(`${move.san} gives check.`);
 else if(move.flags.includes('k')||move.flags.includes('q'))details.push(`${move.san} castles the king and rook.`);
 else if(move.promotion)details.push(`The pawn promotes to a ${names[move.promotion]} on ${move.to}.`);
 else if(move.captured)details.push(`The ${names[move.piece]} captures a ${names[move.captured]} on ${move.to}.`);
 else if(!details.length)details.push(`The ${names[move.piece]} moves from ${move.from} to ${move.to}.`);
 if(quality&&['Inaccuracy','Mistake','Miss','Blunder'].includes(quality)&&before?.pv.length){
  const alternative=formatUci(move.before,before.pv,1);if(alternative)details.push(`Stockfish preferred ${alternative} before this move.`);
  if(afterEval?.pv[0]){try{const u=afterEval.pv[0];const response=after.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});if(response?.captured)details.push(`One engine continuation starts with ${response.san}, capturing a ${names[response.captured]}.`);else if(response?.san.endsWith('#'))details.push(`The engine continuation starts with ${response.san}, checkmate.`)}catch{/* Invalid continuation is omitted. */}}
 }else if(quality==='Best')details.push('Stockfish selected this as its preferred move.');
 return details.join(' ');
}
