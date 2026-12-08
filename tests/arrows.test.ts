import {describe,it,expect} from 'vitest';import {arrowPath} from '../src/arrows';
describe('engine arrow geometry',()=>{
 it('draws a knight move in two orthogonal segments',()=>{expect(arrowPath('g1f3',false,true)).toBe('M 6.5 7.5 L 6.5 5.5 L 5.76 5.5');expect(arrowPath('g1f3',true,true)).toBe('M 1.5 0.5 L 1.5 2.5 L 2.24 2.5')});
 it('keeps other moves straight',()=>{expect(arrowPath('e2e4',false,false)).toMatch(/^M [^L]+ L [^L]+$/)});
});
