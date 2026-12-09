import {describe,it,expect} from 'vitest';
import {parseGame,type Game} from '../src/chess';
import {gameSummary} from '../src/review/summary';
const original=parseGame('[SetUp "1"]\n[FEN "4k3/8/5b2/6N1/8/8/3Q4/4K3 w - - 0 1"]\n\n1. Qd1 *');
const e={depth:16,cp:-300,pv:['f6g5']};
describe('evidence-backed game summaries',()=>{
 it('withholds conclusions from a single example',()=>expect(gameSummary(original,{1:e},['Mistake'])).toEqual([]));
 it('counts only reviewed move-level evidence',()=>{
  const game={...original,moves:[original.moves[0],original.moves[0]]} as Game;
  expect(gameSummary(game,{1:e,2:e},['Mistake','Blunder'])[0]).toContain('2 reviewed lines');
  expect(gameSummary(game,{1:e,2:e},['Mistake','Best'])).toEqual([]);
 });
});
