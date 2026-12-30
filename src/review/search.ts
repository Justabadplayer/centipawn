import {Chess} from 'chess.js';
import {type Evaluation,type Game} from '../chess';
import {getEvaluation,saveEvaluation} from '../cache';
import type {Engine} from '../engine';

/** Keep the smaller local NNUE model and three alternatives, but give the
 * principal evaluation a deeper, unrestricted single-PV search. */
export function principalDepth(depth:number):number {
 return Math.min(22,depth+(depth<=12?2:4));
}
export function evaluationKey(depth:number,multipv:number,startFen:string,moves:string[]):string {
 return JSON.stringify(['sf17.1-lite-single-review-v2',depth,multipv,startFen,moves]);
}
export function terminalEvaluation(fen:string,depth:number):Evaluation|undefined {
 const position=new Chess(fen);
 if(position.isCheckmate())return {depth,cp:position.turn()==='w'?-10000:10000,pv:[]};
 if(position.isStalemate()||position.isInsufficientMaterial())return {depth,cp:0,pv:[]};
 // A resignation/abandonment is not a board evaluation.
 return undefined;
}
function usable(result:Evaluation|undefined):result is Evaluation {
 return !!result&&result.depth>0&&(Number.isFinite(result.cp)||Number.isFinite(result.mate))&&!!result.bestmove&&result.pv[0]===result.bestmove;
}
export type ReviewProgress={
 cancelled:()=>boolean;
 selected:()=>number;
 status:(message:string)=>void;
 publish:(results:Record<number,Evaluation>)=>void;
};

/** A complete initial pass is retained for matching-depth comparisons and
 * the existing alternative moves. A second pass concentrates all nodes on
 * the principal line instead of dividing them among three candidates. */
export async function analyzeReview(game:Game,depth:number,results:Record<number,Evaluation>,engine:Pick<Engine,'search'>,progress:ReviewProgress):Promise<void> {
 const deeper=principalDepth(depth),all=game.positions.map((_,i)=>i);
 const historyMoves=game.moves.map(move=>move.lan);
 async function searchAt(i:number,targetDepth:number,multi:number){
  const terminal=terminalEvaluation(game.positions[i],targetDepth);
  if(terminal)return terminal;
  const history={startFen:game.startFen,moves:historyMoves.slice(0,i)};
  const key=evaluationKey(targetDepth,multi,history.startFen,history.moves);
  let result=await getEvaluation(key);
  if(!usable(result)){
   if(progress.cancelled())return undefined;
   result=await engine.search(game.positions[i],targetDepth,history,multi);
   if(progress.cancelled())return undefined;
   if(!usable(result))throw new Error('Stockfish did not return a complete evaluation.');
   await saveEvaluation(key,result);
  }
  return progress.cancelled()?undefined:result;
 }
 function take(pending:Set<number>):number {
  const selected=progress.selected();
  const target=pending.has(selected)?selected:pending.values().next().value!;
  pending.delete(target);return target;
 }
 const initial=new Set(all.filter(i=>!results[i]));
 while(initial.size&&!progress.cancelled()){
  const i=take(initial);progress.status(`Analyzing ${all.length-initial.size} of ${all.length} positions`);
  const result=await searchAt(i,depth,3);
  if(!result||progress.cancelled())return;
  results[i]=result;progress.publish({...results});
 }
 const deeperPending=new Set(all.filter(i=>results[i]?.reviewSearchDepth!==deeper));
 while(deeperPending.size&&!progress.cancelled()){
  const i=take(deeperPending);progress.status(`Verifying positions ${all.length-deeperPending.size} of ${all.length}`);
  const result=await searchAt(i,deeper,1);
  if(!result||progress.cancelled())return;
  const baseline=results[i].fallback??results[i];
  // Keep the alternative pass available even when the best line changes.
  // A rare early-terminated principal search must not replace a deeper score.
  results[i]=result.depth>=baseline.depth
   ?{...result,fallback:baseline,reviewSearchDepth:deeper}
   :{...baseline,reviewSearchDepth:deeper};
  progress.publish({...results});
 }
}
