import {afterEach,describe,expect,it,vi} from 'vitest';
import {Engine} from '../src/engine';
class MockWorker {
 static latest:MockWorker;
 onmessage:((event:MessageEvent)=>void)|null=null;
 onerror:(()=>void)|null=null;
 messages:string[]=[];stopped=false;
 constructor(){MockWorker.latest=this}
 postMessage(message:string){this.messages.push(message)}
 terminate(){this.stopped=true}
 send(data:string){this.onmessage?.({data} as MessageEvent)}
}
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});
describe('engine worker lifecycle',()=>{
 it('rejects a search cancelled while the worker is starting',async()=>{
  vi.stubGlobal('Worker',MockWorker);const engine=new Engine();const pending=engine.search('8/8/8/8/8/8/8/8 w - - 0 1',12);
  engine.terminate();await expect(pending).rejects.toThrow('cancelled');expect(MockWorker.latest.stopped).toBe(true);
 });
 it('rejects an active search after worker failure',async()=>{
  vi.stubGlobal('Worker',MockWorker);const engine=new Engine();const worker=MockWorker.latest;worker.send('uciok');
  const pending=engine.search('8/8/8/8/8/8/8/8 w - - 0 1',12);await Promise.resolve();worker.onerror?.();
  await expect(pending).rejects.toThrow('Unable to load');expect(worker.stopped).toBe(true);
 });
 it('times out and terminates a worker that never initializes',async()=>{
  vi.useFakeTimers();vi.stubGlobal('Worker',MockWorker);const engine=new Engine();const pending=engine.search('8/8/8/8/8/8/8/8 w - - 0 1',12);
  const rejection=expect(pending).rejects.toThrow('failed to initialize');await vi.advanceTimersByTimeAsync(20000);await rejection;expect(MockWorker.latest.stopped).toBe(true);
 });
});

describe('search configuration',()=>{
 it('requests a single line when specified and preserves the default three-line search',async()=>{
  vi.stubGlobal('Worker',MockWorker);const engine=new Engine();const worker=MockWorker.latest;worker.send('uciok');
  const first=engine.search('8/8/8/8/8/8/8/8 w - - 0 1',12,undefined,1);await Promise.resolve();
  expect(worker.messages).toContain('setoption name MultiPV value 1');worker.send('bestmove a1a2');await first;
  const second=engine.search('8/8/8/8/8/8/8/8 w - - 0 1',12);await Promise.resolve();
  expect(worker.messages).toContain('setoption name MultiPV value 3');worker.send('bestmove a1a2');await second;engine.terminate();
 });
});
