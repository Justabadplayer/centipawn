import type { Evaluation, EngineLine } from './chess';

/** Parse one complete, non-bound UCI line. Scores are normalized to White's perspective. */
export function parseEngineInfo(line:string,side:string):{rank:number;line:EngineLine}|null {
 const depth=line.match(/\bdepth (\d+)/),score=line.match(/\bscore (cp|mate) (-?\d+)/),pv=line.match(/\bpv (.+)$/),rank=line.match(/\bmultipv (\d+)/);
 if(!depth||!score||!pv||/\b(?:lowerbound|upperbound)\b/.test(line))return null;
 const n=Number(score[2])*(side==='w'?1:-1);return {rank:rank?Number(rank[1]):1,line:{depth:Number(depth[1]),pv:pv[1].trim().split(/\s+/),...(score[1]==='cp'?{cp:n}:{mate:n})}};
}
export class Engine {
 private worker:Worker;
 private ready:Promise<void>;
 private rejectReady:((error:Error)=>void)|null=null;
 private initTimer:ReturnType<typeof setTimeout>|undefined;
 private pending:((e:Evaluation)=>void)|null=null;
 private rejectPending:((error:Error)=>void)|null=null;
 private current:Evaluation={depth:0,pv:[]};
 private ranks=new Map<number,EngineLine>();
 private side='w';
 private timer:ReturnType<typeof setTimeout>|undefined;
 private stopped=false;
 constructor(){
  this.worker=new Worker('/engine/stockfish.js');
  this.ready=new Promise((resolve,reject)=>{
   this.rejectReady=reject;
   this.initTimer=setTimeout(()=>this.fail(new Error('Stockfish failed to initialize.')),20000);
   this.worker.onerror=()=>this.fail(new Error('Unable to load Stockfish.'));
   this.worker.onmessage=(ev:MessageEvent)=>{
    if(this.stopped)return;
    const s=String(ev.data);
    if(s==='uciok'&&this.rejectReady){clearTimeout(this.initTimer);this.rejectReady=null;resolve();}
    this.receive(s);
   };
   try{this.worker.postMessage('uci');}catch{this.fail(new Error('Unable to start Stockfish.'));}
  });
  // The worker may be cancelled before any search awaits initialization.
  void this.ready.catch(()=>{});
 }
 private fail(error:Error){
  if(this.stopped)return;
  this.stopped=true;clearTimeout(this.initTimer);clearTimeout(this.timer);
  this.worker.terminate();this.rejectReady?.(error);this.rejectReady=null;
  this.rejectPending?.(error);this.pending=null;this.rejectPending=null;
 }
 private receive(line:string){
  if(!this.pending)return;
  const info=parseEngineInfo(line,this.side);
  if(info){const old=this.ranks.get(info.rank);if(!old||info.line.depth>=old.depth){this.ranks.set(info.rank,info.line);if(info.rank===1)this.current=info.line;}}
  if(line.startsWith('bestmove ')){
   const bestmove=line.split(' ')[1];const first=this.ranks.get(1);
   const lines=first?[...this.ranks.entries()].sort((a,b)=>a[0]-b[0]).filter(([,entry])=>entry.depth===first.depth).map(([,entry])=>entry):[];
   const resolve=this.pending;this.pending=null;this.rejectPending=null;clearTimeout(this.timer);
   resolve({...this.current,bestmove,lines});
  }
 }
 async search(fen:string, depth:number, history?:{startFen:string,moves:string[]}, multipv=3):Promise<Evaluation>{
  await this.ready;
  if(this.stopped)throw new Error('Engine search cancelled');
  if(this.pending)throw new Error('Engine already analyzing');
  this.side=fen.split(' ')[1];this.current={depth:0,pv:[]};this.ranks.clear();
  return new Promise((resolve,reject)=>{
   this.pending=resolve;this.rejectPending=reject;
   this.timer=setTimeout(()=>this.fail(new Error('Engine search timed out.')),90000);
   try{
    this.worker.postMessage('ucinewgame');
    this.worker.postMessage(`setoption name MultiPV value ${Math.max(1,Math.min(3,Math.floor(multipv)||1))}`);
    this.worker.postMessage(history?`position fen ${history.startFen}${history.moves.length?` moves ${history.moves.join(' ')}`:''}`:`position fen ${fen}`);
    this.worker.postMessage(`go depth ${depth}`);
   }catch{this.fail(new Error('Unable to start engine search.'));}
  });
 }
 terminate(){this.fail(new Error('Engine search cancelled'));}
}
