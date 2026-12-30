import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {dataMock} from './foundry-data-mock.mjs';

const root = fileURLToPath(new URL('../EtmosRPG-UnofficialDMArkhron/', import.meta.url));
class MockApplication {
  async _prepareContext() {return {};}
  _onRender() {}
}
const registered = [];
const hooks = new Map();
globalThis.Hooks = {once:(event, fn)=>hooks.set(event,fn),on:()=>{}};
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.CONFIG = {Actor:{dataModels:{}},Item:{dataModels:{}}};
globalThis.foundry = {...dataMock,applications:{api:{ApplicationV2:MockApplication,HandlebarsApplicationMixin:Base=>Base},sheets:{ActorSheetV2:MockApplication,ItemSheetV2:MockApplication},apps:{DocumentSheetConfig:{registerSheet:(...args)=>registered.push(args)}}},documents:{Actor:globalThis.Actor,Item:globalThis.Item},utils:{deepClone:structuredClone,escapeHTML:value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}};
globalThis.fetch = async () => ({ok:true,json:async()=>JSON.parse(await fs.readFile(path.join(root,'glossary.json'),'utf8'))});
const {EtmosArcanaSheet, EtmosConjuration} = await import('../EtmosRPG-UnofficialDMArkhron/module/etmos.mjs');
const {glyph:glyphOf} = await import('../EtmosRPG-UnofficialDMArkhron/module/glyphs.mjs');
const partials={};globalThis.Handlebars={registerPartial:(name,body)=>{partials[name]=body;}};
hooks.get('init')();
// 1.2.0: a Ficha Arcana é a única ficha de ator e é a padrão
const actorSheets=registered.filter(args=>args[0]===globalThis.Actor);
assert.equal(actorSheets.length,1,'Only one actor sheet is registered');
assert.equal(actorSheets[0][2],EtmosArcanaSheet);
assert.equal(actorSheets[0][3].makeDefault,true);
assert.deepEqual(actorSheets[0][3].types,['personagem','criatura']);
assert.ok(partials.etmosGlyph,'Glyph partial is registered');
for(const action of ['roll','cast','remove','editItem','levelUp','toggleMilestone','claimBonus','arcanaResource','switchEtmosTab']) assert.equal(typeof EtmosArcanaSheet.DEFAULT_OPTIONS.actions[action],'function',action);
assert.deepEqual(EtmosArcanaSheet.PARTS.body.scrollable,[''],'Scroll position survives re-render');
for(const action of ['exportJSON','exportPDF','importJSON']) assert.equal(typeof EtmosArcanaSheet.DEFAULT_OPTIONS.actions[action],'function',action);
assert.deepEqual(EtmosArcanaSheet.DEFAULT_OPTIONS.window.controls.map(c=>[c.action,c.ownership]),[['exportJSON','OBSERVER'],['exportPDF','OBSERVER'],['importJSON','OWNER']],'Header menu: export for viewers, import only for owners');
assert.ok(EtmosArcanaSheet.TABS.includes('notas'));
await assert.rejects(fs.access(path.join(root,'templates/actor.hbs')),'Classic template removed');

