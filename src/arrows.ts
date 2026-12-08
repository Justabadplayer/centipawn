export function arrowPath(uci:string, flipped:boolean, knight:boolean):string {
 const files='abcdefgh';
 const point=(file:string,rank:string)=>({x:(flipped?7-files.indexOf(file):files.indexOf(file))+.5,y:(flipped?Number(rank)-1:8-Number(rank))+.5});
 const a=point(uci[0],uci[1]),b=point(uci[2],uci[3]);const dx=b.x-a.x,dy=b.y-a.y;const length=Math.hypot(dx,dy);if(!length)return '';
 if(knight&&((Math.abs(dx)===2&&Math.abs(dy)===1)||(Math.abs(dx)===1&&Math.abs(dy)===2))){
  const horizontalFirst=Math.abs(dx)===2;const elbow=horizontalFirst?{x:b.x,y:a.y}:{x:a.x,y:b.y};
  const ex=b.x-(horizontalFirst?0:.26*Math.sign(dx)),ey=b.y-(horizontalFirst?.26*Math.sign(dy):0);
  return `M ${a.x} ${a.y} L ${elbow.x} ${elbow.y} L ${ex} ${ey}`;
 }
 return `M ${a.x} ${a.y} L ${b.x-.26*dx/length} ${b.y-.26*dy/length}`;
}
