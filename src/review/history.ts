import {comparableEvaluations,type Classification, type Evaluation, type Game} from '../chess';
import {tacticalEvidence, type CoachingEvidence} from '../coaching/evidence';

export type Observation={motif:CoachingEvidence['motif']; index:number};
export type SavedReview={id:string; player:string; color:'w'|'b'; pgn:string; observations:Observation[]; practice:number[]; schedule?:Record<number,{due:number; successes:number}>; savedAt:number};
export type Pattern={motif:Observation['motif']; games:number; examples:{review:SavedReview;index:number}[]};
const key='centipawn-saved-reviews-v1';

/** One explicitly selected player and only matching-depth, completed observations. */
export function makeReview(game:Game,evals:Record<number,Evaluation>,labels:(Classification|null)[],color:'w'|'b',player:string,now=Date.now()):SavedReview {
 const name=player.trim().toLowerCase();
 const id=JSON.stringify([name,game.startFen,game.moves.map(m=>m.lan)]);
 const observations:Observation[]=[],practice:number[]=[];
 game.moves.forEach((move,index)=>{
  const before=evals[index],after=evals[index+1];
  if(move.color!==color||!before||before.depth<12||!comparableEvaluations(before,after)||!['Mistake','Miss','Blunder'].includes(labels[index]??''))return;
  practice.push(index);
  const evidence=tacticalEvidence(move,after);
  if(evidence && evidence.motif!=='checkmate')observations.push({motif:evidence.motif,index});
 });
 return {id,player:name,color,pgn:game.pgn,observations,practice,savedAt:now};
}

export function patternsFor(reviews:SavedReview[],player:string):Pattern[]{
 const groups=new Map<Observation['motif'],Pattern>();
 for(const review of reviews.filter(r=>r.player===player.trim().toLowerCase())){
  const seen=new Set<Observation['motif']>();
  for(const observation of review.observations){
   let group=groups.get(observation.motif);
   if(!group){group={motif:observation.motif,games:0,examples:[]};groups.set(observation.motif,group)}
   if(!seen.has(observation.motif)){group.games++;seen.add(observation.motif)}
   group.examples.push({review,index:observation.index});
  }
 }
 return [...groups.values()].filter(g=>g.games>=2).sort((a,b)=>b.games-a.games);
}
export function readReviews():SavedReview[]{
 try{const value=JSON.parse(localStorage.getItem(key)??'[]');return Array.isArray(value)?value.filter(r=>r&&typeof r.id==='string'&&typeof r.player==='string'&&typeof r.pgn==='string'&&Array.isArray(r.observations)&&Array.isArray(r.practice)):[]}catch{return []}
}
export function writeReviews(reviews:SavedReview[]):boolean{
 try{localStorage.setItem(key,JSON.stringify(reviews.slice(-100)));return true}catch{return false}
}
export function upsertReview(reviews:SavedReview[],review:SavedReview):SavedReview[]{
 const old=reviews.find(r=>r.id===review.id);
 return [...reviews.filter(r=>r.id!==review.id),{...review,schedule:old?.schedule??{}}].slice(-100);
}
/** A simple local schedule; it is a reminder, not a measure of mastery. */
export function recordPractice(review:SavedReview,index:number,success:boolean,now=Date.now()):SavedReview{
 if(!review.practice.includes(index))return review;
 const successes=success?(review.schedule?.[index]?.successes??0)+1:0;
 const days=success?Math.min(30,2**(successes-1)):1;
 return {...review,schedule:{...review.schedule,[index]:{successes,due:now+days*86400000}}};
}

