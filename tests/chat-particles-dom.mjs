// Optional browser regression: requires Playwright and a Chromium binary.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const source=await fs.readFile(new URL('../EtmosRPG-UnofficialDMArkhron/module/chat-particles.mjs',import.meta.url),'utf8');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try {
  const page=await browser.newPage();
  // This is the exact shape of an old conjuration card (before interactive buttons).
  await page.setContent('<div id="spell" class="chat-message"><div class="etmos-chat-particles"><span class="etmos-chat-token etmos-token-funcao"><span class="etmos-token-mark">F</span><span class="etmos-token-name">Marcar</span><code>Es</code></span><span class="etmos-chat-token etmos-token-complemento"><span class="etmos-token-mark">+</span><span class="etmos-token-name">Forma: objeto genérico</span><code>Sin</code></span></div></div><div id="other"><span class="etmos-chat-token">Unrelated</span></div>');
  await page.evaluate(async(source)=>{
    const {bindChatParticles}=await import('data:text/javascript,'+encodeURIComponent(source));
    window.references=[];
    const open=async reference=>window.references.push(reference);
    const message={flags:{etmos:{conjuration:{phrase:'Esuna Sin'}}}};
    const card=document.querySelector('#spell');
    bindChatParticles(message,card,open);bindChatParticles(message,card,open);
    bindChatParticles({},document.querySelector('#other'),open);
  },source);
  assert.equal(await page.locator('#spell button').count(),2);
  await page.getByRole('button',{name:'Consultar Marcar no compêndio'}).click();
  await page.getByRole('button',{name:'Consultar Forma: objeto genérico no compêndio'}).press('Enter');
  assert.deepEqual(await page.evaluate(()=>window.references),[{category:'funcao',code:'Es',name:'Marcar'},{category:'complemento',code:'Sin',name:'Forma: objeto genérico'}]);
  assert.equal(await page.locator('#other button').count(),0);
  console.log('PASS — older spell cards become accessible clickable buttons, exactly one handler per token, keyboard and mouse');
}finally{await browser.close();}
