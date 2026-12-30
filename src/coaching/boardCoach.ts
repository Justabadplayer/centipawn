import {Chess, type PieceSymbol, type Square, type Color, type Move} from 'chess.js';
import {coachPhrase, type PhraseKind, type PhraseValues} from './phrases';

export type BoardCoachRecord = {ply:number;san:string;uci:string;beforeFen:string;afterFen:string;scoreBefore:{type:'cp'|'mate';value:number};scoreAfter:{type:'cp'|'mate';value:number};bestMove:string;playedLine:string[];classification:'best'|'excellent'|'good'|'inaccuracy'|'mistake'|'blunder'|'forced'|'unknown';phase:'opening'|'middlegame'|'endgame'};

type Side='white'|'black';
type Target={square:Square;piece:PieceSymbol};
export type MoveFact={
 kind:'checkmate'|'check'|'double-check'|'escape-check'|'capture'|'castle'|'development'|'passed-pawn'|'isolated-pawn'|'doubled-pawn'|'knight-double-attack'|'double-attack'|'bishop-diagonal'|'rook-open-file'|'rook-semi-open-file'|'center'|'discovered-attack'|'pin'|'relative-pin'|'skewer'|'attack'|'defended'|'escaped'|'hanging'|'ignored'|'removed-defender'|'overloaded'|'promotion'|'king-activity';
 piece:PieceSymbol;from:Square;to:Square;captured?:PieceSymbol;targets?:Target[];reply?:string;promoted?:PieceSymbol;
};
export type CoachArrow={startSquare:Square;endSquare:Square;color:string};
export type CoachExplanation={text:string;arrows:CoachArrow[];kind:PhraseKind};
export const COACH_COLORS={attack:'rgba(210,83,77,.82)',defense:'rgba(59,152,102,.82)',threat:'rgba(215,166,67,.86)',idea:'rgba(75,145,195,.82)'};
const names:Record<PieceSymbol,string>={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
const values:Record<PieceSymbol,number>={p:1,n:3,b:3,r:5,q:9,k:100};
const other=(c:Color):Color=>c==='w'?'b':'w';
const player=(side:Side):Color=>side==='white'?'w':'b';
const uci=(move:Move)=>move.from+move.to+(move.promotion||'');
function replay(move:BoardCoachRecord){
 try{
  const before=new Chess(move.beforeFen),after=new Chess(move.beforeFen);
  const played=after.move({from:move.uci.slice(0,2),to:move.uci.slice(2,4),promotion:move.uci[4]});
  return played&&played.san===move.san&&after.fen()===move.afterFen?{before,after,played}:null;
 }catch{return null}
}
function pawnStructure(chess:Chess,square:Square,color:Color){
 const pawns=chess.board().flat().filter(p=>p?.type==='p');const file=square.charCodeAt(0),rank=Number(square[1]);
 const own=pawns.filter(p=>p?.color===color),enemy=pawns.filter(p=>p?.color!==color);
 return {
  isolated:!own.some(p=>Math.abs(p!.square.charCodeAt(0)-file)===1),
  doubled:own.filter(p=>p!.square.charCodeAt(0)===file).length>1,
  passed:!enemy.some(p=>Math.abs(p!.square.charCodeAt(0)-file)<=1&&(color==='w'?Number(p!.square[1])>rank:Number(p!.square[1])<rank)),
 };
}
function offset(square:Square,dx:number,dy:number,step:number):Square|null{
 const x=square.charCodeAt(0)-97+dx*step,y=Number(square[1])-1+dy*step;
 return x<0||x>7||y<0||y>7?null:(String.fromCharCode(97+x)+(y+1)) as Square;
}
const diagonals=[[1,1],[1,-1],[-1,1],[-1,-1]];
const straights=[[1,0],[-1,0],[0,1],[0,-1]];
function clearDiagonals(chess:Chess,square:Square){
 const found:Square[]=[];
 for(const [dx,dy] of diagonals)for(let step=1;step<8;step++){
  const target=offset(square,dx,dy,step);if(!target||chess.get(target))break;found.push(target);
 }
 return found;
}
// For an attacking side that does not move next, this is a hypothetical set of legal
// captures on the current placement, not a prediction that the opponent will allow them.
function capturesAs(chess:Chess,color:Color){
 try{
  if(chess.turn()===color)return chess.moves({verbose:true}).filter(m=>m.captured&&m.captured!=='k');
  const fields=chess.fen().split(' ');fields[1]=color;fields[3]='-';
  return new Chess(fields.join(' ')).moves({verbose:true}).filter(m=>m.captured&&m.captured!=='k');
 }catch{return []}
}
function legalMove(chess:Chess,raw:string|undefined){
 if(!raw||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(raw))return undefined;
 try{return new Chess(chess.fen()).move({from:raw.slice(0,2),to:raw.slice(2,4),promotion:raw[4]})}catch{return undefined}
}
function pinPatterns(chess:Chess,color:Color){
 const facts:MoveFact[]=[];
 for(const p of chess.board().flat()){
  if(!p||p.color!==color||!['b','r','q'].includes(p.type))continue;
  const directions=p.type==='b'?diagonals:p.type==='r'?straights:[...diagonals,...straights];
  for(const [dx,dy] of directions){
   const targets:Target[]=[];
   for(let i=1;i<8;i++){
    const sq=offset(p.square,dx,dy,i);if(!sq)break;const t=chess.get(sq);
    if(!t)continue;if(t.color===color)break;
    targets.push({square:sq,piece:t.type});if(targets.length===2)break;
   }
   if(targets.length!==2)continue;
   const [a,b]=targets;
   const kind=b.piece==='k'?'pin':values[a.piece]<values[b.piece]?'relative-pin':values[a.piece]>values[b.piece]?'skewer':null;
   if(kind)facts.push({kind,piece:p.type,from:p.square,to:a.square,targets});
  }
 }
 return facts;
}
function signature(f:MoveFact){return [f.kind,f.from,f.to,...(f.targets??[]).map(t=>t.square)].join('|')}
function extractFacts(move:BoardCoachRecord,board:NonNullable<ReturnType<typeof replay>>):MoveFact[]{
 const {before,after,played}=board;
 const fact=(kind:MoveFact['kind']):MoveFact=>({kind,piece:played.piece,from:played.from,to:played.to,captured:played.captured,promoted:played.promotion});
 const color=played.color,enemy=other(color),facts:MoveFact[]=[];
 const king=after.board().flat().find(p=>p?.color===enemy&&p.type==='k');
 if(after.isCheckmate())return [fact('checkmate')];
 if(after.isCheck()&&king){
  const checkers=after.attackers(king.square,color);
  facts.push({...fact(checkers.length>1?'double-check':'check'),from:checkers[0]??played.to,to:king.square,targets:checkers.map(square=>({square,piece:after.get(square)!.type}))});
 }
 if(played.promotion)facts.push(fact('promotion'));
 if(played.san.startsWith('O-O'))facts.push(fact('castle'));
 // A legal reply taking an undefended piece. Prefer the actual engine continuation
 // when available. Do not call an exchange "free" merely because a piece was captured.
 const replies=capturesAs(after,enemy);
 const hanging=replies.filter(r=>{
  if(!r.captured||r.captured==='p'&&!(move.playedLine[0]===move.uci&&move.playedLine[1]===uci(r))||r.isEnPassant()||after.attackers(r.to,color).length)return false;
  const oldSquare=r.to===played.to?played.from:r.to;
  const old=before.get(oldSquare);
  if(!old||old.color!==color||old.type!==r.captured)return r.to===played.to;
  const wasExposed=before.attackers(oldSquare,enemy).length>0&&before.attackers(oldSquare,color).length===0;
  return !wasExposed||r.to===played.to||move.playedLine[0]===move.uci&&move.playedLine[1]===uci(r);
 }).sort((a,b)=>Number(move.playedLine[1]===uci(b))-Number(move.playedLine[1]===uci(a))||values[b.captured!]-values[a.captured!]);
 if(hanging.length){
  const r=hanging[0],oldSquare=r.to===played.to?played.from:r.to;
  const ignored=r.to!==played.to&&before.attackers(oldSquare,enemy).length>0&&before.attackers(oldSquare,color).length===0;
  const oldDefenders=before.attackers(oldSquare,color);
  const removesDefender=r.to!==played.to&&oldDefenders.length===1&&oldDefenders[0]===played.from&&before.attackers(oldSquare,enemy).length>0;
  const defensiveJobs=removesDefender?before.board().flat().filter(p=>p&&p.color===color&&p.type!=='k'&&before.attackers(p.square,enemy).length>0&&before.attackers(p.square,color).length===1&&before.attackers(p.square,color)[0]===played.from).length:0;
  facts.push({kind:removesDefender?(defensiveJobs>=2?'overloaded':'removed-defender'):ignored?'ignored':'hanging',piece:r.piece,from:r.from,to:r.to,targets:[{square:r.to,piece:r.captured!}],reply:r.san});
 }
 // Newly opened lines and double attacks. Captures use legal move generation so
 // a knight pinned to its king does not generate an impossible fork.
 const nextCaptures=capturesAs(after,color),oldCaptures=capturesAs(before,color);
 const movedCaptures=nextCaptures.filter(m=>m.from===played.to);
 const targets=movedCaptures.filter(m=>m.captured&&['n','b','r','q'].includes(m.captured)).sort((a,b)=>values[b.captured!]-values[a.captured!]);
 if(king&&after.attackers(king.square,color).includes(played.to)&&targets.length){
  targets.length=1;
  facts.push({...fact(played.piece==='n'?'knight-double-attack':'double-attack'),piece:after.get(played.to)!.type,from:played.to,targets:[{square:king.square,piece:'k'},{square:targets[0].to,piece:targets[0].captured!}]});
 }else if(targets.length>=2){
  facts.push({...fact(played.piece==='n'?'knight-double-attack':'double-attack'),piece:after.get(played.to)!.type,from:played.to,targets:targets.slice(0,2).map(m=>({square:m.to,piece:m.captured!}))});
 }
 const discovered=nextCaptures.find(m=>m.from!==played.to&&m.from!==played.from&&['b','r','q'].includes(m.piece)&&before.get(m.from)?.type===m.piece&&before.get(m.from)?.color===color&&m.captured!=='p'&&!before.attackers(m.to,color).includes(m.from));
 if(discovered)facts.push({kind:'discovered-attack',piece:discovered.piece,from:discovered.from,to:discovered.to,targets:[{square:discovered.to,piece:discovered.captured!}]});
 const previousPins=new Set(pinPatterns(before,color).map(signature));
 facts.push(...pinPatterns(after,color).filter(f=>!previousPins.has(signature(f))));
 if(played.captured)facts.push(fact('capture'));
 if(played.piece==='p'&&!played.promotion){
  const old=pawnStructure(before,played.from,color),next=pawnStructure(after,played.to,color);
  if(next.passed&&!old.passed)facts.push(fact('passed-pawn'));
  if(next.isolated&&!old.isolated)facts.push(fact('isolated-pawn'));
  if(next.doubled&&!old.doubled)facts.push(fact('doubled-pawn'));
 }
 if(played.piece==='r'&&played.from[0]!==played.to[0]){
  const pawns=after.board().flat().filter(p=>p?.type==='p'&&p.square[0]===played.to[0]);
  if(!pawns.length)facts.push(fact('rook-open-file'));else if(!pawns.some(p=>p?.color===color))facts.push(fact('rook-semi-open-file'));
 }
 for(const bishop of before.board().flat().filter(p=>p?.type==='b'&&p.color===color)){
  if(!bishop||bishop.square===played.from||after.get(bishop.square)?.type!=='b'||after.get(bishop.square)?.color!==color)continue;
  const old=new Set(clearDiagonals(before,bishop.square));const added=clearDiagonals(after,bishop.square).filter(s=>!old.has(s));
  if(added.length){
   const target=added.sort((a,b)=>Math.abs(b.charCodeAt(0)-bishop.square.charCodeAt(0))-Math.abs(a.charCodeAt(0)-bishop.square.charCodeAt(0)))[0];
   facts.push({kind:'bishop-diagonal',piece:'b',from:bishop.square,to:target});break;
  }
 }
 if(played.piece==='p'&&['d4','e4','d5','e5'].includes(played.to))facts.push(fact('center'));
 if(before.isCheck())facts.push(fact('escape-check'));
 if(played.piece!=='k'&&before.attackers(played.from,enemy).length&&!after.attackers(played.to,enemy).length)facts.push(fact('escaped'));
 const attack=movedCaptures.find(m=>m.captured!=='p'&&!oldCaptures.some(old=>old.from===played.from&&old.to===m.to));
 if(attack)facts.push({kind:'attack',piece:attack.piece,from:attack.from,to:attack.to,targets:[{square:attack.to,piece:attack.captured!}]});
 const homes=played.piece==='n'?(color==='w'?['b1','g1']:['b8','g8']):played.piece==='b'?(color==='w'?['c1','f1']:['c8','f8']):[];
 
 // Covering a friendly piece is a geometric fact, not a promise of a legal recapture.
 const covered=after.board().flat().find(p=>p&&p.color===color&&p.type!=='k'&&p.type!=='p'&&p.square!==played.to&&after.attackers(p.square,color).includes(played.to)&&!before.attackers(p.square,color).includes(played.from)&&after.attackers(p.square,enemy).length>0);
 if(covered)facts.push({kind:'defended',piece:after.get(played.to)!.type,from:played.to,to:covered.square,targets:[{square:covered.square,piece:covered.type}]});
 if(move.ply<=20&&homes.includes(played.from))facts.push(fact('development'));
 if(move.phase==='endgame'&&played.piece==='k')facts.push(fact('king-activity'));
 return facts;
}
/** Extract facts only after replaying and validating the actual legal move. */
export function moveFacts(move:BoardCoachRecord):MoveFact[]{
 const board=replay(move);if(!board)return [];
 try{return extractFacts(move,board)}catch{return []}
}
const arrow=(from:Square,to:Square,color:string):CoachArrow=>({startSquare:from,endSquare:to,color});
const bad=new Set(['inaccuracy','mistake','blunder']);
const strong=new Set(['best','excellent']);
const forcedFor=(score:BoardCoachRecord['scoreBefore'],c:Color)=>score.type==='mate'&&score.value*(c==='w'?1:-1)>0;
const castleSide=(san:string)=>san.startsWith('O-O-O')?'queenside':san.startsWith('O-O')?'kingside':null;

/** A single selection drives both text and arrows on the actual post-move board. */
export function coachMove(move:BoardCoachRecord,side:Side,history:readonly BoardCoachRecord[]=[]):CoachExplanation{
 const board=replay(move);
 if(!board)return {text:'This move could not be verified against the stored position.',arrows:[],kind:'unknown'};
 const {before,after,played}=board,own=played.color===player(side),seed=move.beforeFen+'|'+move.uci;
 let facts:MoveFact[]=[];try{facts=extractFacts(move,board)}catch{/* Use the verified move rating if extra facts are unavailable. */}
 const vars:PhraseValues={actor:own?'You':'They',actorPoss:own?'Your':'Their',enemyPoss:own?'their':'your',san:move.san,moved:names[played.piece],piece:names[played.piece],from:played.from,to:played.to,file:played.to[0]};
 const phrase=(kind:PhraseKind,extra:PhraseValues={})=>coachPhrase(kind,seed,{...vars,...extra});
 const out=(kind:PhraseKind,extra:PhraseValues={},arrows:CoachArrow[]=[],suffix=''):CoachExplanation=>({kind,text:phrase(kind,extra)+(suffix?' '+suffix:''),arrows});
 const best=legalMove(before,move.bestMove);
 const better=()=>{
  if(!best||uci(best)===move.uci||!bad.has(move.classification))return '';
  const b={best:best.san,bestPiece:names[best.promotion??best.piece]};
  if(best.captured)return phrase(!best.isEnPassant()&&before.attackers(best.to,other(best.color)).length===0?'betterUndefended':'betterCapture',{...b,bestTarget:names[best.captured]});
  if(best.san.includes('+')||best.san.includes('#'))return phrase('betterCheck',b);
  const position=new Chess(best.after);
  const target=capturesAs(position,best.color).find(m=>m.from===best.to&&m.captured!=='p'&&!before.attackers(m.to,best.color).includes(best.from));
  return target?.captured?phrase('betterAttack',{...b,bestTarget:names[target.captured]}):phrase('better',b);
 };
 const qualify=()=>bad.has(move.classification)?better():strong.has(move.classification)?phrase(move.classification as 'best'|'excellent'):'';
 if(after.isCheckmate())return out('checkmate');
 if(best&&forcedFor(move.scoreBefore,played.color)&&!forcedFor(move.scoreAfter,played.color))return out('missedMate',{best:best.san});
 if(move.scoreAfter.type==='mate'&&move.scoreAfter.value!==0&&!after.isGameOver()){
  const next=move.playedLine[0]===move.uci?legalMove(after,move.playedLine[1]):undefined;
  const arrows=next?.san.includes('#')?[arrow(next.from,next.to,COACH_COLORS.threat)]:[];
  const king=after.board().flat().find(p=>p?.type==='k'&&p.color===other(after.turn()));
  const matingSide=forcedFor(move.scoreAfter,player(side));
  // A rook/queen mate on the defending king's original rank, verified by the legal reply.
  const backRank=forcedFor(move.scoreAfter,after.turn())&&next?.san.includes('#')&&king&&['r','q'].includes(next.piece)&&next.to[1]===king.square[1]&&king.square[1]===(king.color==='w'?'1':'8');
  if(backRank&&next)return out(matingSide?'backRankOwn':'backRankOpp',{reply:next.san},arrows,better());
  return out(matingSide?'mateOwn':'mateOpp',{},arrows,better());
 }
 const castle=castleSide(played.san);
 if(castle){
  const oppositeCastled=history.some(m=>m.ply<move.ply&&m.beforeFen.split(' ')[1]!==played.color&&castleSide(m.san)!==null&&castleSide(m.san)!==castle&&replay(m)!==null);
  return out(oppositeCastled?'oppositeCastle':'castle',{flank:castle},[],qualify());
 }
 // For a strong move where the engine continuation allows the moved piece to
 // be taken, call it an offer rather than claiming a material sacrifice works.
 const reply=move.playedLine[0]===move.uci?legalMove(after,move.playedLine[1]):undefined;
 if(strong.has(move.classification)&&reply?.captured&&reply.to===played.to&&values[reply.captured]>values[played.captured??'p']&&reply.captured!=='p'){
  return out('offer',{},[arrow(reply.from,reply.to,COACH_COLORS.threat)]);
 }
 const f=facts[0];
 if(!f)return out(move.classification,{},[],better());
 const [a,b]=f.targets??[];
 const details:PhraseValues={piece:names[f.piece],from:f.from,to:f.kind==='capture'&&played.isEnPassant()?played.to[0]+played.from[1]:f.to,file:f.to[0],captured:f.captured?names[f.captured]:'',promoted:f.promoted?names[f.promoted]:'',target:a?names[a.piece]:'',targetSquare:a?.square??'',second:b?names[b.piece]:'',secondSquare:b?.square??'',reply:f.reply??''};
 const suffix=qualify();
 const attackArrow=()=>[arrow(f.from,f.to,COACH_COLORS.attack)];
 switch(f.kind){
  case 'double-check':case 'check':return out(f.kind==='check'?'check':'doubleCheck',details,(f.targets??[]).map(t=>arrow(t.square,f.to,COACH_COLORS.attack)),suffix);
  case 'hanging':case 'ignored':return out(f.kind==='ignored'?'ignored':own?'hangingOwn':'hangingOpp',details,[arrow(f.from,f.to,COACH_COLORS.threat)],better());
  case 'removed-defender':case 'overloaded':return out(f.kind==='overloaded'?'overloaded':'removedDefender',details,[arrow(f.from,f.to,COACH_COLORS.threat)],better());
  case 'knight-double-attack':case 'double-attack':{
   const arrows=(f.targets??[]).map(t=>arrow(f.from,t.square,COACH_COLORS.attack));
   const defender=after.attackers(f.from,played.color)[0],support=defender&&after.get(defender);
   if(support){arrows.push(arrow(defender,f.from,COACH_COLORS.defense));return out('fork',details,arrows,(phrase('forkSupport',{...details,defender:names[support.type],defenderSquare:defender})+' '+suffix).trim())}
   return out('fork',details,arrows,suffix);
  }
  case 'discovered-attack':return out('discovered',details,attackArrow(),suffix);
  case 'pin':case 'relative-pin':case 'skewer':return out(f.kind==='relative-pin'?'relativePin':f.kind,details,[arrow(f.from,f.to,COACH_COLORS.attack),...(b?[arrow(f.to,b.square,COACH_COLORS.threat)]:[])],suffix);
  case 'attack':return out('attack',details,attackArrow(),suffix);
  case 'defended':return out('defended',details,[arrow(f.from,f.to,COACH_COLORS.defense)],suffix);
  case 'capture':{
   const prior=history.find(m=>m.ply===move.ply-1),previous=prior&&replay(prior);
   const recapture=previous&&previous.played.captured&&previous.played.to===played.to;
   const passed=facts.some(x=>x.kind==='passed-pawn');
   return out(recapture?'recapture':'capture',details,[],passed?('The pawn is now passed. '+suffix).trim():suffix);
  }
  case 'passed-pawn':return out('passed',details,[],suffix);
  case 'isolated-pawn':return out('isolated',details,[],suffix);
  case 'doubled-pawn':return out('doubled',details,[],suffix);
  case 'bishop-diagonal':return out('diagonal',details,[arrow(f.from,f.to,COACH_COLORS.idea)],suffix);
  case 'rook-open-file':return out('openFile',details,[],suffix);
  case 'rook-semi-open-file':return out('semiOpen',details,[],suffix);
  case 'development':return out('development',details,[],suffix);
  case 'center':return out('center',details,[],suffix);
  case 'escape-check':return out('escapeCheck',details,[],suffix);
  case 'escaped':return out('escaped',details,[],suffix);
  case 'promotion':return out('promotion',details,[],suffix);
  case 'king-activity':return out('kingActivity',details,[],suffix);
  default:return out(move.classification,{},[],better());
 }
}
