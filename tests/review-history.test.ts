import {describe,it,expect} from 'vitest';
import {parseGame} from '../src/chess';
import {makeReview,patternsFor,upsertReview,recordPractice,type SavedReview} from '../src/review/history';

describe('personal review history',()=>{
 it('saves only the selected side with complete, matching-depth results',()=>{
  const game=parseGame('1. e4 d5 2. exd5 *');
  const evals={0:{depth:16,cp:0,pv:['d2d4']},1:{depth:16,cp:0,pv:['d7d5']},2:{depth:12,cp:0,pv:['e4d5']},3:{depth:16,cp:0,pv:['d8d5']}};
  const saved=makeReview(game,evals,['Mistake','Mistake','Mistake'],'w','Chess.com:Alice',100);
  expect(saved.player).toBe('chess.com:alice');expect(saved.practice).toEqual([0]);
 });
 it('counts distinct games and does not combine players',()=>{
  const sample=(id:string,player:string):SavedReview=>({id,player,color:'w',pgn:'1. e4 *',practice:[],savedAt:1,observations:[{motif:'lost-defender',index:0},{motif:'lost-defender',index:2}]});
  const a=sample('1','alice'),b=sample('2','alice'),c=sample('3','bob');
  expect(patternsFor([a,c],'alice')).toEqual([]);
  expect(patternsFor([a,b,c],'alice')[0].games).toBe(2);
  expect(upsertReview([a,b],{...a,savedAt:3})).toHaveLength(2);
 });
});

it('schedules practice only for stored positions and keeps the schedule on re-save',()=>{
 const review:SavedReview={id:'1',player:'alice',color:'w',pgn:'1. e4 *',practice:[0],observations:[],savedAt:1};
 expect(recordPractice(review,3,true,100)).toBe(review);
 const first=recordPractice(review,0,true,100);expect(first.schedule?.[0]).toEqual({successes:1,due:86400100});
 const second=recordPractice(first,0,true,100);expect(second.schedule?.[0]).toEqual({successes:2,due:172800100});
 expect(recordPractice(second,0,false,100).schedule?.[0]).toEqual({successes:0,due:86400100});
 expect(upsertReview([first],review)[0].schedule).toEqual(first.schedule);
});
