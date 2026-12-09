const path=require('path');
const engineDir=path.resolve(process.cwd(),'node_modules/stockfish/src');
const file=path.join(engineDir,'stockfish-17.1-lite-single-03e3232.js');
const INIT=require(file);const mod={locateFile:p=>p.endsWith('.wasm')?file.replace(/\.js$/,'.wasm'):file};
let done;let listener;mod.listener=s=>listener?.(s);
INIT()(mod).then(()=>{mod.sendCommand=cmd=>setImmediate(()=>mod.ccall('command',null,['string'],[cmd],{async:/^go\b/.test(cmd)}));
function wait(prefix,cmd){return new Promise(resolve=>{listener=s=>{if(s.startsWith(prefix)){listener=null;resolve(s)}};for(const c of cmd)mod.sendCommand(c)})}
(async()=>{await wait('uciok',['uci']);for(const pv of [1,3]){let n=0;let t=Date.now();for(const fen of ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3']){await wait('bestmove',['ucinewgame',`setoption name MultiPV value ${pv}`,`position fen ${fen}`,'go depth 10']);n++}console.log(JSON.stringify({multipv:pv,positions:n,elapsedMs:Date.now()-t}))}process.exit(0)})().catch(e=>{console.error(e);process.exit(1)})});
