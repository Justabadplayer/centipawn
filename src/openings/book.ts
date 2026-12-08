import openingBook from './book.json';
import type {Move} from 'chess.js';
/** CC0 lichess opening-name lines, matched by position and move, including transpositions. */
export function isBookMove(move:Move):boolean {
 const key=move.before.split(' ').slice(0,4).join(' ');
 const moves=(openingBook as Record<string,string[]>)[key];
 return !!moves?.includes(move.lan);
}
