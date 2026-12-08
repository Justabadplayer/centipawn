const APP_URL='https://centipawn-analysis.pages.dev/';
const completeResult=/^\s*\[Result\s+"(1-0|0-1|1\/2-1\/2)"\]\s*$/m;
chrome.runtime.onMessage.addListener((message,sender,respond)=>{
 if(sender.id!==chrome.runtime.id||message?.type!=='OPEN_REVIEW'||typeof message.pgn!=='string'||message.pgn.length>1000000||!completeResult.test(message.pgn)){return false;}
 (async()=>{const tab=await chrome.tabs.create({url:APP_URL,active:true});const tabId=tab.id;if(tabId==null)throw new Error('Could not open the review tab.');
  await new Promise((resolve,reject)=>{let timer;function onUpdate(id,change){if(id===tabId&&change.status==='complete'){clearTimeout(timer);chrome.tabs.onUpdated.removeListener(onUpdate);resolve();}}chrome.tabs.onUpdated.addListener(onUpdate);timer=setTimeout(()=>{chrome.tabs.onUpdated.removeListener(onUpdate);reject(new Error('The review page took too long to open.'));},20000);chrome.tabs.get(tabId).then(current=>{if(current.status==='complete')onUpdate(tabId,{status:'complete'});}).catch(reject);});
  await chrome.scripting.executeScript({target:{tabId},func:(game)=>{if(location.origin==='https://centipawn-analysis.pages.dev')window.postMessage({type:'CENTIPAWN_EXTENSION_PGN',pgn:game},location.origin)},args:[message.pgn]});
 })().then(()=>respond({ok:true}),error=>respond({ok:false,error:error instanceof Error?error.message:'Could not open Centipawn.'}));return true;
});
