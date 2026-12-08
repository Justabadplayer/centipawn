import { Chess, type Move, type Square } from 'chess.js';
import {isBookMove} from './openings/book';
import {isVerifiedSacrifice} from './sacrifice';

export interface Game { headers: Record<string,string>; moves: Move[]; positions: string[]; startFen: string; pgn: string; clocks: Record<number,string> }
export function parseGame(pgn: string): Game {
  const chess = new Chess();
  try { chess.loadPgn(pgn, { strict: false }); } catch (e) { throw new Error(`Could not read this PGN: ${e instanceof Error ? e.message : 'invalid notation'}`); }
  const headers = chess.getHeaders(); const moves = chess.history({ verbose:true });
  if (!moves.length) throw new Error('This PGN contains no playable moves. Paste a completed game with move notation.');
  const startFen=moves[0].before;
  const positions=[startFen, ...moves.map(m=>m.after)]; const clocks:Record<number,string>={}; for(const item of chess.getComments()){const n=positions.indexOf(item.fen);const found=item.comment.match(/\[%clk\s+([^\]]+)\]/);if(n>0&&found)clocks[n]=found[1];} return { headers, moves, startFen, positions, pgn, clocks };
}
export function moveInFen(fen:string, from:Square, to:Square, promotion='q') { const c=new Chess(fen); try { return c.move({from,to,promotion}); } catch { return null; } }
export type Evaluation = { cp?: number; mate?: number; depth:number; pv:string[]; bestmove?:string };
export function scoreWhite(e:Evaluation):number { return e.mate != null ? (e.mate>0 ? 10000 : -10000) : (e.cp ?? 0); }
export function formatEval(e?:Evaluation):string { if(!e) return '—'; if(e.mate != null) return `${e.mate<0?'-':''}M${Math.abs(e.mate)}`; return `${(e.cp??0)>=0?'+':''}${((e.cp??0)/100).toFixed(2)}`; }
export function expectedScore(cp:number):number { return 1/(1+Math.exp(-0.00368208*Math.max(-10000,Math.min(10000,cp)))); }
export type Classification='Brilliant'|'Book'|'Miss'|'Best'|'Excellent'|'Good'|'Inaccuracy'|'Mistake'|'Blunder';
export function classify(before:Evaluation, after:Evaluation, move:Move):Classification { const sign=move.color==='w'?1:-1; if(isBookMove(move)) return 'Book'; if(isVerifiedSacrifice(move,before,after)) return 'Brilliant'; if(before.depth>=16 && after.depth>=16 && before.bestmove && before.bestmove!==move.lan && before.mate!=null && sign*before.mate>0 && !(after.mate!=null && sign*after.mate>0) && sign*scoreWhite(after)<300) return 'Miss'; if(before.bestmove && before.bestmove.slice(0,4)===move.from+move.to && (!move.promotion || before.bestmove[4]===move.promotion)) return 'Best'; const loss=Math.max(0, expectedScore(sign*scoreWhite(before))-expectedScore(sign*scoreWhite(after))); if(loss<=.02)return 'Excellent'; if(loss<=.05)return 'Good'; if(loss<=.1)return 'Inaccuracy'; if(loss<=.2)return 'Mistake'; return 'Blunder'; }
export function formatUci(fen:string, pv:string[], limit=5):string { const chess=new Chess(fen); const parts:string[]=[]; for(const u of pv.slice(0,limit)){ try{const m=chess.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}); if(!m)break; parts.push(m.san);}catch{break;} } return parts.join(' '); }
