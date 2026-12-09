import type {GameService} from './gameImport';

/** Prefer the source explicitly selected during import; otherwise inspect a trusted PGN Site URL. */
export function gameService(site:string|undefined,selected?:GameService):GameService|undefined {
 if(selected)return selected;
 if(!site)return;
 try {const url=new URL(site);if(url.protocol!=='https:'&&url.protocol!=='http:')return;const host=url.hostname.toLowerCase();if(host==='lichess.org'||host==='www.lichess.org')return 'lichess';if(host==='chess.com'||host==='www.chess.com')return 'chesscom';}catch{/* Unknown sources do not get speculative links. */}
}
export function profileUrl(username:string|undefined,service?:GameService):string|undefined {
 if(!username||!service||!/^[A-Za-z0-9_-]{2,30}$/.test(username))return;
 const name=encodeURIComponent(username);
 return service==='lichess'?`https://lichess.org/@/${name}`:`https://www.chess.com/member/${name}`;
}
