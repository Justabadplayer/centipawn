import {describe,it,expect} from 'vitest';
import {parseEngineInfo} from '../src/engine';
import {isGreatMove,parseGame} from '../src/chess';
const e=(cp:number)=>({depth:18,cp,pv:['h1g2']});
describe('engine lines and critical decisions',()=>{
 it('parses ranked lines with scores from White’s perspective',()=>{const a=parseEngineInfo('info depth 18 multipv 2 score cp 75 nodes 100 pv e7e5 g1f3','b');expect(a?.rank).toBe(2);expect(a?.line.cp).toBe(-75);expect(a?.line.pv).toEqual(['e7e5','g1f3'])});
 it('ignores bounds, which are not exact scores',()=>expect(parseEngineInfo('info depth 18 multipv 1 score cp 50 lowerbound pv e2e4','w')).toBeNull());
 it('requires two same-depth candidates for the only-good-move heuristic',()=>{const move=parseGame('[SetUp "1"]\n[FEN "7k/8/8/8/8/8/P7/7K w - - 0 1"]\n\n1. a4 *').moves[0];const before={...e(0),bestmove:move.lan,lines:[{...e(0),pv:[move.lan]},e(-300)]};expect(isGreatMove(move,before,e(0))).toBe(true);expect(isGreatMove(move,{...before,lines:[e(0)]},e(0))).toBe(false);expect(isGreatMove(move,{...before,lines:[{...e(0),pv:[move.lan]},{...e(-300),depth:12}]},e(0))).toBe(false)});
});
describe('opening classification safety',()=>{
 it('does not call a known opening move book when evaluations show a major loss',async()=>{const {classify}=await import('../src/chess');const move=parseGame('1. e4 *').moves[0];expect(classify(e(200),e(-800),move)).toBe('Blunder')});
});

describe('great move safeguards',()=>{
 it('permits a consequential capture when independent engine results agree',()=>{
  const move=parseGame('[SetUp "1"]\n[FEN "7k/p7/8/8/8/8/8/R6K w - - 0 1"]\n\n1. Rxa7 *').moves[0];
  const before={...e(0),bestmove:move.lan,lines:[{...e(0),pv:[move.lan]},{...e(-400),pv:['h1g2']}]};
  expect(isGreatMove(move,before,e(0))).toBe(true);
  expect(isGreatMove(move,before,{...e(0),depth:16})).toBe(false);
  expect(isGreatMove(move,before,e(-500))).toBe(false);
 });
});

it('does not award Great when there is only one legal move',()=>{
 const move=parseGame('[SetUp "1"]\n[FEN "8/8/8/8/8/8/5k2/6rK w - - 0 1"]\n\n1. Kh2 *').moves[0];
 const before={...e(0),bestmove:move.lan,lines:[{...e(0),pv:[move.lan]},{...e(-400),pv:['h1g1']}]};
 expect(isGreatMove(move,before,e(0))).toBe(false);
});
