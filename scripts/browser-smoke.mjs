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
 await page.getByRole('button',{name:'Settings'}).click();await page.locator('select').first().selectOption('12');await page.getByRole('button',{name:'Settings'}).click();
 await page.locator('.status').getByText('5 / 5 positions analyzed').waitFor({timeout:90000});
 assert.notEqual(await page.locator('.eval-number').innerText(),'—');await page.getByRole('button',{name:'Explain',exact:true}).click();assert.equal(await page.locator('.arrows').count(),1);
 await page.locator('.movelist button').first().click();assert.match(await page.locator('.bubble').innerText(),/e4/);assert.equal(await page.locator('.clock').last().innerText(),'0:04:59');
 await page.getByRole('button',{name:'Flip board'}).first().click();assert.match(await page.locator('.board .square').first().getAttribute('aria-label'),/^h1/);
 await page.locator('.controls button').first().click();await page.getByRole('button',{name:'e2 white p'}).click();await page.getByRole('button',{name:'e4',exact:true}).click();assert.match(await page.locator('.variation').innerText(),/e4/);
 await page.getByRole('button',{name:'Return to game'}).click();assert.equal(await page.locator('.variation').count(),0);
 assert.deepEqual(errors,[]);console.log('Browser smoke test passed: PGN error, real Stockfish, clocks, board flip, navigation and variation.');
} finally {await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
