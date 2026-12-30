import type {Move} from 'chess.js';
import type {Classification} from '../chess';
import {CLASSIFICATION_CONFIG,MoveClassificationIcon} from '../classificationIcons';
import {moveNumber} from './alternative';

export function ReviewAlternative({played,quality,line,cursor,onSelect,onPlayed}:{played:Move;quality?:Classification;line:readonly Move[];cursor:number|null;onSelect:(cursor:number)=>void;onPlayed:()=>void}){
 const other=line[0]&&line[0].lan!==played.lan;
 if(!line.length||(!other&&line.length===1))return null;
 return <div className="review-alternative" aria-label="Played move and best continuation">
  <div className="review-alt-head">
   <span className="review-alt-number">{moveNumber(played)}</span>
   <button className={'review-alt-played'+(cursor===null?' active':'')} style={quality?{color:CLASSIFICATION_CONFIG[quality].color}:undefined} aria-pressed={cursor===null} aria-label={'Played move '+played.san} onClick={onPlayed}>{quality&&<MoveClassificationIcon classification={quality} size={23}/>}<strong>{played.san}</strong></button>
   {other&&<button className={'review-alt-best'+(cursor===1?' active':'')} aria-label={'Best move '+line[0].san} aria-pressed={cursor===1} onClick={()=>onSelect(1)}><MoveClassificationIcon classification="Best" size={23}/><strong>{line[0].san}</strong></button>}
   {cursor!==null&&<button className="review-alt-return" onClick={onPlayed}>Return to game</button>}
  </div>
  {line.length>1&&<div className="review-alt-continuation" aria-label="Best continuation">
   {line.slice(1).map((m,i)=><span className="review-alt-token" key={i}>{(i===0||m.color==='w')&&<span className="review-alt-number">{moveNumber(m)}</span>}<button aria-label={'Explore '+moveNumber(m)+' '+m.san} aria-pressed={cursor===i+2} className={cursor===i+2?'active':''} onClick={()=>onSelect(i+2)}>{m.san}</button></span>)}
  </div>}
 </div>
}