assert.deepEqual(Object.keys(CONFIG.Actor.dataModels),['personagem','criatura'],'Actor data models are registered');
assert.deepEqual(Object.keys(CONFIG.Item.dataModels),['particula','habilidade','equipamento','origem'],'Item data models are registered');
const base = new CONFIG.Actor.dataModels.personagem().toObject();
const actor = {name:'Aurora Valen',img:'systems/etmos/assets/arcana-alma.svg',system:structuredClone(base),items:[],async update(changes){for(const [key,value] of Object.entries(changes)){let data=this;const segments=key.split('.');for(const segment of segments.slice(0,-1))data=data[segment];data[segments.at(-1)]=value;}}};
actor.system.atributos={corpo:3,mente:4,alma:2};actor.system.nivel=3;actor.system.idade=21;actor.system.empenho=3;actor.system.estresse.value=4;actor.system.estresse.max=6;actor.system.ferimentos.value=2;actor.system.ferimentos.max=5;
actor.system.marcos.fisico.marcos=3;actor.system.marcos.mental.marcos=5;actor.system.marcos.emocional.marcos=1;
actor.items=[{id:'a',type:'particula',name:'Alterar',img:'systems/etmos/assets/funcao.svg',system:{codigo:'Al',categoria:'funcao'}},{id:'b',type:'particula',name:'Aprisionar',img:'systems/etmos/assets/funcao.svg',system:{codigo:'Ar',categoria:'funcao'}},{id:'c',type:'particula',name:'Clima',system:{codigo:'Ayu',categoria:'objeto'}},{id:'d',type:'particula',name:'Luz',system:{codigo:'Lum',categoria:'caracteristica'}},{id:'e',type:'particula',name:'Variação',system:{codigo:'Ada',categoria:'complemento'}},{id:'f',type:'habilidade',name:'Conhecimento em História',img:'systems/etmos/assets/habilidade.svg',system:{tipo:'Teórica',bonus:2,descricao:'Conhecimento sobre eventos históricos.'}},{id:'g',type:'habilidade',name:'Sobrevivência',img:'systems/etmos/assets/habilidade.svg',system:{tipo:'Prática',bonus:2,descricao:'Conhecimentos práticos em ambientes naturais.'}},{id:'h',type:'origem',name:'Espírito Forte',img:'systems/etmos/assets/origem.svg',system:{mundo:'Ambos',descricao:'O personagem possui uma resistência espiritual especial.',detalhe:''}},
 {id:'i',type:'equipamento',name:'Lanterna de latão',img:'systems/etmos/assets/objeto.svg',system:{descricao:'Presente do avô. Ainda cheira a querosene.',quantidade:1,totem:false,frase:'',usos:{value:0,max:0}}},
 {id:'j',type:'equipamento',name:'Colar de dentes de jacaré',img:'systems/etmos/assets/arcana-objeto.svg',system:{descricao:'Totem de proteção feito na Academia.',quantidade:1,totem:true,frase:'Am Ivi',usos:{value:2,max:3}}}];
