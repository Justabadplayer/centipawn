import {afterEach,describe,expect,it,vi} from 'vitest';
import {fetchRecentGames} from '../src/gameImport';

const pgn=(white='Ralf',variant='Standard',result='1-0')=>`[Event "Rated Blitz game"]\n[White "${white}"]\n[Black "Opponent"]\n[Result "${result}"]\n[Variant "${variant}"]\n\n1. e4 e5 ${result}`;
afterEach(()=>vi.unstubAllGlobals());
describe('public game import',()=>{
 it('loads completed standard Lichess games and ignores ongoing or unsupported games',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response([pgn(),pgn('Ralf','Chess960'),pgn('Ralf','Standard','*')].join('\n\n')));vi.stubGlobal('fetch',fetcher);
  const result=await fetchRecentGames('lichess','Ralf',new AbortController().signal);
  expect(result).toHaveLength(1);expect(result[0]).toMatchObject({white:'Ralf',result:'1-0'});expect(fetcher.mock.calls[0][0]).toContain('finished=true');
 });
 it('loads Chess.com archive months in order and excludes unsupported games',async()=>{
  const archive='https://api.chess.com/pub/player/ralf/games/2026/12';
  const fetcher=vi.fn().mockResolvedValueOnce(Response.json({archives:[archive]})).mockResolvedValueOnce(Response.json({games:[{pgn:pgn(),rules:'chess',end_time:100},{pgn:pgn(),rules:'chess960',end_time:101},{pgn:pgn(),rules:'chess'}]}));vi.stubGlobal('fetch',fetcher);
  const result=await fetchRecentGames('chesscom','Ralf',new AbortController().signal);
  expect(result).toHaveLength(1);expect(fetcher.mock.calls[1][0]).toBe(archive);
 });
 it('handles missing users, rate limits and invalid usernames',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(new Response('',{status:404})).mockResolvedValueOnce(new Response('',{status:429}));vi.stubGlobal('fetch',fetcher);const signal=new AbortController().signal;
  await expect(fetchRecentGames('chesscom','missing',signal)).rejects.toThrow('Username not found');
  await expect(fetchRecentGames('lichess','Ralf',signal)).rejects.toThrow('Too many requests');
  await expect(fetchRecentGames('lichess','../bad',signal)).rejects.toThrow('valid username');
  expect(fetcher).toHaveBeenCalledTimes(2);
 });
});
