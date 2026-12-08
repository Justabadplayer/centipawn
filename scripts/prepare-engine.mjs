import {copyFile, mkdir} from 'node:fs/promises';
await mkdir('public/engine',{recursive:true});
for(const [source,target] of [['stockfish-17.1-lite-single-03e3232.js','stockfish.js'],['stockfish-17.1-lite-single-03e3232.wasm','stockfish.wasm']]) await copyFile(`node_modules/stockfish/src/${source}`,`public/engine/${target}`);