for(const item of actor.items) item.update=async function(changes){for(const [key,value] of Object.entries(changes)){let data=this;const segments=key.split('.');for(const segment of segments.slice(0,-1))data=data[segment];data[segments.at(-1)]=value;}};
actor.items.get=id=>actor.items.find(item=>item.id===id);
const chat=[];globalThis.ChatMessage={create:async data=>chat.push(data),getSpeaker:()=>({})};
globalThis.ui={notifications:{warn:message=>chat.push({warn:message})}};
const sheet = new EtmosArcanaSheet();sheet.document=actor;sheet.isEditable=true;
let context=await sheet._prepareContext({});
assert.deepEqual(context.attributes.map(a=>a.glyph.code),['PHYS','IMU','ANI'],'Attributes use their particles');
assert.equal(context.attributes[0].glyph.src,'systems/etmos/assets/particulas/PHYS.webp');
assert.equal(context.groups[3].items[0].glyph.src,'systems/etmos/assets/particulas/ADA.webp','Complements have glyphs');
assert.equal(glyphOf('Xyz').src,null,'Unknown codes fall back to text');
assert.deepEqual(context.arcanaResources.map(r=>r.glyph.code),['BHAS','HEM']);
assert.equal(context.glyphs.notas.code,'AZI');
assert.equal(context.floating[0].code,'AL','Known particles float first');
for(const f of context.floating) await fs.access(path.join(root,f.src.replace('systems/etmos/','')));
assert.equal(context.notesActive,false);assert.equal(context.system.anotacoes,'');
assert.equal(context.inventory.length,2);assert.equal(context.totemCount,1);assert.equal(context.glyphs.inventario.code,'EXA');
assert.deepEqual(context.inventory[1].phrase.map(g=>g.code),['AM','IVI']);assert.deepEqual(context.inventory[1].uses,{value:2,max:3,empty:false});
assert.equal(context.inventory[0].uses,null);assert.deepEqual(context.inventory[0].phrase,[]);
const act=(name,data)=>EtmosArcanaSheet.DEFAULT_OPTIONS.actions[name].call(sheet,{}, {dataset:data});
await act('inventoryQuantity',{id:'i',step:'1'});assert.equal(actor.items.get('i').system.quantidade,2);
await act('inventoryQuantity',{id:'i',step:'-1'});await act('inventoryQuantity',{id:'i',step:'-1'});await act('inventoryQuantity',{id:'i',step:'-1'});assert.equal(actor.items.get('i').system.quantidade,0,'Quantity never below zero');
await act('useTotem',{id:'j'});assert.equal(actor.items.get('j').system.usos.value,1);assert.match(chat.at(-1).content,/TOTEM DE ETMOS ATIVADO/);assert.match(chat.at(-1).content,/particulas\/AM\.webp/);assert.match(chat.at(-1).content,/Usos restantes: 1 de 3/);
await act('useTotem',{id:'j'});await act('useTotem',{id:'j'});assert.equal(actor.items.get('j').system.usos.value,0);assert.ok(chat.at(-1).warn,'Empty totem warns instead of posting');
await act('useTotem',{id:'i'});assert.ok(chat.at(-1).warn,'Ordinary items cannot be used as totems');
await act('shareInventoryItem',{id:'i'});assert.match(chat.at(-1).content,/ITEM DE INVENTÁRIO/);
actor.items.get('j').system.usos.value=2;actor.items.get('i').system.quantidade=1;
assert.equal(context.particleCount,5);assert.equal(context.totalMilestones,9);assert.equal(context.complexity,'Complexa');assert.equal(context.arcanaResources[0].maximum,8);assert.equal(context.arcanaResources[0].pips.filter(p=>p.marked).length,4);assert.equal(context.arcanaResources[1].maximum,5);assert.equal(context.milestones[1].angle,360);assert.equal(context.milestones[1].ready,true);
const adjust=(resource,data)=>EtmosArcanaSheet.adjustResource.call(sheet,{}, {dataset:{resource,...data}});
await adjust('estresse',{value:'5'});assert.equal(actor.system.estresse.value,5);
await adjust('estresse',{value:'5'});assert.equal(actor.system.estresse.value,4);
actor.system.estresse.max=8;actor.system.estresse.value=8;await Promise.all([adjust('estresse',{step:'1'}),adjust('estresse',{step:'1'})]);assert.equal(actor.system.estresse.value,10);assert.equal(actor.system.fadiga,2);
await adjust('ferimentos',{step:'-1'});assert.equal(actor.system.ferimentos.value,1);
await adjust('empenho',{step:'-1'});assert.equal(actor.system.empenho,2);assert.equal(actor.system.ferimentos.value,1);
actor.system.empenho=0;await adjust('empenho',{step:'-1'});assert.equal(actor.system.empenho,0);
await adjust('empenho',{step:'999'});assert.equal(actor.system.empenho,0);
sheet.isEditable=false;await adjust('estresse',{step:'1'});assert.equal(actor.system.estresse.value,10);sheet.isEditable=true;
actor.system.estresse.value=4;actor.system.ferimentos.value=2;actor.system.empenho=3;
context=await sheet._prepareContext({});
const manifest=JSON.parse(await fs.readFile(path.join(root,'system.json'),'utf8'));
assert.equal(manifest.id,'etmos');assert.match(manifest.version,/^1\.\d+\.\d+$/);assert.ok(manifest.styles.includes('styles/arcana.css'));
for(const file of [...manifest.styles,...manifest.esmodules])await fs.access(path.join(root,file));
// Conjuração: intenção opcional e runas das partículas no card do chat
const cast=new EtmosConjuration({actor});cast.close=async()=>{};cast.functionId='a';cast.objectId='c';cast.sequence=['e','d'];
const before=chat.length;await EtmosConjuration.send.call(cast,{}, {dataset:{}});
assert.equal(chat.length,before+1,'Spell posts without an intention');
const card=chat.at(-1).content;
assert.ok(!card.includes('INTENÇÃO'),'Empty intention is omitted from the card');
assert.match(card,/etmos-chat-runes/);
for(const code of ['AL','AYU','ADA','LUM']) assert.match(card,new RegExp(`particulas/${code}\\.webp`),code);
assert.ok(!/etmos-chat-rune[^>]*>[^<]*<span[^>]*><\/span><code>/.test(card) && !/<\/span><code>[^<]*<\/code><\/span><\/div><div class="etmos-chat-particles/.test(card),'Runes carry no code underneath');
assert.equal((card.match(/class="etmos-chat-rune /g)||[]).length,4);
assert.ok(!card.split('etmos-chat-particles')[0].includes('<code>'),'No code text under the runes');
assert.ok(card.indexOf('etmos-chat-runes')<card.indexOf('etmos-chat-particles'),'Runes appear right below the phrase');
cast.intention='Proteger a amiga';await EtmosConjuration.send.call(cast,{}, {dataset:{}});assert.match(chat.at(-1).content,/INTENÇÃO<\/small><p>Proteger a amiga/);
const castContext=await cast._prepareContext({});assert.deepEqual(castContext.runes.map(r=>r.code),['AL','AYU','ADA','LUM']);
console.log('PASS — sheet registration, inherited actions, attribute/complexity context, resources, fatigue, progression and access checks');
export {root, actor, sheet, context};
