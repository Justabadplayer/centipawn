import {describe,it,expect,vi} from 'vitest';
import {Chess} from 'chess.js';
import {parseGame,matchingEvaluations,comparableEvaluations,candidateEvaluation,classify,type Evaluation} from '../src/chess';
import {analyzeReview,evaluationKey,principalDepth,terminalEvaluation} from '../src/review/search';
import {evaluationGraphY,graphFill} from '../src/review/evaluationGraph';
import {gameAccuracy,moveAccuracy} from '../src/highlights';
import {criticalMoments} from '../src/review/criticalMoments';

const ev=(cp:number,depth=16):Evaluation=>({cp,depth,pv:['e2e4'],bestmove:'e2e4'});
describe('two-pass review',()=>{
 it('keeps all completed candidate evaluations and independently verifies every position',async()=>{
  const game=parseGame('1. e4 e5 2. Nf3 *'),results:Record<number,Evaluation>={},published:Record<number,Evaluation>[]=[];
  const search=vi.fn(async(fen:string,depth:number,_history?:{startFen:string,moves:string[]},multi=3)=>{
   const moves=new Chess(fen).moves({verbose:true}).slice(0,multi);
   const lines=moves.map((move,i)=>({depth,cp:10-i,pv:[move.lan]}));
   return {...lines[0],bestmove:moves[0].lan,lines};
  });
  const progress={cancelled:()=>false,selected:()=>2,status:vi.fn(),publish:(value:Record<number,Evaluation>)=>published.push(value)};
  await analyzeReview(game,16,results,{search},progress);
  expect(search.mock.calls.slice(0,4).map(c=>[c[1],c[3]])).toEqual(Array.from({length:4},()=>[16,3]));
  expect(search.mock.calls.slice(4).map(c=>[c[1],c[3]])).toEqual(Array.from({length:4},()=>[20,1]));
  expect(search.mock.calls[0][0]).toBe(game.positions[2]);
  expect(search.mock.calls[4][0]).toBe(game.positions[2]);
  expect(search.mock.calls[4][2]?.moves).toEqual(game.moves.slice(0,2).map(m=>m.lan));
  expect(Object.values(results).every(e=>e.depth===20&&e.fallback?.depth===16&&candidateEvaluation(e).lines?.length===3)).toBe(true);
  expect(published[4][2]?.depth).toBe(20);
  expect(matchingEvaluations(published[4][1],published[4][2])?.map(e=>e.depth)).toEqual([16,16]);
  await analyzeReview(game,16,results,{search},progress);
  expect(search).toHaveBeenCalledTimes(8);
 });
 it('does not publish cancelled search results',async()=>{
  const game=parseGame('1. e4 *');let cancelled=false;
  const results:Record<number,Evaluation>={};
  const search=vi.fn(async()=>{cancelled=true;return ev(20)});
  await analyzeReview(game,16,results,{search},{cancelled:()=>cancelled,selected:()=>0,status:vi.fn(),publish:vi.fn()});
  expect(results).toEqual({});expect(search).toHaveBeenCalledTimes(1);
 });
 it('uses distinct cache keys for both modes and preserves history',()=>{
  const fen=new Chess().fen();
  expect(evaluationKey(16,3,fen,[])).not.toBe(evaluationKey(16,1,fen,[]));
  expect(evaluationKey(16,3,fen,[])).not.toBe(evaluationKey(16,3,fen,['e2e4']));
  expect([principalDepth(12),principalDepth(16),principalDepth(20)]).toEqual([14,20,22]);
 });
 it('does not force decisive resignation or abandonment scores',()=>{
  const game=parseGame('1. e4 1-0');
  expect(terminalEvaluation(game.positions[1],20)).toBeUndefined();
  const mate=parseGame('1. f3 e5 2. g4 Qh4# 0-1');
  expect(terminalEvaluation(mate.positions[4],20)).toEqual({depth:20,cp:-10000,pv:[]});
 });
 it('falls back to an honest same-depth comparison while one position is being verified',()=>{
  const game=parseGame('1. e4 *');
  const a={...ev(0,20),fallback:ev(100)},b=ev(-400);
  expect(comparableEvaluations(a,b)).toBe(true);
  expect(classify(a,b,game.moves[0],false)).toBe('Blunder');
  expect(criticalMoments(game,{0:a,1:b})).toHaveLength(1);
  expect(gameAccuracy(game,{0:a,1:b},'w')).toBeCloseTo(moveAccuracy(a.fallback,b,'w')!,8);
  expect(gameAccuracy(game,{0:ev(0,20),1:b},'w')).toBeNull();
 });
 it('recognizes stronger preferred moves without blindly replacing the original candidate line',()=>{
  const raw={...ev(70,20),bestmove:'d2d4',pv:['d2d4'],fallback:{...ev(60),lines:[ev(60),ev(30)]}};
  expect(candidateEvaluation(raw).bestmove).toBe('e2e4');
  expect(raw.bestmove).toBe('d2d4');
 });
});
describe('graph and accuracy',()=>{
 it('shows decisive advantages, symmetry and forced mates without changing chart dimensions',()=>{
  expect(evaluationGraphY(ev(0))).toBe(15);
  expect(evaluationGraphY(ev(500))).toBeLessThan(3);
  expect(evaluationGraphY(ev(-500))).toBeGreaterThan(27);
  expect(evaluationGraphY(ev(200))+evaluationGraphY(ev(-200))).toBeCloseTo(30);
  expect(evaluationGraphY({depth:20,pv:[],mate:3})).toBe(0);
  expect(evaluationGraphY({depth:20,pv:[],mate:-3})).toBe(30);
  expect(graphFill({0:ev(0),2:ev(30),3:ev(100)},3)).toMatch(/^M 66\.666/);
 });
 it('penalizes major mistakes more than a plain average and keeps flawless play at 100',()=>{
  const game=parseGame('1. e4 e5 2. Nf3 Nc6 3. Bc4 *');
  const evals={0:ev(0),1:ev(0),2:ev(0),3:ev(-600),4:ev(0),5:ev(0)};
  const individual=[0,2,4].map(i=>moveAccuracy(evals[i as keyof typeof evals],evals[(i+1) as keyof typeof evals],'w')!);
  expect(gameAccuracy(game,evals,'w')).toBeLessThan(individual.reduce((a,b)=>a+b,0)/3);
  expect(gameAccuracy(game,Object.fromEntries(game.positions.map((_,i)=>[i,ev(0)])),'w')).toBeCloseTo(100,3);
 });
});
