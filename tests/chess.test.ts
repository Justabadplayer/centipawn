import { describe, it, expect } from 'vitest';
import {Chess} from 'chess.js';
import {parseGame, classify, formatEval, formatUci, moveInFen, comparableEvaluations} from '../src/chess';

describe('PGN parsing and navigation',()=>{
 it('retains the starting position, players and every game position',()=>{const g=parseGame('[White "Alice"]\n[Black "Bob"]\n\n1. e4 e5 2. Nf3 Nc6 *');expect(g.headers.White).toBe('Alice');expect(g.positions).toHaveLength(5);expect(new Chess(g.positions[4]).get('c6')?.type).toBe('n');});
 it('supports a custom initial position and promotion',()=>{const g=parseGame('[SetUp "1"]\n[FEN "7k/P7/8/8/8/8/8/7K w - - 0 1"]\n\n1. a8=Q+ *');expect(g.moves[0].promotion).toBe('q');expect(g.startFen.startsWith('7k/P7')).toBe(true)});
 it('keeps clock comments parseable and rejects illegal games',()=>{expect(parseGame('1. e4 {[%clk 0:04:59]} e5 *').moves.length).toBe(2);expect(()=>parseGame('1. e5 *')).toThrow();});
 it('rejects illegal alternative moves',()=>{const c=new Chess();expect(moveInFen(c.fen(),'e2','e5')).toBeNull();expect(moveInFen(c.fen(),'e2','e4')?.san).toBe('e4')});
});
describe('evaluation and move quality',()=>{
 it('uses the moving player perspective for White and Black',()=>{const g=parseGame('[SetUp "1"]\n[FEN "7k/8/8/8/8/8/P7/7K w - - 0 1"]\n\n1. a4 Kh7 *');expect(classify({cp:100,depth:16,pv:[]},{cp:-400,depth:16,pv:[]},g.moves[0])).toBe('Blunder');expect(classify({cp:-100,depth:16,pv:[]},{cp:400,depth:16,pv:[]},g.moves[1])).toBe('Blunder')});
 it('recognizes the engine preferred move',()=>{const m=parseGame('[SetUp "1"]\n[FEN "7k/8/8/8/8/8/P7/7K w - - 0 1"]\n\n1. a4 *').moves[0];expect(classify({cp:30,depth:16,pv:[],bestmove:'a2a4'},{cp:28,depth:16,pv:[]},m)).toBe('Best')});
 it('formats scores and legal continuation moves',()=>{expect(formatEval({depth:16,pv:[],mate:-3})).toBe('-M3');expect(formatUci(new Chess().fen(),['e2e4','e7e5','g1f3'])).toBe('e4 e5 Nf3')});
});

describe('coaching facts',()=>{
 it('describes verified checkmate without inventing a tactic',async()=>{const {coachText}=await import('../src/coach');const game=parseGame('1. f3 e5 2. g4 Qh4# 0-1');expect(coachText(game.moves[3])).toContain('checkmate')});
 it('extracts clock times from move comments',()=>{const game=parseGame('1. e4 {[%clk 0:04:59]} e5 {[%clk 0:04:58]} *');expect(game.clocks[1]).toBe('0:04:59');expect(game.clocks[2]).toBe('0:04:58')});
});

describe('contradictory engine results',()=>{
 it('does not call the engine move Best when its resulting position loses substantially',()=>{
  const move=parseGame('1. e4 *').moves[0];
  expect(classify({cp:100,depth:16,pv:['e2e4'],bestmove:'e2e4'},{cp:-700,depth:16,pv:[]},move,false)).toBe('Blunder');
 });
});

it('requires same-depth completed scores before comparing moves',()=>{
 const evalAt=(depth:number,cp?:number)=>({depth,cp,pv:[]});
 expect(comparableEvaluations(evalAt(16,0),evalAt(16,10))).toBe(true);
 expect(comparableEvaluations(evalAt(16,0),evalAt(12,10))).toBe(false);
 expect(comparableEvaluations(evalAt(16),evalAt(16,10))).toBe(false);
 expect(comparableEvaluations(undefined,evalAt(16,10))).toBe(false);
});
