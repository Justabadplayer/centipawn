import {describe,it,expect} from 'vitest';
import {parseGame} from '../src/chess';
import {criticalMoments} from '../src/review/criticalMoments';
const e=(cp:number,depth=16)=>({cp,depth,pv:[]});
describe('critical moments',()=>{
 it('ranks evaluation losses from each player perspective',()=>{
  const game=parseGame('1. e4 e5 2. Nf3 Nc6 *');
  const found=criticalMoments(game,{0:e(0),1:e(-300),2:e(100),3:e(80),4:e(80)});
  expect(found.map(x=>x.index)).toEqual([1,0]);
 });
 it('does not invent moments from missing or unequal-depth results',()=>{
  const game=parseGame('1. e4 e5 *');
  expect(criticalMoments(game,{0:e(0),1:e(-300,12)})).toEqual([]);
 });
});
