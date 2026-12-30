import {Chess,type Color,type Move} from 'chess.js';
import {coachText} from '../coach';
import {comparableEvaluations,matchingEvaluations,type Classification,type Evaluation,type Game} from '../chess';
import {coachMove,COACH_COLORS,type BoardCoachRecord,type CoachExplanation} from './boardCoach';
import {coachPhrase,type PhraseKind} from './phrases';
import {tacticalEvidence,type CoachingEvidence} from './evidence';

const negative=new Set<Classification>(['Inaccuracy','Mistake','Miss','Blunder']);
const mapping:Record<Classification,BoardCoachRecord['classification']>={Best:'best',Excellent:'excellent',Good:'good',Book:'good',Great:'best',Brilliant:'excellent',Inaccuracy:'inaccuracy',Mistake:'mistake',Miss:'mistake',Blunder:'blunder'};
const score=(evaluation?:Evaluation):BoardCoachRecord['scoreAfter']=>evaluation?.depth&&evaluation.mate!=null?{type:'mate',value:evaluation.mate}:{type:'cp',value:evaluation?.cp??0};
function phase(move:Move,ply:number):BoardCoachRecord['phase']{
 if(ply<=20)return 'opening';
 let material=0;
 for(const c of move.before.split(' ')[0]){if('qQ'.includes(c))material+=9;else if('rR'.includes(c))material+=5;else if('nNbB'.includes(c))material+=3}
 return material<=13?'endgame':'middlegame';
}
function record(move:Move,ply:number,quality?:Classification,before?:Evaluation,after?:Evaluation):BoardCoachRecord{
 const comparable=comparableEvaluations(before,after);
 return {ply,san:move.san,uci:move.lan,beforeFen:move.before,afterFen:move.after,scoreBefore:score(comparable?before:undefined),scoreAfter:score(after),bestMove:comparable?(before?.pv[0]??before?.bestmove??''):'',playedLine:[move.lan,...(after?.depth?after.pv:[])],classification:quality&&comparable?(new Chess(move.before).moves().length===1?'forced':mapping[quality]):'unknown',phase:phase(move,ply)};
}
/** The legacy coach speaks to the mover. Resolve both roles in one pass so
 * a substituted pronoun is not replaced a second time. */
function moverPerspective(text:string,own:boolean){
 if(own)return text;
 return text.replace(/\b(the opponent's|the opponent|your)\b/gi,match=>{
  const capital=match[0]===match[0].toUpperCase(),word=match.toLowerCase();
  const replacement=word==="the opponent's"?'your':word==='the opponent'?'you':'their';
  return capital?replacement[0].toUpperCase()+replacement.slice(1):replacement;
 });
}
export type ReviewCoach=CoachExplanation & {evidence?:CoachingEvidence};

/** Produces one explanation and matching markings from the actual board.
 * Future tactics use only a legal first reply as a threat arrow. */
export function reviewCoach(move:Move,quality:Classification|undefined,before:Evaluation|undefined,after:Evaluation|undefined,view:Color,history:readonly Move[]=[]):ReviewCoach{
 const pair=matchingEvaluations(before,after);if(pair)[before,after]=pair;
 const r=record(move,history.length+1,quality,before,after);
 const own=move.color===view,seed=move.before+'|'+move.lan,actor=own?'You':'They';
 const validQuality=comparableEvaluations(before,after)?quality:undefined;
 const facts=coachMove(r,view==='w'?'white':'black',history.map((m,i)=>record(m,i+1)));
 const isError=!!validQuality&&negative.has(validQuality);
 if(isError){
  const evidence=tacticalEvidence(move,after);
  const specialMate=['checkmate','missedMate','mateOwn','mateOpp','backRankOwn','backRankOpp'].includes(facts.kind);
  if(specialMate)return facts;
  // Proven engine replies outrank incidental positional observations on mistakes.
  {
   const introKind:PhraseKind=evidence?.motif==='unrecaptured-capture'||evidence?.motif==='lost-defender'?(own?'futureCaptureOwn':'futureCaptureOpp'):evidence?.motif==='checking-fork'||evidence?.motif==='double-attack'?'futureFork':evidence?.motif==='absolute-pin'?'futurePin':evidence?.motif==='discovered-attack'?'futureDiscovered':validQuality==='Miss'?'miss':mapping[validQuality!];
   const detail=moverPerspective(coachText(move,validQuality,before,after,evidence??null),own);
   if(evidence?.continuation[0]){
    try{
     const u=evidence.continuation[0];const next=new Chess(move.after).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
     if(['hangingOwn','hangingOpp','ignored','removedDefender','overloaded'].includes(facts.kind)&&facts.arrows.some(a=>a.startSquare===next.from&&a.endSquare===next.to))return {...facts,evidence};
     return {kind:introKind,text:coachPhrase(introKind,seed,{actor})+' '+detail,arrows:[{startSquare:next.from,endSquare:next.to,color:COACH_COLORS.threat}],evidence};
    }catch{/* The original evidence is never drawn if the reply fails replay. */}
   }
   if(!evidence&&['hangingOwn','hangingOpp','ignored','removedDefender','overloaded'].includes(facts.kind))return facts;
   return {kind:introKind,text:coachPhrase(introKind,seed,{actor})+' '+detail,arrows:[],evidence};
  }
 }
 if(validQuality==='Book'||validQuality==='Great'||validQuality==='Brilliant'){
  const kind=validQuality.toLowerCase() as 'book'|'great'|'brilliant';
  const positional=!['best','excellent','good','unknown','forced'].includes(facts.kind);
  return {kind,text:coachPhrase(kind,seed,{actor})+(positional?' '+facts.text:''),arrows:positional?facts.arrows:[]};
 }
 return facts;
}

/** Opening guidance is tied to analyzed mistakes, not simply leaving a book line. */
export function reviewOpeningAdvice(game:Game,labels:readonly (Classification|null|undefined)[],view:Color,bookEnd:number):string|null{
 const own=game.moves.slice(0,20).map((move,i)=>({move,label:labels[i]})).filter(x=>x.move.color===view&&x.label!=null);
 if(own.length<3||own.filter(x=>x.label==='Mistake'||x.label==='Blunder'||x.label==='Miss').length<2)return null;
 return coachPhrase(bookEnd<10?'openingBook':'opening',game.startFen+game.moves.slice(0,20).map(m=>m.lan).join(''));
}
