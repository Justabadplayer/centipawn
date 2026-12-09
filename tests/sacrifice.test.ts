import {describe,it,expect} from 'vitest';
import {parseGame} from '../src/chess';
import {isVerifiedSacrifice} from '../src/sacrifice';
import {coachText} from '../src/coach';
const opening=parseGame('1. e4 e5 2. Nf3 *');
describe('conservative sacrifice verification',()=>{
 it('never labels shallow or non-engine moves as verified sacrifices',()=>{const m=opening.moves[2];expect(isVerifiedSacrifice(m,{depth:12,cp:0,pv:[],bestmove:m.lan},{depth:12,cp:0,pv:['e7e5']})).toBe(false);expect(isVerifiedSacrifice(m,{depth:20,cp:0,pv:[],bestmove:'b1c3'},{depth:20,cp:0,pv:[]})).toBe(false)});
 it('never treats a routine capture as a piece sacrifice',()=>{const m=parseGame('1. e4 d5 2. exd5 *').moves[2];expect(isVerifiedSacrifice(m,{depth:20,cp:0,pv:[],bestmove:m.lan},{depth:20,cp:0,pv:['d8d5','b1c3','d5e6','g1e2']})).toBe(false)});
 it('does not hallucinate an invalid continuation in coaching',()=>{const m=opening.moves[0];const t=coachText(m,'Blunder',{depth:16,cp:100,pv:['e2e4']},{depth:16,cp:-400,pv:['a1a8']});expect(t).not.toContain('capturing')});
});

describe('capturing sacrifice candidates',()=>{
 it('can recognize a capture followed by a legal material sacrifice in a supported line',()=>{
  const m=parseGame('[SetUp "1"]\n[FEN "4k1r1/6pR/8/8/8/8/8/4K3 w - - 0 1"]\n\n1. Rxg7 *').moves[0];
  const before={depth:20,cp:0,pv:[m.lan],bestmove:m.lan};
  const after={depth:20,cp:0,pv:['g8g7','e1f2','e8f8','f2f3','f8e7']};
  expect(isVerifiedSacrifice(m,before,after)).toBe(true);
  expect(isVerifiedSacrifice(m,before,{...after,depth:18})).toBe(false);
  expect(isVerifiedSacrifice(m,before,{...after,pv:['g8g1']})).toBe(false);
 });
});
