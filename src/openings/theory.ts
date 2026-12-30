import {expectedScore,scoreWhite,matchingEvaluations,type Game,type Evaluation} from '../chess';
import {isBookMove} from './book';
import {isTheory,type MastersBook} from './masters';
export type TheoryResult={bookMoves:boolean[];bookEnd:number;reason:'left'|'exhausted'|'unsound'|'complete'};
/** Mirrors the upstream book's sequential membership rule; absent engine results stay provisional. */
export function gameTheory(game:Game,masters:MastersBook|null,evals:Record<number,Evaluation>):TheoryResult{
 const bookMoves:boolean[]=[];let reason:TheoryResult['reason']='complete';let stillBook=true;
 for(let i=0;i<game.moves.length;i++){
  const move=game.moves[i];if(!stillBook){bookMoves.push(false);continue}
  const named=isBookMove(move),entry=masters?.get(move.before)??null;const pair=matchingEvaluations(evals[i],evals[i+1]);const sign=move.color==='w'?1:-1;
  const sound=!pair||expectedScore(sign*scoreWhite(pair[0]))-expectedScore(sign*scoreWhite(pair[1]))<.10;
  const bookCandidate=named||Boolean(isTheory(entry,move.lan));const member=sound&&bookCandidate;
  bookMoves.push(member);if(!member){stillBook=false;reason=bookCandidate&&!sound?'unsound':entry?'left':'exhausted'}
 }
 const first=bookMoves.indexOf(false);return {bookMoves,bookEnd:first<0?bookMoves.length:first,reason};
}
