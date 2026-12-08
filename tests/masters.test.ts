import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {parseMasters,isTheory} from '../src/openings/masters';
import {gameTheory} from '../src/openings/theory';
import {parseGame} from '../src/chess';
const bytes=gunzipSync(readFileSync('public/data/masters-book.bin.gz'));
const masters=parseMasters(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
describe('masters database',()=>{
 it('loads the real master dataset and recognizes common moves',()=>{expect(masters.games).toBeGreaterThan(1_000_000);expect(isTheory(masters.get('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'),'d2d4')).not.toBeNull()});
 it('does not extend book through an engine-confirmed large loss',()=>{const g=parseGame('1. d4 *');const t=gameTheory(g,masters,{0:{cp:300,depth:16,pv:[]},1:{cp:-500,depth:16,pv:[]}});expect(t.bookEnd).toBe(0);expect(t.reason).toBe('unsound')});
 it('distinguishes unknown positions from known positions leaving the book',()=>{const g=parseGame('1. d4 d5 2. Bf4 Nc6 3. e3 Nf6 4. Nf3 Bg4 5. c4 e6 6. Nc3 Bb4 7. a3 Bxc3+ 8. bxc3 O-O 9. Be2 Re8 10. O-O Ne4 11. Qc2 Qf6 12. h3 Bf5 13. Bd3 h6 14. Rab1 Rab8 15. Ne5 Nxe5 16. Bxe5 Qg5 17. Bf4 Qg6 18. Kh1 dxc4 19. Bxe4 Bxe4 20. Qxe4 Qxe4 0-1');const t=gameTheory(g,masters,{});expect(t.bookEnd).toBe(13);expect(g.moves[t.bookEnd].san).toBe('Bxc3+');expect(t.reason).toBe('exhausted');expect(t.bookMoves.length).toBe(g.moves.length)});
});
