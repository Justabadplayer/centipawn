import {describe,it,expect} from 'vitest';
import {Chess} from 'chess.js';
import {reviewCoach,reviewOpeningAdvice} from '../src/coaching/review';
import {COACH_PHRASES,coachPhrase} from '../src/coaching/phrases';
import {COACH_COLORS} from '../src/coaching/boardCoach';
import {parseGame,type Evaluation} from '../src/chess';
const ev=(pv:string[]=[],cp=0):Evaluation=>({depth:16,pv,cp});
const position=(fen:string,san:string)=>new Chess(fen).move(san);
describe('modular Centipawn coach',()=>{
 it('uses over 100 distinct deterministic templates',()=>{
  expect(new Set(Object.values(COACH_PHRASES).flat()).size).toBeGreaterThanOrEqual(100);
  const samples=Array.from({length:16},(_,i)=>coachPhrase('best',String(i),{actor:'You'}));expect(new Set(samples).size).toBeGreaterThan(1);expect(samples[0]).toBe(coachPhrase('best','0',{actor:'You'}));
 });
 it('recognizes a double attack and a verified defender on the current board',()=>{
  const move=position('4k3/8/8/8/8/1q3r2/8/1N2K3 w - - 0 1','Nd2');
  const coach=reviewCoach(move,'Best',ev(['b1d2']),ev(),'w');
  expect(coach.kind).toBe('fork');expect(coach.text).toContain('b3');expect(coach.text).toContain('f3');
  expect(coach.arrows.filter(a=>a.color===COACH_COLORS.attack).map(a=>a.endSquare).sort()).toEqual(['b3','f3']);
  expect(coach.arrows).toContainEqual({startSquare:'e1',endSquare:'d2',color:COACH_COLORS.defense});
 });
 it('does not claim a pinned knight has legal attacks',()=>{
  const move=position('4r1k1/8/8/8/3q1r2/8/8/2N1K3 w - - 0 1','Ne2');
  expect(reviewCoach(move,'Good',ev(),ev(),'w').arrows).toEqual([]);
 });
 it('recognizes a discovered attack on the actual board',()=>{
  const move=position('6k1/8/8/4r3/8/2N5/1B6/6K1 w - - 0 1','Nd1');
  expect(reviewCoach(move,'Good',ev(),ev(),'w').arrows).toContainEqual({startSquare:'b2',endSquare:'e5',color:COACH_COLORS.attack});
 });
 it('recognizes a defended piece and draws the real defender arrow',()=>{
  const move=position('3r2k1/8/8/8/3N4/8/8/2B3K1 w - - 0 1','Be3');
  expect(reviewCoach(move,'Good',ev(),ev(),'w').arrows).toEqual([{startSquare:'e3',endSquare:'d4',color:COACH_COLORS.defense}]);
 });
 it('recognizes a hanging piece from the viewer perspective',()=>{
  const move=position('4k3/8/8/8/1p6/8/8/1N2K3 w - - 0 1','Na3');
  expect(reviewCoach(move,'Blunder',ev(['b1c3']),ev(['b4a3']),'w').kind).toBe('hangingOwn');
  const opp=reviewCoach(move,'Blunder',ev(['b1c3']),ev(['b4a3']),'b');
  expect(opp.kind).toBe('hangingOpp');expect(opp.arrows).toEqual([{startSquare:'b4',endSquare:'a3',color:COACH_COLORS.threat}]);
 });
 it('shows only the first legal threat when a future fork is evidenced',()=>{
  const move=position('k7/8/8/6n1/8/8/P2Q4/4K3 w - - 0 1','a3');
  const result=reviewCoach(move,'Blunder',ev(['d2d1']),ev(['g5f3','e1f1','f3d2']),'w');
  expect(result.evidence?.motif).toBe('checking-fork');expect(result.text).toContain('queen on d2');
  expect(result.arrows).toEqual([{startSquare:'g5',endSquare:'f3',color:COACH_COLORS.threat}]);
 });
 it('uses correct mate perspective and actual legal reply',()=>{
  const game=parseGame('1. f3 e5 2. g4 *');const move=game.moves[2];
  const after={depth:16,mate:-1,pv:['d8h4']};
  expect(reviewCoach(move,'Blunder',ev(['e2e4']),after,'w',game.moves.slice(0,2)).kind).toBe('mateOpp');
  const other=reviewCoach(move,'Blunder',ev(['e2e4']),after,'b',game.moves.slice(0,2));
  expect(other.kind).toBe('mateOwn');expect(other.arrows).toContainEqual({startSquare:'d8',endSquare:'h4',color:COACH_COLORS.threat});
 });
 it('keeps unmatched-depth ratings provisional',()=>{
  const move=parseGame('1. a3 *').moves[0];
  expect(reviewCoach(move,'Best',ev(['a2a3']),{depth:12,cp:0,pv:[]},'w').kind).toBe('unknown');
 });
 it('gives opening tips only for repeated analyzed mistakes, not simply leaving book',()=>{
  const game=parseGame('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 *');
  expect(reviewOpeningAdvice(game,['Book','Book','Good','Good','Good','Good'],'w',2)).toBeNull();
  expect(reviewOpeningAdvice(game,['Mistake','Good','Blunder','Good','Good','Good'],'w',2)).toMatch(/opening|book/i);
  expect(reviewOpeningAdvice(game,['Mistake','Good','Blunder','Good','Good','Good'],'b',2)).toBeNull();
 });
});
