import {Chess, type Move, type Square} from 'chess.js';
import type {Evaluation} from '../chess';

export type CoachingEvidence = {
  motif: 'lost-defender' | 'unrecaptured-capture' | 'checking-fork' | 'checkmate';
  confidence: 'verified-fact' | 'engine-line';
  target?: Square;
  attacker?: Square;
  defender?: Square;
  continuation: string[];
  text: string;
};

const names: Record<string,string> = {p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
function capturedSquare(move:Move):Square {
  return move.flags.includes('e') ? `${move.to[0]}${move.from[1]}` as Square : move.to;
}
function fromUci(board:Chess, uci:string):Move | null {
  if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return null;
  try {return board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});} catch {return null;}
}
/** Only explain a concrete legal capture in the engine continuation. A capture without an
 * immediate recapture is a fact, not proof of material gain or absence of compensation. */
export function tacticalEvidence(move:Move, after?:Evaluation):CoachingEvidence | undefined {
  if(!after || after.depth<=0 || !after.pv[0]) return;
  const board=new Chess(move.after), capture=fromUci(board,after.pv[0]);
  if(!capture) return;
  if(board.isCheckmate()) return {motif:'checkmate',confidence:'verified-fact',attacker:capture.from,target:capture.to,continuation:[capture.lan],text:`After ${move.san}, the opponent can play ${capture.san}, which is checkmate.`};
  if(!capture.captured) {
    // A narrow, replayable checking fork: the checking piece captures a second
    // target after the king moves. Do not generalize this to all double attacks.
    if(capture.san.includes('+') && after.pv.length>=3) {
      const king=board.board().flat().find(p=>p?.type==='k'&&p.color===move.color);
      const checking=king && board.attackers(king.square,capture.color).includes(capture.to);
      const reply=fromUci(board,after.pv[1]);
      const follow=reply&&fromUci(board,after.pv[2]);
      if(checking && reply?.piece==='k' && follow?.captured && follow.from===capture.to) {
        const target=capturedSquare(follow);
        return {motif:'checking-fork',confidence:'engine-line',target,attacker:capture.from,continuation:[capture.lan,reply.lan,follow.lan],text:`${capture.san} checks your king and attacks your ${names[follow.captured]} on ${target}. One Stockfish line continues ${reply.san} ${follow.san}, capturing the ${names[follow.captured]}.`};
      }
    }
    return;
  }
  const target=capturedSquare(capture);
  const recaptures=board.moves({verbose:true}).filter(reply=>reply.to===capture.to && !!reply.captured);
  if(recaptures.length) return;
  const subject=`your ${names[capture.captured]} on ${target}`;
  // Establish lost coverage by replaying the SAME capture before the move and checking
  // whether the moved piece could legally recapture. Exclude special cases where changing
  // side to move would invent an en-passant right.
  let lostDefender=false;
  if(!capture.flags.includes('e') && move.to!==target && move.from!==target) {
    try {
      const fields=move.before.split(' '); fields[1]=move.color==='w'?'b':'w'; fields[3]='-';
      const prior=new Chess(fields.join(' '));
      const previousCapture=fromUci(prior,capture.lan);
      if(previousCapture?.captured===capture.captured) {
        lostDefender=prior.moves({verbose:true}).some(reply=>reply.from===move.from && reply.to===capture.to && !!reply.captured);
      }
    } catch {/* A counterfactual that cannot be validated is not evidence. */}
  }
  if(lostDefender) return {motif:'lost-defender',confidence:'engine-line',target,attacker:capture.from,defender:move.from,continuation:[capture.lan],text:`Moving your ${names[move.piece]} from ${move.from} removes a legal recapture that protected ${subject}. The opponent can play ${capture.san}; there is no immediate legal recapture.`};
  return {motif:'unrecaptured-capture',confidence:'engine-line',target,attacker:capture.from,continuation:[capture.lan],text:`After ${move.san}, the opponent can play ${capture.san} and capture ${subject}; there is no immediate legal recapture.`};
}
