import {expectedScore,scoreWhite,matchingEvaluations,type Game,type Evaluation,type Classification} from './chess';
/** Published Lichess move-accuracy curve. Aggregate with a blend of the
 * arithmetic and harmonic means, so a few severe mistakes are not hidden
 * by long stretches of easy moves. This is not CAPS2 or Lichess game accuracy. */
export function moveAccuracy(before:Evaluation,after:Evaluation,color:'w'|'b'):number|null {
 const pair=matchingEvaluations(before,after);if(!pair)return null;
 const sign=color==='w'?1:-1;
 const loss=Math.max(0,expectedScore(sign*scoreWhite(pair[0]))-expectedScore(sign*scoreWhite(pair[1])));
 return Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*100*loss)-3.1669));
}
export function gameAccuracy(game:Game,evals:Record<number,Evaluation>,color:'w'|'b'):number|null {
 const moves=game.moves.map((m,i)=>({m,i})).filter(x=>x.m.color===color);
 if(!moves.length)return null;
 const scores=moves.map(({i})=>evals[i]&&evals[i+1]?moveAccuracy(evals[i],evals[i+1],color):null);
 if(scores.some(score=>score===null))return null;
 const values=scores as number[];
 const average=values.reduce((sum,x)=>sum+x,0)/values.length;
 // Floor the harmonic denominator at one percentage point so a zero-valued
 // move cannot collapse the whole game to zero; all-zero games remain zero.
 const harmonic=values.length/values.reduce((sum,x)=>sum+1/Math.max(1,x),0);
 return Math.max(0,Math.min(100,Math.min(average,(average+harmonic)/2)));
}
export function classificationCount(game:Game,moments:(Classification|null)[],color:'w'|'b',classification:string):number{return game.moves.reduce((n,m,i)=>n+(m.color===color&&moments[i]===classification?1:0),0)}
