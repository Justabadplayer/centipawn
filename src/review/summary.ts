import {matchingEvaluations,type Classification,type Evaluation,type Game} from '../chess';
import {tacticalEvidence} from '../coaching/evidence';

/** Report repeated facts from analyzed lines, not unverified player tendencies. */
export function gameSummary(game:Game,evals:Record<number,Evaluation>,labels:(Classification|null)[]):string[]{
 const counts={w:{defender:0,fork:0},b:{defender:0,fork:0}};
 game.moves.forEach((move,i)=>{
  if(!labels[i]||!['Inaccuracy','Mistake','Miss','Blunder'].includes(labels[i]!))return;
  const pair=matchingEvaluations(evals[i],evals[i+1]);
  const e=tacticalEvidence(move,pair?.[1]??evals[i+1]);
  if(e?.motif==='lost-defender')counts[move.color].defender++;
  if(e?.motif==='checking-fork')counts[move.color].fork++;
 });
 const lines:string[]=[];
 for(const color of ['w','b'] as const){
  const side=color==='w'?'White':'Black',c=counts[color];
  if(c.defender>=2)lines.push(`${side}: in ${c.defender} reviewed lines, a move removed a defender and left no immediate recapture.`);
  if(c.fork>=2)lines.push(`${side}: Stockfish's lines contain checking forks after ${c.fork} moves.`);
 }
 return lines;
}
