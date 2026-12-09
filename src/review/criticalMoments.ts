import {expectedScore,scoreWhite,type Evaluation,type Game} from '../chess';

export type CriticalMoment={index:number;loss:number};
/** Provisional large changes, comparing only completed searches at matching depth. */
export function criticalMoments(game:Game,evals:Record<number,Evaluation>,limit=3):CriticalMoment[]{
 return game.moves.flatMap((move,index)=>{
  const before=evals[index],after=evals[index+1];
  if(!before||!after||before.depth<12||before.depth!==after.depth||(before.cp==null&&before.mate==null)||(after.cp==null&&after.mate==null))return [];
  const sign=move.color==='w'?1:-1;
  const loss=expectedScore(sign*scoreWhite(before))-expectedScore(sign*scoreWhite(after));
  return loss>=.05?[{index,loss}]:[];
 }).sort((a,b)=>b.loss-a.loss||a.index-b.index).slice(0,limit);
}
