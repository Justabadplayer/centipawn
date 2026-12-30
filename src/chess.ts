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
export type EngineLine = { cp?: number; mate?: number; depth:number; pv:string[] };
export type Evaluation = EngineLine & { bestmove?:string; lines?:EngineLine[]; fallback?:Evaluation; reviewSearchDepth?:number };
/** Choose the deepest completed, same-depth pair, retaining the initial
 * pass during progressive verification. Never compare unlike depths. */
export function matchingEvaluations(before?:Evaluation,after?:Evaluation):[Evaluation,Evaluation]|undefined {
 const valid=(e:Evaluation)=>e.depth>0&&(Number.isFinite(e.cp)||Number.isFinite(e.mate));
 const left:Evaluation[]=[],right:Evaluation[]=[];
 for(let e=before;e;e=e.fallback)if(valid(e))left.push(e);
 for(let e=after;e;e=e.fallback)if(valid(e))right.push(e);
 left.sort((a,b)=>b.depth-a.depth);
 for(const a of left){const b=right.find(e=>e.depth===a.depth);if(b)return [a,b]}
 return undefined;
}
export function comparableEvaluations(before?:Evaluation,after?:Evaluation):boolean {
 return !!matchingEvaluations(before,after);
}
/** The existing engine-lines panel uses the complete candidate pass at its
 * actual depth, rather than pretending shallow alternatives are deeper lines. */
export function candidateEvaluation(evaluation:Evaluation):Evaluation {
 for(let e:Evaluation|undefined=evaluation;e;e=e.fallback)if((e.lines?.length??0)>1)return e;
 return evaluation;
}
export function scoreWhite(e:Evaluation):number { return e.mate != null ? (e.mate>0 ? 10000 : -10000) : (e.cp ?? 0); }
export function formatEval(e?:Evaluation):string { if(!e) return '—'; if(e.mate != null) return `${e.mate<0?'-':''}M${Math.abs(e.mate)}`; return `${(e.cp??0)>=0?'+':''}${((e.cp??0)/100).toFixed(2)}`; }
export function expectedScore(cp:number):number { return 1/(1+Math.exp(-0.00368208*Math.max(-10000,Math.min(10000,cp)))); }
export type Classification='Great'|'Brilliant'|'Book'|'Miss'|'Best'|'Excellent'|'Good'|'Inaccuracy'|'Mistake'|'Blunder';
export function classify(before:Evaluation, after:Evaluation, move:Move, allowBook=true, knownBook=isBookMove(move)):Classification { const originalBefore=before,originalAfter=after;const pair=matchingEvaluations(before,after);if(pair)[before,after]=pair;const sign=move.color==='w'?1:-1; const loss=Math.max(0, expectedScore(sign*scoreWhite(before))-expectedScore(sign*scoreWhite(after))); if(allowBook&&knownBook&&loss<.10) return 'Book'; if(loss<=.05 && isVerifiedSacrifice(move,before,after)) return 'Brilliant'; if(loss<=.05 && before.bestmove===move.lan && (isGreatMove(move,before,after) || (originalBefore.fallback && originalAfter.fallback && isGreatMove(move,originalBefore.fallback,originalAfter.fallback)))) return 'Great'; if(before.depth>=16 && after.depth===before.depth && before.bestmove && before.bestmove!==move.lan && before.mate!=null && sign*before.mate>0 && !(after.mate!=null && sign*after.mate>0)) return 'Miss'; if(loss<=.02 && before.bestmove && before.bestmove.slice(0,4)===move.from+move.to && (!move.promotion || before.bestmove[4]===move.promotion)) return 'Best'; if(loss<=.02)return 'Excellent'; if(loss<=.05)return 'Good'; if(loss<=.1)return 'Inaccuracy'; if(loss<=.2)return 'Mistake'; return 'Blunder'; }
/** A provisional only-good-move signal; it requires a verified, same-depth runner-up. */
export function isGreatMove(move:Move,before:Evaluation,after:Evaluation):boolean {
 if(before.depth<16||after.depth!==before.depth||before.bestmove!==move.lan||(before.lines?.length??0)<2||new Chess(move.before).moves().length<2)return false;
 const [best,second]=before.lines!;if(!best||!second||best.depth!==second.depth||best.depth<16||best.pv[0]!==move.lan||!second.pv[0]||second.pv[0]===move.lan)return false;
 const sign=move.color==='w'?1:-1;const top=expectedScore(sign*scoreWhite(best)),runner=expectedScore(sign*scoreWhite(second)),result=expectedScore(sign*scoreWhite(after));
 return top<.93&&result>=.45&&top-runner>=.10&&top-result<=.02;
}
export function formatUci(fen:string, pv:string[], limit=5):string { const chess=new Chess(fen); const parts:string[]=[]; for(const u of pv.slice(0,limit)){ try{const m=chess.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}); if(!m)break; parts.push(m.san);}catch{break;} } return parts.join(' '); }
