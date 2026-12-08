import {describe,it,expect} from 'vitest';import{parseGame}from'../src/chess';import{coachText}from'../src/coach';
describe('position-based coaching',()=>{
 it('describes a central pawn and a developed knight',()=>{const g=parseGame('1. e4 e5 2. Nf3 *');expect(coachText(g.moves[0],'Book')).toContain('central square e4');expect(coachText(g.moves[2],'Best')).toContain('develops the knight')});
 it('does not praise development when a move is a blunder',()=>{const g=parseGame('1. e4 e5 2. Nf3 *');expect(coachText(g.moves[2],'Blunder')).not.toContain('develops')});
 it('does not invent captures from illegal engine moves',()=>{const m=parseGame('1. e4 *').moves[0];expect(coachText(m,'Mistake',undefined,{depth:16,pv:['a1a8'],cp:0})).not.toContain('captures')});
});
