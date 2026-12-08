import namedBook from './named-book.json';
import {Chess,type Move} from 'chess.js';
import {bookKey} from './positionKey';
// Same position-keyed named-opening snapshot used by whatsthisposition (Lichess CC0).
const positions=new Set(namedBook.book);
export function isBookMove(move:Move):boolean{return positions.has(bookKey(move.after));}
export function bookAlternatives(fen:string):string[]{try{return new Chess(fen).moves({verbose:true}).filter(m=>isBookMove(m)).map(m=>m.san)}catch{return []}}
