import {Chess,type Move} from 'chess.js';
import type {Evaluation} from './chess';
const values:Record<string,number>={p:1,n:3,b:3,r:5,q:9,k:0};
function material(c:Chess,color:'w'|'b'){return c.board().flat().reduce((n,p)=>n+(p?(p.color===color?1:-1)*values[p.type]:0),0)}
/** Conservative engine-line heuristic: requires a legal capture of the offered piece and a lasting material deficit in the examined line. */
export function isVerifiedSacrifice(move:Move,before:Evaluation,after:Evaluation):boolean{
 if(before.depth<18||after.depth!==before.depth||before.bestmove!==move.lan||move.piece==='p'||move.piece==='k'||move.promotion||after.pv.length<4)return false;
 const sign=move.color==='w'?1:-1;const cpBefore=before.mate==null?(before.cp??0)*sign:Math.sign(before.mate)*sign*10000;const cpAfter=after.mate==null?(after.cp??0)*sign:Math.sign(after.mate)*sign*10000;
 if(cpBefore < -150 || cpBefore>500 || cpAfter < -30)return false;
 try{const original=new Chess(move.before);const originalMaterial=material(original,move.color);const line=new Chess(move.after);for(let i=0;i<Math.min(6,after.pv.length);i++){const u=after.pv[i];const m=line.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});if(!m)return false;if(i===0&&(m.to!==move.to||m.captured!==move.piece))return false;}return originalMaterial-material(line,move.color)>=3}catch{return false}
}
