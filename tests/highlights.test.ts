import {describe,it,expect} from 'vitest';
import {parseGame,type Evaluation} from '../src/chess';
import {gameAccuracy,classificationCount} from '../src/highlights';
const e=(cp:number):Evaluation=>({cp,depth:16,pv:[]});
describe('original-game statistics',()=>{
 const game=parseGame('1. e4 e5 2. Nf3 Nc6 *');
 it('withholds accuracy until that player’s moves have all been evaluated',()=>{expect(gameAccuracy(game,{0:e(0),1:e(10)},'w')).toBeNull();expect(gameAccuracy(game,{},'b')).toBeNull()});
 it('calculates loss from each mover’s perspective and bounds the result',()=>{const values={0:e(0),1:e(-200),2:e(0),3:e(-200),4:e(0)};expect(gameAccuracy(game,values,'w')).toBeLessThan(100);expect(gameAccuracy(game,values,'b')).toBeLessThan(100);expect(gameAccuracy(game,values,'w')).toBeGreaterThanOrEqual(0)});
 it('counts each side separately and ignores unfinished moves',()=>{const m=['Best','Mistake',null,'Best'] as const;expect(classificationCount(game,[...m],'w','Best')).toBe(1);expect(classificationCount(game,[...m],'b','Best')).toBe(1);expect(classificationCount(game,[...m],'w','Mistake')).toBe(0)});
 it('withholds accuracy for a side without a move',()=>{expect(gameAccuracy(parseGame('1. e4 *'),{0:e(0),1:e(0)},'b')).toBeNull()});
});
