import {describe,it,expect,vi} from 'vitest';
describe('optional evaluation storage',()=>{
 it('continues when IndexedDB is unavailable',async()=>{
  vi.stubGlobal('indexedDB',undefined);vi.resetModules();
  const cache=await import('../src/cache');
  await expect(cache.getEvaluation('missing')).resolves.toBeUndefined();
  await expect(cache.saveEvaluation('key',{depth:12,cp:0,pv:[]})).resolves.toBeUndefined();
  await expect(cache.clearCache()).resolves.toBeUndefined();
  vi.unstubAllGlobals();vi.resetModules();
 });
});
