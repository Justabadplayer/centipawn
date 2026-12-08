const APP_URL='https://centipawn-analysis.pages.dev/';
const input=document.getElementById('pgn');const status=document.getElementById('status');
const completeResult=/^\s*\[Result\s+"(1-0|0-1|1\/2-1\/2)"\]\s*$/m;
function completedGame(game,targetPath){
 try{return new URL(game.url).hostname==='www.chess.com' && new URL(game.url).pathname.replace(/\/$/,'')===targetPath && Number.isFinite(game.end_time) && game.end_time>0 && typeof game.white?.result==='string' && typeof game.black?.result==='string' && !['aborted','ongoing'].includes(game.white.result) && !['aborted','ongoing'].includes(game.black.result) && typeof game.pgn==='string' && game.pgn.length<=1000000 && completeResult.test(game.pgn);}catch{return false;}
}
async function publicGame(){
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 if(!tab?.id||!tab.url)throw new Error('Open a completed Chess.com game first.');
 const url=new URL(tab.url),path=url.pathname.replace(/\/$/,'');
 if(!['chess.com','www.chess.com'].includes(url.hostname)||!/^\/game\/(live|daily)\/\d+$/.test(path))throw new Error('Open a completed Chess.com game page, or paste its PGN below.');
 const [result]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>Array.from(document.querySelectorAll('a[href]'),a=>a.href).map(h=>{try{const u=new URL(h);const m=u.hostname.endsWith('chess.com')&&u.pathname.match(/^\/member\/([a-z0-9_-]+)\/?$/i);return m&&m[1];}catch{return null}}).filter(Boolean).slice(0,20)});
 const names=[...new Set(result.result)].slice(0,8);if(!names.length)throw new Error('Could not find player names on this page. Paste the PGN below.');
 for(const name of names){
  const archiveResponse=await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(name)}/games/archives`,{credentials:'omit'});if(!archiveResponse.ok)continue;
  const list=await archiveResponse.json();if(!Array.isArray(list.archives))continue;
  for(const archive of list.archives.slice(-3).reverse()){
   let u;try{u=new URL(archive)}catch{continue}if(u.origin!=='https://api.chess.com'||!u.pathname.startsWith('/pub/player/'))continue;
   const response=await fetch(u.href,{credentials:'omit'});if(!response.ok)continue;const data=await response.json();if(!Array.isArray(data.games))continue;
   const found=data.games.find(game=>completedGame(game,path));if(found)return found.pgn;
  }
 }
 throw new Error('A completed public archive entry was not found. Paste the completed PGN below.');
}
async function openReview(pgn){
 if(!pgn||pgn.length>1000000||!completeResult.test(pgn))throw new Error('Paste a completed PGN of up to 1 MB with a Result header.');
 status.textContent='Opening Centipawn…';const result=await chrome.runtime.sendMessage({type:'OPEN_REVIEW',pgn});if(!result?.ok)throw new Error(result?.error||'Could not open the review page.');window.close();
}
document.getElementById('analyze').addEventListener('click',async()=>{try{status.textContent='Checking the public game archive…';await openReview(await publicGame());}catch(error){status.textContent=error instanceof Error?error.message:'Unable to import. Paste the PGN below.';document.querySelector('details').open=true;}});
document.getElementById('manual').addEventListener('click',async()=>{try{await openReview(input.value.trim())}catch(error){status.textContent=error instanceof Error?error.message:'Unable to import PGN.';}});
