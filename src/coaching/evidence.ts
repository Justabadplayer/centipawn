import {Chess, type Move, type Square} from 'chess.js';
import type {Evaluation} from '../chess';

export type CoachingEvidence = {
  motif: 'lost-defender' | 'unrecaptured-capture' | 'checking-fork' | 'double-attack' | 'absolute-pin' | 'discovered-attack' | 'checkmate';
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
  // Require the newly uncovered slider to capture the same stationary target in
  // the supplied legal line. This is a possibility, not proof of a forced win.
  if(after.pv.length>=3){
    const replay=new Chess(board.fen()),reply=fromUci(replay,after.pv[1]);
    const follow=reply&&fromUci(replay,after.pv[2]);
    if(reply&&follow?.captured&&['b','r','q'].includes(follow.piece)&&follow.from!==capture.to&&!follow.flags.includes('e')&&reply.from!==follow.to&&reply.to!==follow.to){
      const prior=new Chess(move.after),target=follow.to,original=prior.get(target),current=board.get(target);
      const slider=prior.get(follow.from);
      if(slider?.type===follow.piece&&slider.color===capture.color&&capture.from!==follow.from&&original&&current&&original.type===current.type&&original.color===move.color&&current.color===move.color&&board.attackers(target,capture.color).includes(follow.from)&&!prior.attackers(target,capture.color).includes(follow.from)){
        return {motif:'discovered-attack',confidence:'engine-line',target,attacker:follow.from,continuation:[capture.lan,reply.lan,follow.lan],text:`${capture.san} uncovers an attack on your ${names[follow.captured]} on ${target}. One Stockfish line continues ${reply.san} ${follow.san}.`};
      }
    }
  }
  if(!capture.captured) {
    // A narrow, replayable checking fork: the checking piece captures a second
    // target after the king moves. Do not generalize this to all double attacks.
    if(capture.san.includes('+') && after.pv.length>=3) {
      const king=board.board().flat().find(p=>p?.type==='k'&&p.color===move.color);
      const checking=king && board.attackers(king.square,capture.color).includes(capture.to);
      const replay=new Chess(board.fen());
      const reply=fromUci(replay,after.pv[1]);
      const follow=reply&&fromUci(replay,after.pv[2]);
      if(checking && reply?.piece==='k' && follow?.captured && follow.from===capture.to) {
        const target=capturedSquare(follow);
        return {motif:'checking-fork',confidence:'engine-line',target,attacker:capture.from,continuation:[capture.lan,reply.lan,follow.lan],text:`${capture.san} checks your king and attacks your ${names[follow.captured]} on ${target}. One Stockfish line continues ${reply.san} ${follow.san}, capturing the ${names[follow.captured]}.`};
      }
    }
    // An absolute pin is a single blocker between the attacking slider and king.
    // Only surface it when that same slider captures the blocker in the PV.
    if(['b','r','q'].includes(capture.piece) && after.pv.length>=3) {
      const king=board.board().flat().find(p=>p?.type==='k'&&p.color===move.color);
      const replay=new Chess(board.fen()),reply=fromUci(replay,after.pv[1]);
      const follow=reply&&fromUci(replay,after.pv[2]);
      if(king && follow?.captured && follow.from===capture.to && !follow.flags.includes('e')) {
        const fx=capture.to.charCodeAt(0),fy=Number(capture.to[1]),kx=king.square.charCodeAt(0),ky=Number(king.square[1]);
        const dx=Math.sign(kx-fx),dy=Math.sign(ky-fy),ax=Math.abs(kx-fx),ay=Math.abs(ky-fy);
        const straight=(dx===0||dy===0),diagonal=ax===ay;
        if((straight&&['r','q'].includes(capture.piece))||(diagonal&&['b','q'].includes(capture.piece))) {
          const blockers:Square[]=[];let x=fx+dx,y=fy+dy;
          while(x!==kx||y!==ky){const sq=`${String.fromCharCode(x)}${y}` as Square;if(board.get(sq))blockers.push(sq);x+=dx;y+=dy;}
          if(blockers.length===1&&blockers[0]===follow.to) return {motif:'absolute-pin',confidence:'engine-line',target:follow.to,attacker:capture.from,continuation:[capture.lan,reply!.lan,follow.lan],text:`${capture.san} pins your ${names[follow.captured]} on ${follow.to} to your king. One Stockfish line continues ${reply!.san} ${follow.san}.`};
        }
      }
    }
    // A non-checking double attack is described only when two legal captures
    // exist in the position and the supplied continuation realizes one of them.
    // The line demonstrates a possibility, not a forced material win.
    if(!capture.san.includes('+') && after.pv.length>=3) {
      try {
        const fields=board.fen().split(' ');fields[1]=capture.color;fields[3]='-';
        const attacks=new Chess(fields.join(' ')).moves({square:capture.to,verbose:true})
          .filter(m=>!!m.captured && m.captured!=='p');
        const targets=[...new Set(attacks.map(m=>m.to))];
        const replay=new Chess(board.fen());const reply=fromUci(replay,after.pv[1]);
        const follow=reply&&fromUci(replay,after.pv[2]);
        if(targets.length>=2 && follow?.captured && follow.from===capture.to && targets.includes(follow.to)) {
          const other=targets.find(square=>square!==follow.to)!;const otherPiece=board.get(other);
          if(otherPiece) return {motif:'double-attack',confidence:'engine-line',target:follow.to,attacker:capture.from,continuation:[capture.lan,reply!.lan,follow.lan],text:`${capture.san} attacks your ${names[follow.captured]} on ${follow.to} and ${names[otherPiece.type]} on ${other}. One Stockfish line continues ${reply!.san} ${follow.san}.`};
        }
      } catch {/* An invalid counterfactual is not evidence. */}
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
