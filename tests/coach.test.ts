import {describe,it,expect} from 'vitest';
import {Chess} from 'chess.js';
import {coachText} from '../src/coach';
import {parseGame,type Evaluation} from '../src/chess';
const evaluation=(pv:string[],cp=0):Evaluation=>({depth:16,cp,pv});

describe('evidence-based mistake coaching',()=>{
 it('identifies the captured piece and square when no legal immediate recapture exists',()=>{
  const move=parseGame('1. e4 d5 2. exd5 *').moves[2];
  const text=coachText(move,'Mistake',evaluation(['g1f3']),evaluation(['d8d5','g1f3']));
  expect(text).toContain('Qxd5');expect(text).toContain('pawn on d5');expect(text).toContain('no immediate legal recapture');expect(text).toContain('Nf3');
 });
 it('does not call a defended capture a free piece',()=>{
  const move=parseGame('1. e4 d5 2. Nc3 *').moves[2];
  const text=coachText(move,'Mistake',evaluation(['e4d5']),evaluation(['d5e4','c3e4']));
  expect(text).toContain('pawn on e4');expect(text).toContain('Nxe4, recapturing');expect(text).not.toContain('hanging');
 });
 it('explains a legal immediate checkmate and the best alternative',()=>{
  const move=parseGame('1. f3 e5 2. g4 *').moves[2];
  const text=coachText(move,'Blunder',evaluation(['e2e4']),{depth:16,mate:-1,pv:['d8h4']});
  expect(text).toContain('Qh4#');expect(text).toContain('checkmate');expect(text).toContain('e4');
 });
 it('never invents a tactical explanation for missing or illegal PVs',()=>{
  const move=parseGame('1. e4 e5 2. Nf3 *').moves[2];
  for(const pv of [[],['d8h4'],['invalid']]){const text=coachText(move,'Mistake',undefined,evaluation(pv));expect(text).toContain('does not show a clear tactical reason');expect(text).not.toContain('hanging')}
 });
 it('identifies the square of a pawn captured en passant',()=>{
  const board=new Chess('7k/8/8/8/3p4/8/4P3/7K w - - 0 1');const move=board.move('e4');
  const text=coachText(move,'Mistake',undefined,evaluation(['d4e3']));expect(text).toContain('pawn on e4');expect(text).toContain('dxe3');
 });
 it('does not suggest the played move as its own alternative',()=>{const move=parseGame('1. e4 *').moves[0];expect(coachText(move,'Mistake',evaluation(['e2e4']))).not.toContain('preferred e4')});
 it('does not change non-mistake coaching',()=>{const move=parseGame('1. e4 *').moves[0];expect(coachText(move,'Best')).toContain('preferred move')});
 it('explains an available capture in the preferred line without claiming a forced win',()=>{
  const move=parseGame('1. e4 d5 2. exd5 b6 *').moves[3];
  const text=coachText(move,'Mistake',evaluation(['d8d5']));
  expect(text).toContain('Qxd5, capturing the opponent\'s pawn on d5');expect(text).not.toMatch(/wins material|free pawn/);
 });
 it('identifies an immediate missed checkmate from the legal preferred line',()=>{
  const move=parseGame('1. f3 e5 2. g4 a6 *').moves[3];
  expect(coachText(move,'Miss',{depth:16,mate:-1,pv:['d8h4']},evaluation([],0))).toContain('Qh4# would have delivered checkmate');
 });
 it('does not claim a lost mate when the mate was for the opponent or depths differ',()=>{
  const move=parseGame('1. e4 *').moves[0];
  expect(coachText(move,'Miss',{depth:16,mate:-2,pv:[]},{depth:16,cp:0,pv:[]})).not.toContain('forced mate');
  expect(coachText(move,'Miss',{depth:16,mate:2,pv:[]},{depth:12,cp:0,pv:[]})).not.toContain('forced mate');
 });
 it('reports the captured pawn square for a played en passant move',()=>{
  const board=new Chess('7k/8/8/8/3p4/8/4P3/7K w - - 0 1');board.move('e4');
  expect(coachText(board.move('dxe3'),'Good')).toContain('pawn on e4');
 });
});

it('explains a conditional capture in a legal preferred continuation',()=>{
 const move=parseGame('1. e4 d5 2. exd5 b6 *').moves[3];
 const text=coachText(move,'Mistake',evaluation(['g8f6','g1f3','f6d5']));
 expect(text).toContain('One possible continuation');expect(text).toContain('pawn on d5');
});
