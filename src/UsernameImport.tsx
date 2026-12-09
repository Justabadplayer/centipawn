import {useEffect,useRef,useState} from 'react';
import {fetchRecentGames,type GameService,type ImportGame} from './gameImport';

export function UsernameImport({onImport}:{onImport:(pgn:string,service:GameService)=>void}) {
  const [service,setService]=useState<GameService>('chesscom');
  const [username,setUsername]=useState('');
  const [games,setGames]=useState<ImportGame[]>([]);
  const [status,setStatus]=useState('');
  const [loading,setLoading]=useState(false);
  const active=useRef<AbortController|null>(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  function clearResults(){active.current?.abort();active.current=null;setGames([]);setStatus('');setLoading(false)}
  async function search(){
    clearResults();const controller=new AbortController();active.current=controller;setLoading(true);
    try {const found=await fetchRecentGames(service,username,controller.signal);if(controller.signal.aborted)return;setGames(found);setStatus(found.length?'':'No recent completed standard games found.');}
    catch(error){if(!controller.signal.aborted)setStatus(error instanceof Error?error.message:'Could not load games.');}
    finally {if(active.current===controller){active.current=null;setLoading(false)}}
  }
  return <section className="username-import" aria-label="Import a recent game">
    <label className="import-label" htmlFor="import-username">Import a recent game</label>
    <form className="import-form" onSubmit={e=>{e.preventDefault();void search()}}>
      <select aria-label="Chess service" value={service} onChange={e=>{clearResults();setService(e.target.value as GameService)}}><option value="chesscom">Chess.com</option><option value="lichess">Lichess.org</option></select>
      <input id="import-username" placeholder="Username" autoComplete="off" spellCheck={false} value={username} onChange={e=>{clearResults();setUsername(e.target.value)}}/>
      <button type="submit" disabled={loading}>{loading?'Loading…':'Find games'}</button>
    </form>
    {status&&<p className="import-status" role="status">{status}</p>}
    {games.length>0&&<div className="recent-games" aria-label="Recent games">{games.map((game,i)=><button key={i} onClick={()=>onImport(game.pgn,service)} title="Analyze this game"><span>{game.white} vs {game.black}</span><span>{game.result}{game.date&&` · ${game.date}`}</span></button>)}</div>}
  </section>;
}
