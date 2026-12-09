import {describe,it,expect} from 'vitest';
import {Chess} from 'chess.js';
import {tacticalEvidence} from '../src/coaching/evidence';
import positions from './fixtures/coaching-positions.json';
describe('authored coaching position corpus',()=>{
 for(const p of positions)it(p.id,()=>{
  const board=new Chess(p.fen),move=board.move(p.move);
  expect(tacticalEvidence(move,{depth:16,cp:0,pv:p.pv})?.motif??null).toBe(p.motif);
 });
});
