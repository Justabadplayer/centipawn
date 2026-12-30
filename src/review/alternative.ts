import {Chess,type Move} from 'chess.js';
import type {Evaluation} from '../chess';

/** Keep a legal prefix of the stored principal variation, without inventing SAN. */
export function legalReviewLine(fen:string,line:readonly string[],limit=12):Move[]{
 const moves:Move[]=[];
 try{
  const chess=new Chess(fen);
  for(const u of line.slice(0,limit)){
   if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))break;
   const move=chess.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
   if(!move)break;moves.push(move);
  }
 }catch{/* Keep legal prefix. */}
 return moves;
}
export function preferredReviewLine(move:Move,before?:Evaluation):Move[]{
 if(!before||before.depth<=0)return [];
 const preferred=before.bestmove??before.pv[0];
 if(!preferred)return [];
 return legalReviewLine(move.before,before.pv[0]===preferred?before.pv:[preferred]);
}
export function moveNumber(move:Move){return move.before.split(' ')[5]+(move.color==='w'?'.':'…')}
