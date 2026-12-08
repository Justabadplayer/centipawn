import {parseGame} from './chess';

export type GameService = 'chesscom' | 'lichess';
export type ImportGame = {pgn:string; white:string; black:string; result:string; date:string};

function playable(pgn:string):ImportGame | null {
  try {
    const game=parseGame(pgn);
    const h=game.headers;
    if(!['1-0','0-1','1/2-1/2'].includes(h.Result) || (h.Variant && !['standard','from position'].includes(h.Variant.toLowerCase()))) return null;
    return {pgn, white:h.White||'White', black:h.Black||'Black', result:h.Result, date:(h.UTCDate||h.Date||'').replaceAll('.','-')};
  } catch {return null}
}

async function get(url:string,signal:AbortSignal,accept?:string):Promise<Response> {
  let response:Response;
  try {response=await fetch(url,{signal,headers:accept?{Accept:accept}:undefined});}
  catch(error) {if(signal.aborted)throw error;throw new Error('Could not connect. Check your connection or paste a PGN below.');}
  if(response.status===404)throw new Error('Username not found. Check the spelling and try again.');
  if(response.status===429)throw new Error('Too many requests. Please wait a minute and try again.');
  if(!response.ok)throw new Error('The game service is unavailable. Please try again or paste a PGN below.');
  return response;
}

/** Fetch public games sequentially; never include ongoing games or unsupported variants. */
export async function fetchRecentGames(service:GameService,rawName:string,signal:AbortSignal):Promise<ImportGame[]> {
  const name=rawName.trim();
  if(!/^[A-Za-z0-9_-]{2,30}$/.test(name))throw new Error('Enter a valid username.');
  const encoded=encodeURIComponent(name);
  if(service==='lichess') {
    const response=await get(`https://lichess.org/api/games/user/${encoded}?max=20&finished=true&sort=dateDesc&clocks=true`,signal,'application/x-chess-pgn');
    const text=await response.text();
    if(!text.trim())return [];
    return text.trim().split(/(?=^\[Event\s+")/m).map(s=>playable(s.trim())).filter((v):v is ImportGame=>v!==null).slice(0,20);
  }
  const base=`https://api.chess.com/pub/player/${encoded}/games`;
  const archives=await (await get(`${base}/archives`,signal)).json() as {archives?:unknown};
  if(!Array.isArray(archives.archives))throw new Error('The game service returned an unexpected response.');
  const months=archives.archives.filter((v):v is string=>typeof v==='string'&&/^https:\/\/api\.chess\.com\/pub\/player\/[A-Za-z0-9_-]+\/games\/\d{4}\/\d{2}$/.test(v)).slice(-3).reverse();
  const results:ImportGame[]=[];
  for(const month of months) {
    const data=await (await get(month,signal)).json() as {games?:unknown};
    if(!Array.isArray(data.games))throw new Error('The game service returned an unexpected response.');
    for(const raw of [...data.games].reverse()) {
      if(!raw||raw.rules!=='chess'||!raw.end_time||typeof raw.pgn!=='string')continue;
      const game=playable(raw.pgn);if(game)results.push(game);
      if(results.length===20)return results;
    }
  }
  return results;
}
