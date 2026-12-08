import fs from 'node:fs';
import { Chess } from 'chess.js';
const positions=new Map();
for(const code of ['a','b','c','d','e'])for(const row of fs.readFileSync(`src/openings/source/${code}.tsv`,'utf8').trim().split('\n').slice(1)){
 const [eco,name,pgn]=row.split('\t');const game=new Chess();try{game.loadPgn(pgn)}catch(e){throw new Error(`Invalid opening ${eco} ${name}: ${e.message}`)}
 for(const move of game.history({verbose:true})){const key=move.before.split(' ').slice(0,4).join(' ');if(!positions.has(key))positions.set(key,new Set());positions.get(key).add(move.lan)}
}
fs.writeFileSync('src/openings/book.json',JSON.stringify(Object.fromEntries([...positions].map(([key,moves])=>[key,[...moves].sort()]))));
