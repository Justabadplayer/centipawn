import {Chess,type Move} from 'chess.js';
import {formatUci,type Evaluation,type Classification} from './chess';
const names:Record<string,string>={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
/** Statements are limited to directly observable legal move facts; no tactical inference is assumed. */
export function coachText(move:Move, quality?:Classification, before?:Evaluation):string {
 const after=new Chess(move.after);
 if(after.isCheckmate()) return `${move.san} delivers checkmate.`;
 const details:string[]=[];
 if(move.flags.includes('k')||move.flags.includes('q')) details.push(`${move.san} castles the king and rook.`);
 else if(move.promotion) details.push(`The pawn promotes to a ${names[move.promotion]} on ${move.to}.`);
 else if(move.captured) details.push(`The ${names[move.piece]} captures a ${names[move.captured]} on ${move.to}.`);
 else details.push(`The ${names[move.piece]} moves from ${move.from} to ${move.to}.`);
 if(after.isCheck())details.push('The move gives check.');
 if(quality && ['Inaccuracy','Mistake','Blunder'].includes(quality) && before?.pv.length){const alternative=formatUci(move.before,before.pv,1);if(alternative)details.push(`Before this move, Stockfish preferred ${alternative}.`);}
 else if(quality==='Best')details.push('Stockfish selected this as its preferred move.');
 return details.join(' ');
}
