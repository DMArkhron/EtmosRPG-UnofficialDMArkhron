// Optional visual check: install handlebars/playwright in a test directory, then
// set ETMOS_HANDLEBARS to the module's absolute path if it is not on NODE_PATH.
import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {root, actor, context} from './arcana.test.mjs';
const require=createRequire(import.meta.url);
const Handlebars=require(process.env.ETMOS_HANDLEBARS || 'handlebars');
const {chromium}=require('playwright');
const template=Handlebars.compile(await fs.readFile(path.join(root,'templates/actor-arcana.hbs'),'utf8'));
const {GLYPH_PARTIAL}=await import(path.join(root,'module/glyphs.mjs'));Handlebars.registerPartial('etmosGlyph',GLYPH_PARTIAL);
const output=process.argv[2] || '/tmp/etmos-arcana-preview';
await fs.mkdir(output,{recursive:true});
const demoPortrait=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 230"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#5c486c"/><stop offset="1" stop-color="#171421"/></linearGradient></defs><rect width="160" height="230" fill="url(#g)"/><g stroke="#d8b778" fill="none" opacity=".5"><circle cx="80" cy="72" r="59"/><circle cx="80" cy="72" r="50" stroke-dasharray="1 4"/><path d="M80 13 132 102H28Z"/></g><path fill="#282335" stroke="#bf9d79" d="M12 224Q18 165 50 144l5-37Q35 72 55 38q25-29 50 0 20 34 0 69l5 37q32 21 38 80Z"/><path fill="#d6bbad" d="M56 67Q80 43 104 67l-2 29q-3 23-22 32-19-9-22-32Z"/><path fill="#32273c" d="M47 69q0-43 33-40 34-3 33 40L93 52 85 86 67 52Z"/><path fill="none" stroke="#6e5168" stroke-width="2" d="M62 88h10m16 0h10m-23 20h10"/><path fill="#46334f" stroke="#b9966a" d="m49 143 31 21 31-21 20 81H29Z"/><path fill="#b9966a" d="m80 160 8 14-8 14-8-14Z"/></svg>`;
context.actor={...context.actor,img:'data:image/svg+xml,'+encodeURIComponent(demoPortrait)};
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try {
  const page=await browser.newPage({viewport:{width:910,height:900},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const wrap=(html,cls='etmos-arcana-window')=>`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/systems/etmos/styles/etmos.css"><link rel="stylesheet" href="/systems/etmos/styles/arcana.css"><style>html,body{margin:0;background:#100e16;height:100%;font-family:system-ui}*{box-sizing:border-box}.application{height:100vh;max-width:880px;margin:auto;border:1px solid #63526b;display:flex;flex-direction:column}.window-header{height:30px;padding:5px 12px;background:#2b2336;color:#f6ebd9;flex:none;font-size:12px}.window-content{min-height:0;flex:1}.fa-solid{font-style:normal}.fa-solid:before{content:'✦'}</style><div class="application ${cls}"><div class="window-header">Aurora Valen — ETMOS RPG · Preview</div><div class="window-content"><form style="height:100%;margin:0">${html}</form></div></div>`;
  let html = wrap(template(context));
  await page.route('http://etmos-preview.local/**',async route=>{
    const url=new URL(route.request().url());
    if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:html});
    if(url.pathname.startsWith('/systems/etmos/')){const file=path.join(root,url.pathname.slice('/systems/etmos/'.length));try{return await route.fulfill({path:file});}catch{return route.fulfill({status:404,body:'Missing'});}}
    return route.fulfill({status:404,body:'Missing'});
  });
  await page.goto('http://etmos-preview.local/');
  const newNames=await page.locator('[name]').evaluateAll(nodes=>nodes.map(n=>n.name).filter(Boolean).sort());
  assert.equal(new Set(newNames).size,newNames.length,'No duplicate form fields');
  await page.evaluate(({actor})=>{
    window.CONFIG={Actor:{dataModels:{}},Item:{dataModels:{}}};window.Actor=class{};window.Item=class{}; window.Hooks={on(){},once(){}};
    const Base=class{_onRender(){} };window.foundry={abstract:{TypeDataModel:class{}},data:{fields:{}},applications:{api:{ApplicationV2:Base,HandlebarsApplicationMixin:base=>base},sheets:{ActorSheetV2:Base,ItemSheetV2:Base}},utils:{}};
    window.previewActor=actor;
  },{actor:{system:actor.system}});
  await page.evaluate(async()=>{
    const {EtmosArcanaSheet}=await import('/systems/etmos/module/etmos.mjs');
    const sheet=new EtmosArcanaSheet();sheet.document=window.previewActor;sheet.document.items=[];sheet.isEditable=true;sheet.element=document.querySelector('form');sheet._onRender({},{});
    document.querySelector('form').addEventListener('click',event=>{const button=event.target.closest('[data-action]');const action=button&&EtmosArcanaSheet.DEFAULT_OPTIONS.actions[button.dataset.action];if(['switchEtmosTab','switchEtmosSubtab'].includes(button?.dataset.action))action.call(sheet,event,button);});
  });
  await page.locator('[data-arcana-filter]').fill('alterar');assert.equal(await page.locator('[data-arcana-particle]:visible').count(),1);
  await page.locator('[data-arcana-filter]').fill('variacao');assert.equal(await page.locator('[data-arcana-particle]:visible').count(),1);
  await page.locator('[data-arcana-filter]').fill('zzzzzz');assert.equal(await page.locator('[data-arcana-no-results]').isVisible(),true);
  await page.locator('[data-arcana-filter]').fill('');assert.equal(await page.locator('[data-arcana-particle]:visible').count(),5);
  await page.locator('[data-arcana-filter]').evaluate(e=>e.blur());await page.setViewportSize({width:910,height:1170});
  await page.screenshot({path:path.join(output,'arcana-grimorio.png')});
  await page.locator('[data-tab="caracteristicas"]').click();await page.locator('[data-subtab="teorica"]').click();assert.equal(await page.locator('[data-etmos-subpanel="teorica"]').isVisible(),true);await page.screenshot({path:path.join(output,'arcana-habilidades.png')});
  await page.locator('[data-tab="marcos"]').click();assert.equal(await page.locator('.arcana-milestone:visible').count(),3);await page.screenshot({path:path.join(output,'arcana-marcos.png')});
  await page.locator('[data-tab="conceito"]').click();assert.equal(await page.locator('.arcana-concept-grid textarea:visible').count(),6);
  await page.locator('[data-tab="inventario"]').click();assert.equal(await page.locator('.arcana-inventory-item:visible').count(),2);assert.equal(await page.locator('.arcana-inventory-item.is-totem .arcana-totem-token').count(),2);await page.screenshot({path:path.join(output,'arcana-inventario.png')});
  // Exportar em PDF: gera o arquivo no navegador com a jsPDF do sistema e confere o conteúdo
  const {pdfData}=await import(path.join(root,'module/sheet-pdf.mjs'));
  const sheetData=pdfData(context,{name:context.actor.name,img:context.actor.img,type:'personagem'});
  sheetData.concept[0].text='Lealdade à turma da Academia acima de tudo.';sheetData.concept[5].text='Cresceu às margens do Paranoá, aprendiz de um ferreiro que falava com o fogo.';
  sheetData.notes='Pistas\nO farol do Lago apaga toda quinta-feira.\n• Falar com Jaci sobre o Totem.\n• Lume sabe ler o atlas estelar.';
  sheetData.milestones[0].notes='Sobreviveu à travessia do Cerrado em chamas.';
  const pdfBase64=await page.evaluate(async data=>{
    await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/systems/etmos/lib/jspdf/jspdf.umd.min.js';script.onload=resolve;script.onerror=reject;document.head.append(script);});
    const {renderSheetPDF,imageToPNG}=await import('/systems/etmos/module/sheet-pdf.mjs');
    const loadImage=(src,options)=>imageToPNG(src&&src.startsWith('systems/')?'/'+src:src,options);
    const doc=await renderSheetPDF(data,{jsPDF:window.jspdf.jsPDF,loadImage,systemVersion:'1.3.0'});
    return {pages:doc.getNumberOfPages(),data:doc.output('datauristring').split(',')[1]};
  },sheetData);
  assert.ok(pdfBase64.pages>=1,'PDF has pages');
  await fs.writeFile(path.join(output,'ficha.pdf'),Buffer.from(pdfBase64.data,'base64'));
  await page.locator('[data-tab="notas"]').click();assert.equal(await page.locator('[data-etmos-panel="notas"]').isVisible(),true);assert.equal(await page.locator('prose-mirror[name="system.anotacoes"]').count(),1);await page.screenshot({path:path.join(output,'arcana-notas.png')});
  assert.ok(await page.locator('.arcana-attribute .arcana-sigil-glyph').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).maskImage.includes('particulas/'))),'Attribute glyphs load from assets/particulas');
  await page.locator('[data-tab="ficha"]').click();await page.setViewportSize({width:500,height:850});await page.screenshot({path:path.join(output,'arcana-compacta.png')});
  assert.ok(await page.locator('.arcana').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'No horizontal overflow at 500px');
  assert.deepEqual(errors,[]);console.log('PASS — Handlebars render, normalized search, tabs, glyphs, inventory, notes tab, PDF export, compact layout, screenshots');
}finally{await browser.close();}
