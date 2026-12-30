import {describe,it,expect} from 'vitest';
import {Chess} from 'chess.js';
import {legalReviewLine,preferredReviewLine,moveNumber} from '../src/review/alternative';
describe('compact alternative line',()=>{
 it('replays the legal SAN prefix with exact move numbers and board positions',()=>{
  const start=new Chess(),line=legalReviewLine(start.fen(),['e2e4','e7e5','g1f3','b8c6','h8h1']);
  expect(line.map(m=>[moveNumber(m),m.san])).toEqual([['1.','e4'],['1…','e5'],['2.','Nf3'],['2…','Nc6']]);
  start.move('e4');start.move('e5');start.move('Nf3');expect(line[2].after).toBe(start.fen());
 });
 it('uses the fullmove count and color in custom FENs',()=>{
  const line=legalReviewLine('4k3/8/8/8/8/8/7p/4K3 b - - 0 23',['h2h1q','e1f2']);
  expect(line.map(m=>[moveNumber(m),m.san])).toEqual([['23…','h1=Q+'],['24.','Kf2']]);
 });
 it('does not display unrelated PV as the best line',()=>{
  const move=new Chess().move('f3');
  expect(preferredReviewLine(move,{depth:16,bestmove:'e2e4',pv:['d2d4','d7d5'],cp:10}).map(m=>m.san)).toEqual(['e4']);
 });
});
