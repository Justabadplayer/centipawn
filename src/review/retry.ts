import {expectedScore,scoreWhite,type Evaluation} from '../chess';

/** A search result is a provisional comparison, not proof that alternatives are wrong. */
export function retryAssessment(reference:Evaluation|undefined,attempt:Evaluation|undefined,color:'w'|'b'):'pending'|'comparable'|'lower'|'uncertain'{
 if(!reference || !attempt)return 'pending';
 if(reference.depth<12 || reference.depth!==attempt.depth || (reference.cp==null&&reference.mate==null) || (attempt.cp==null&&attempt.mate==null))return 'uncertain';
 const sign=color==='w'?1:-1;
 const loss=expectedScore(sign*scoreWhite(reference))-expectedScore(sign*scoreWhite(attempt));
 return loss<=.03?'comparable':'lower';
}
