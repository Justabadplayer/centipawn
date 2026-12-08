import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const script=readFileSync(new URL('../extension/popup.js',import.meta.url),'utf8');
function allowed(game:object,path='/game/live/123') {const context={URL,game,path,document:{getElementById:()=>({addEventListener(){}})},chrome:{},window:{}};return runInNewContext(`${script}\ncompletedGame(game,path)`,context);}
const game={url:'https://www.chess.com/game/live/123',end_time:1700000000,white:{result:'win'},black:{result:'checkmated'},pgn:'[Result "1-0"]\n\n1. e4 e5 1-0'};
describe('extension archive completion gate',()=>{
 it('accepts an exact, completed archived game',()=>expect(allowed(game)).toBe(true));
 it('rejects a different game, missing end time and an ongoing result',()=>{expect(allowed(game,'/game/live/124')).toBe(false);expect(allowed({...game,end_time:undefined})).toBe(false);expect(allowed({...game,black:{result:'ongoing'}})).toBe(false)});
 it('rejects private or in-progress PGN results and an unrelated host',()=>{expect(allowed({...game,pgn:'[Result "*"]'})).toBe(false);expect(allowed({...game,url:'https://example.com/game/live/123'})).toBe(false)});
});
