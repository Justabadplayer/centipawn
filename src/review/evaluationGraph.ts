import {scoreWhite,type Evaluation} from '../chess';

/** Map genuine White-centric scores to the existing 30-unit graph.
 * A smooth, saturating scale exposes decisive positions without clipping
 * smaller swings; mates use the full edge. No smoothing between plies. */
export function evaluationGraphY(evaluation:Evaluation):number {
 return 15-15*Math.tanh(scoreWhite(evaluation)/400);
}

// Fill only consecutive analyzed positions so pending evaluations are not invented.
export function graphFill(evals:Record<number,Evaluation>,moveCount:number):string {
 if(!moveCount)return '';
 const paths:string[]=[];let start=-1;let points:string[]=[];
 const finish=(end:number)=>{if(start>=0&&end>start)paths.push(`M ${start/moveCount*100} 30 ${points.join(' ')} L ${end/moveCount*100} 30 Z`);start=-1;points=[]};
 for(let i=0;i<=moveCount;i++){const evaluation=evals[i];if(!evaluation){finish(i-1);continue}if(start<0)start=i;points.push(`L ${i/moveCount*100} ${evaluationGraphY(evaluation)}`)}
 finish(moveCount);return paths.join(' ');
}
