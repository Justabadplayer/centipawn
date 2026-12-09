import {describe,it,expect} from 'vitest';
import {retryAssessment} from '../src/review/retry';
const e=(cp:number,depth=16)=>({cp,depth,pv:[]});
describe('retry comparisons',()=>{
 it('allows alternatives close to the reference for either side',()=>{
  expect(retryAssessment(e(0),e(-20),'w')).toBe('comparable');
  expect(retryAssessment(e(0),e(20),'b')).toBe('comparable');
 });
 it('reports substantially weaker moves from the correct perspective',()=>{
  expect(retryAssessment(e(0),e(-300),'w')).toBe('lower');
  expect(retryAssessment(e(0),e(300),'b')).toBe('lower');
 });
 it('does not judge missing, shallow or unmatched searches',()=>{
  expect(retryAssessment(undefined,e(0),'w')).toBe('pending');
  expect(retryAssessment(e(0,12),e(0,16),'w')).toBe('uncertain');
  expect(retryAssessment(e(0,8),e(0,8),'w')).toBe('uncertain');
 });
});
