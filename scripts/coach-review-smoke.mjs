import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { Chess } from 'chess.js';
import assert from 'node:assert/strict';
const server=await preview({preview:{host:'127.0.0.1',port:4180,strictPort:true}});
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']});
 const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('centipawn-depth','12'));
 await page.goto('http://127.0.0.1:4180/');
 await page.locator('textarea').fill('1. f3 e5 2. g4 Qh4# 0-1');
 await page.getByRole('button',{name:'Analyze',exact:true}).click();
 await page.locator('.status').getByText('5 / 5 positions analyzed').waitFor({timeout:120000});
 await page.locator('.movelist button').nth(2).click();
 const alternatives=page.locator('.review-alternative');
 await alternatives.getByRole('button',{name:'Played move g4',exact:true}).waitFor();
 assert.match(await page.locator('.bubble p').first().innerText(),/mate/i);
 assert.equal(await page.locator('.coach-arrow.coach-threat').count(),1);
 const best=alternatives.getByRole('button',{name:/^Best move /});
 const bestSan=(await best.getAttribute('aria-label')).replace('Best move ','');
 const expected=new Chess();expected.move('f3');expected.move('e5');const bestMove=expected.move(bestSan);
 await best.click();assert.equal(await best.getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator(`[aria-label="${bestMove.to} white ${bestMove.promotion??bestMove.piece}"] img`).count(),1);
 const next=alternatives.locator('.review-alt-continuation button').first();
 if(await next.count()){
  await next.click();assert.equal(await next.getAttribute('aria-pressed'),'true');
 }
 await alternatives.getByRole('button',{name:'Return to game'}).click();
 assert.equal(await page.locator('[aria-label="g4 white p"] img').count(),1);
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 if(process.env.COACH_MOBILE_SCREENSHOT)await page.screenshot({path:process.env.COACH_MOBILE_SCREENSHOT,fullPage:true});
 await page.setViewportSize({width:1280,height:900});
 if(process.env.COACH_DESKTOP_SCREENSHOT)await page.screenshot({path:process.env.COACH_DESKTOP_SCREENSHOT});
 await page.reload();
 await page.locator('textarea').fill('[SetUp "1"]\n[FEN "6k1/8/8/8/8/1q3r2/7Q/1N2K2R w - - 0 1"]\n\n1. Nd2 *');
 await page.getByRole('button',{name:'Analyze',exact:true}).click();
 await page.locator('.status').getByText('2 / 2 positions analyzed').waitFor({timeout:120000}).catch(async e=>{console.error('Fork fixture state:',await page.locator('body').innerText());throw e});await page.locator('.movelist button').first().click();
 assert.match(await page.locator('.bubble p').first().innerText(),/b3.*f3|f3.*b3/);
 assert.equal(await page.locator('.coach-arrow.coach-attack').count(),2);
 assert.ok(await page.locator('.coach-arrow.coach-defense').count()>=1);
 await page.getByRole('button',{name:'Settings'}).click();await page.getByLabel('Coach arrows').uncheck();assert.equal(await page.locator('.coach-arrows').count(),0);await page.getByLabel('Coach arrows').check();await page.getByRole('button',{name:'Settings'}).click();
 if(process.env.COACH_FORK_SCREENSHOT)await page.screenshot({path:process.env.COACH_FORK_SCREENSHOT});
 assert.deepEqual(errors,[]);console.log('Coach review smoke passed: real Stockfish mate, alternative replay, mobile, fork, defense and annotation toggle.');
}finally{await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
