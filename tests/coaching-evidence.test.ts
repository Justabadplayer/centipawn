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
