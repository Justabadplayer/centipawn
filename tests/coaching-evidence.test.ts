import {describe,it,expect} from 'vitest';
import {Chess} from 'chess.js';
import {tacticalEvidence} from '../src/coaching/evidence';
import {coachText} from '../src/coach';
const evaluation=(pv:string[])=>({depth:16,cp:-300,pv});
describe('causal coaching evidence',()=>{
 it('identifies a defender that could legally recapture before moving away',()=>{
  const c=new Chess('4k3/8/5b2/6N1/8/8/3Q4/4K3 w - - 0 1');const m=c.move('Qd1');
  const evidence=tacticalEvidence(m,evaluation(['f6g5']));
  expect(evidence?.motif).toBe('lost-defender');expect(evidence?.target).toBe('g5');expect(evidence?.defender).toBe('d2');
  expect(coachText(m,'Blunder',undefined,evaluation(['f6g5']))).toContain('removes a legal recapture');
 });
 it('does not report a lost defender if the moved piece never defended the target',()=>{
  const c=new Chess('4k3/8/5b2/6N1/8/8/Q7/4K3 w - - 0 1');const m=c.move('Qa3');
  expect(tacticalEvidence(m,evaluation(['f6g5']))?.motif).toBe('unrecaptured-capture');
 });
 it('withholds the hanging claim when an immediate legal recapture exists',()=>{
  const c=new Chess('4k3/8/5b2/6N1/8/8/3Q4/4K3 w - - 0 1');const m=c.move('Qe2');
  expect(tacticalEvidence(m,evaluation(['f6g5']))).toBeUndefined();
 });
 it('rejects illegal continuations',()=>{
  const c=new Chess('4k3/8/5b2/6N1/8/8/3Q4/4K3 w - - 0 1');const m=c.move('Qd1');
  expect(tacticalEvidence(m,evaluation(['f6f1']))).toBeUndefined();
 });
});

describe('checking fork evidence',()=>{
 it('explains a checking fork demonstrated by a legal continuation',()=>{
  const c=new Chess('k7/8/8/6n1/8/8/P2Q4/4K3 w - - 0 1');const m=c.move('a3');
  const e=tacticalEvidence(m,evaluation(['g5f3','e1f1','f3d2']));
  expect(e?.motif).toBe('checking-fork');expect(e?.target).toBe('d2');expect(e?.text).toContain('queen on d2');
 });
 it('does not claim a fork when the continuation does not capture the second target',()=>{
  const c=new Chess('k7/8/8/6n1/8/8/P2Q4/4K3 w - - 0 1');const m=c.move('a3');
  expect(tacticalEvidence(m,evaluation(['g5f3','e1f1','a8b8']))).toBeUndefined();
 });
});

describe('double attacks',()=>{
 it('describes two legal threats and a realized capture as a conditional line',()=>{
  const c=new Chess('7k/8/8/2n5/8/8/3Q3P/R6K w - - 0 1');const m=c.move('h3');
  const e=tacticalEvidence(m,evaluation(['c5b3','d2d1','b3a1']));
  expect(e?.motif).toBe('double-attack');expect(e?.text).toContain('rook on a1');expect(e?.text).toContain('queen on d2');expect(e?.text).toContain('One Stockfish line');
 });
 it('does not assert a double attack when the continuation is illegal',()=>{
  const c=new Chess('7k/8/8/2n5/8/8/3Q3P/R6K w - - 0 1');const m=c.move('h3');
  expect(tacticalEvidence(m,evaluation(['c5b3','d2d1','b3h8']))).toBeUndefined();
 });
});

describe('absolute pins',()=>{
 it('identifies a single pinned blocker captured in the legal engine line',()=>{
  const c=new Chess('r6k/8/8/8/8/8/P3N2P/4K3 w - - 0 1');const m=c.move('a3');
  const evidence=tacticalEvidence(m,evaluation(['a8e8','h2h3','e8e2']));
  expect(evidence?.motif).toBe('absolute-pin');expect(evidence?.text).toContain('knight on e2');
 });
 it('does not claim a pin when another piece blocks the ray',()=>{
  const c=new Chess('r6k/8/8/8/4P3/8/P3N2P/4K3 w - - 0 1');const m=c.move('a3');
  expect(tacticalEvidence(m,evaluation(['a8e8','h2h3','e8e4']))?.motif).not.toBe('absolute-pin');
 });
});

it('does not claim a capture without an immediate recapture necessarily wins material',()=>{
 const c=new Chess('4k3/8/5b2/6N1/8/8/3Q4/4K3 w - - 0 1');const m=c.move('Qd1');
 const text=tacticalEvidence(m,evaluation(['f6g5']))?.text??'';
 expect(text).toContain('no immediate legal recapture');expect(text).not.toMatch(/wins|forced material/);
});

describe('discovered attack evidence',()=>{
 it('reports a slider uncovered by the opponent only when a legal line captures the same target',()=>{
  const board=new Chess('k7/8/8/2b5/3p4/8/P4Q1P/7K w - - 0 1');const move=board.move('a3');
  const evidence=tacticalEvidence(move,evaluation(['d4d3','h2h3','c5f2']));
  expect(evidence?.motif).toBe('discovered-attack');expect(evidence?.text).toContain('queen on f2');expect(evidence?.text).toContain('One Stockfish line');
 });
 it('does not label an illegal or unrelated continuation as a discovered attack',()=>{
  const board=new Chess('k7/8/8/2b5/3p4/8/P4Q1P/7K w - - 0 1');const move=board.move('a3');
  expect(tacticalEvidence(move,evaluation(['d4d3','h2h3','c5g1']))?.motif).not.toBe('discovered-attack');
 });
});
