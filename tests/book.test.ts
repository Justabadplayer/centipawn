import {describe,it,expect} from 'vitest';
import {parseGame,classify} from '../src/chess';
import {isBookMove} from '../src/openings/book';
const ev=(cp:number)=>({cp,depth:16,pv:[]});
describe('opening and missed-mate classification',()=>{
 it('recognizes verified opening position and move membership',()=>{const g=parseGame('1. e4 e5 2. Nf3 Nc6 *');expect(g.moves.every(isBookMove)).toBe(true);expect(classify(ev(20),ev(20),g.moves[0])).toBe('Book')});
 it('does not automatically classify moves in arbitrary positions as book',()=>{const g=parseGame('[SetUp "1"]\n[FEN "7k/8/8/8/8/8/P7/7K w - - 0 1"]\n\n1. a4 *');expect(isBookMove(g.moves[0])).toBe(false)});
 it('marks a missed forced mate only when a favorable mate becomes a non-winning result',()=>{const g=parseGame('[SetUp "1"]\n[FEN "7k/8/8/8/8/8/P7/7K w - - 0 1"]\n\n1. a4 *');const before={mate:2,depth:16,pv:['h1g2'],bestmove:'h1g2'};expect(classify(before,ev(0),g.moves[0])).toBe('Miss');expect(classify(before,{mate:3,depth:16,pv:[]},g.moves[0])).not.toBe('Miss')});
});

describe('missed mate reliability',()=>{
 it('recognizes a missed mate even when a large non-mating advantage remains',()=>{
  const m=parseGame('[SetUp "1"]\n[FEN "7k/8/8/8/8/8/P7/7K w - - 0 1"]\n\n1. a4 *').moves[0];
  const before={mate:2,depth:16,pv:['h1g2'],bestmove:'h1g2'};
  expect(classify(before,{cp:500,depth:16,pv:[]},m,false)).toBe('Miss');
  expect(classify(before,{cp:0,depth:12,pv:[]},m,false)).not.toBe('Miss');
 });
});
