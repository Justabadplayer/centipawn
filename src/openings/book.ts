import openingBook from './book.json';
import {Chess,type Move} from 'chess.js';
/** CC0 lichess opening-name lines, matched by position and move, including transpositions. */
export function isBookMove(move:Move):boolean {
 const key=move.before.split(' ').slice(0,4).join(' ');
 const moves=(openingBook as Record<string,string[]>)[key];
 return !!moves?.includes(move.lan);
}
/** Legal moves in the included named-opening lines from this position. */
export function bookAlternatives(fen:string):string[]{
 try{const board=new Chess(fen);const key=fen.split(' ').slice(0,4).join(' ');return ((openingBook as Record<string,string[]>)[key]??[]).flatMap(uci=>{try{const c=new Chess(fen);const m=c.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});return m?[m.san]:[]}catch{return []}})}catch{return []}
}
