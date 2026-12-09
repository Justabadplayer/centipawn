import {describe,it,expect} from 'vitest';
import {gameService,profileUrl} from '../src/profileLinks';
describe('player profile links',()=>{
 it('uses the service selected for the imported game',()=>{expect(gameService('https://lichess.org/abc','chesscom')).toBe('chesscom');expect(profileUrl('LordBlunderbuss','chesscom')).toBe('https://www.chess.com/member/LordBlunderbuss');expect(profileUrl('Ralf_Ceralde','lichess')).toBe('https://lichess.org/@/Ralf_Ceralde')});
 it('recognizes trusted PGN sites but rejects unknown or misleading hosts',()=>{expect(gameService('https://lichess.org/abc')).toBe('lichess');expect(gameService('https://www.chess.com/game/live/42')).toBe('chesscom');expect(gameService('https://chess.com.example.org/')).toBeUndefined();expect(gameService('https://example.org')).toBeUndefined()});
 it('does not create profile links for placeholders, invalid names, or unknown sources',()=>{expect(profileUrl('Jane Doe','lichess')).toBeUndefined();expect(profileUrl('../bad','chesscom')).toBeUndefined();expect(profileUrl('Alice')).toBeUndefined()});
});
