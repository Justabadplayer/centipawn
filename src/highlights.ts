import {expectedScore,scoreWhite,type Game,type Evaluation,type Classification} from './chess';
/** Estimated accuracy = arithmetic mean of a published exponential loss-to-move-accuracy curve, clamped 0–100.
 * Only show a player's score once all of that player's moves are evaluated. This is not Chess.com accuracy. */
export function gameAccuracy(game:Game,evals:Record<number,Evaluation>,color:'w'|'b'):number|null{
 const moves=game.moves.map((m,i)=>({m,i})).filter(x=>x.m.color===color);
 if(!moves.length||moves.some(({i})=>!evals[i]||!evals[i+1]))return null;
 const total=moves.reduce((sum,{m,i})=>{const sign=m.color==='w'?1:-1;const loss=Math.max(0,expectedScore(sign*scoreWhite(evals[i]))-expectedScore(sign*scoreWhite(evals[i+1])));return sum+Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*100*loss)-3.1669))},0);
 return Math.max(0,Math.min(100,total/moves.length));
}
export function classificationCount(game:Game,moments:(Classification|null)[],color:'w'|'b',classification:string):number{return game.moves.reduce((n,m,i)=>n+(m.color===color&&moments[i]===classification?1:0),0)}
