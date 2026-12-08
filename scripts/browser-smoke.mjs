import { chromium } from '@playwright/test';
import { preview } from 'vite';
import assert from 'node:assert/strict';
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}});
const executablePath=process.env.CHROMIUM_PATH || undefined;
let browser;
try {
 browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('centipawn-depth','12'));
 await page.goto('http://127.0.0.1:4173/');
 await page.locator('textarea').fill('1. e5 *');await page.getByRole('button',{name:'Analyze',exact:true}).click();assert.match(await page.locator('[role=alert]').innerText(),/Could not read/);
 await page.locator('textarea').fill('[White "Ralf"]\n[Black "Test"]\n[Result "1-0"]\n\n1. e4 {[%clk 0:04:59]} e5 2. Nf3 Nc6 1-0');await page.getByRole('button',{name:'Analyze',exact:true}).click();
 await page.getByRole('button',{name:'Settings'}).click();await page.locator('select').first().selectOption('12');await page.getByLabel('Pieces').selectOption('classic');assert.equal(await page.locator('.piece-image img').count(),0);await page.getByLabel('Pieces').selectOption('illustrated');assert.equal(await page.evaluate(()=>localStorage.getItem('centipawn-piece-style')),'illustrated');await page.getByRole('button',{name:'Settings'}).click();
 assert.equal(await page.locator('.piece-image img').count(),32);for(const id of ['wp','wn','wb','wr','wq','wk','bp','bn','bb','br','bq','bk']){const response=await page.request.get(`http://127.0.0.1:4173/pieces/illustrated/${id}.png`);assert.equal(response.status(),200)}
 await page.screenshot({path:'/tmp/centipawn-illustrated.png'});
 await page.locator('.status').getByText('5 / 5 positions analyzed').waitFor({timeout:90000});
 assert.deepEqual(await page.locator('.coord.rank').allTextContents(),['8','7','6','5','4','3','2','1']);assert.deepEqual(await page.locator('.coord.file').allTextContents(),['a','b','c','d','e','f','g','h']);
 await page.getByRole('button',{name:'Highlights'}).click();
 assert.equal(await page.locator('.summary-row button').count(),0);
 assert.equal(await page.locator('button.summary-row').count(),10);
 assert.deepEqual(await page.locator('button.summary-row > span:first-child').allTextContents(),['Brilliant','Great','Book','Best','Excellent','Good','Inaccuracy','Mistake','Miss','Blunder']);
 assert.equal(await page.locator('button.summary-row').first().locator('svg circle').getAttribute('fill'),'#26C2A3');
 assert.match(await page.locator('.summary-value').first().innerText(),/\d+\.\d%/);
 await page.screenshot({path:'/tmp/centipawn-highlights.png'});
 assert.equal(await page.locator('.category-row').count(),4);await page.setViewportSize({width:390,height:844});assert.equal(await page.locator('button.summary-row').count(),10);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);await page.setViewportSize({width:1280,height:720});
 await page.getByRole('button',{name:'Highlights'}).click();
 assert.notEqual(await page.locator('.eval-number').innerText(),'—');await page.getByRole('button',{name:'Explain',exact:true}).click();assert.equal(await page.locator('.arrows').count(),1);
 await page.locator('.movelist button').first().click();assert.equal(await page.locator('.square[aria-label=\"e4 white p\"] .badge').count(),1);assert.equal(await page.locator('.square[aria-label=\"e4 white p\"] img').count(),1);assert.match(await page.locator('.bubble').innerText(),/e4/);assert.equal(await page.locator('.clock').last().innerText(),'0:04:59');
 await page.getByRole('button',{name:'Flip board'}).first().click();assert.match(await page.locator('.board .square').first().getAttribute('aria-label'),/^h1/);assert.deepEqual(await page.locator('.coord.rank').allTextContents(),['1','2','3','4','5','6','7','8']);assert.deepEqual(await page.locator('.coord.file').allTextContents(),['h','g','f','e','d','c','b','a']);
 await page.locator('.controls button').first().click();await page.getByRole('button',{name:'e2 white p'}).locator('.piece').dragTo(page.locator('.board').getByRole('button',{name:'e4',exact:true}));assert.match(await page.locator('.variation').innerText(),/e4/);
 await page.locator('.controls button').nth(1).click();assert.equal(await page.locator('[aria-label="e2 white p"] img').count(),1);await page.locator('.controls button').nth(3).click();assert.equal(await page.locator('[aria-label="e4 white p"] img').count(),1);
 await page.locator('.variation').getByText('Analyzing variation…').waitFor({state:'hidden',timeout:90000});assert.ok(await page.locator('.engine-line button').count()>0);await page.locator('.engine-line button').first().click();assert.equal(await page.locator('.variation button.variation-active').count(),1);
 await page.getByRole('button',{name:'Return to game'}).click();assert.equal(await page.locator('.variation').count(),0);
 await page.locator('header button').first().click();await page.locator('textarea').fill('1. e4 d5 2. exd5 Qxd5 *');await page.getByRole('button',{name:'Analyze',exact:true}).click();await page.locator('.movelist button').nth(2).click();assert.equal(await page.locator('.square[aria-label=\"d5 white p\"] img[src$=\"wp.png\"]').count(),1);
 await page.locator('header button').first().click();await page.locator('textarea').fill('[SetUp \"1\"]\n[FEN \"7k/P7/8/8/8/8/8/7K w - - 0 1\"]\n\n1. a8=Q+ *');await page.getByRole('button',{name:'Analyze',exact:true}).click();await page.getByRole('button',{name:'a7 white p'}).click();await page.locator('.board').getByRole('button',{name:'a8',exact:true}).click();assert.equal(await page.locator('.promotion-piece').count(),4);await page.locator('.promotion button').first().click();assert.equal(await page.locator('[aria-label=\"a8 white q\"] img').count(),1);
 assert.deepEqual(errors,[]);console.log('Browser smoke test passed: assets, preference, PGN, Stockfish, coordinates, icons, drag, capture, promotion and board flip.');
} finally {await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
