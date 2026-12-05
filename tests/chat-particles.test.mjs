import assert from 'node:assert/strict';
import {findChatParticle,openChatParticle} from '../EtmosRPG-UnofficialDMArkhron/module/chat-particles.mjs';

const player={id:'player',isGM:false};
const opened=[];
function mockPack(name, category, code, label, {visible=true, allowed=true, itemAllowed=true, flat=false, indexCode=true}={}) {
  const item={type:'particula',name:label,system:{categoria:category,codigo:code},testUserPermission:()=>itemAllowed,sheet:{render:()=>opened.push('item:'+label)}};
  const entry={_id:'original',type:'particula',name:label,...(indexCode?(flat?{'system.codigo':code}:{system:{codigo:code}}):{})};
  return {visible,testUserPermission:()=>allowed,async getIndex(options){assert.ok(options.fields.includes('system.codigo'));return new Map([['original',entry]]);},async getDocument(id){assert.equal(id,'original');return item;},render:()=>opened.push('pack:'+name),item};
}
const functionPack=mockPack('funcao','funcao','Es','Marcar');
const objectPack=mockPack('objeto','objeto','Una','Sentido',{flat:true});
const featurePack=mockPack('caracteristica','caracteristica','Alui','Ilusão',{indexCode:false});
const complementPacks=['complemento','complemento-n2','complemento-n3','complemento-n4'].map((name,i)=>mockPack(name,'complemento',['Sin','N2','N3','N4'][i],['Forma: objeto genérico','Nível 2','Nível 3','Nível 4'][i]));
const packs=new Map([['etmos.funcao',functionPack],['etmos.objeto',objectPack],['etmos.caracteristica',featurePack],...complementPacks.map((p,i)=>['etmos.complemento'+(i?'-n'+(i+1):''),p])]);
for(const [category,code,name,expected] of [['funcao','es','Marcar',functionPack],['objeto','UNA','Sentido',objectPack],['caracteristica','alui','Ilusão',featurePack],...complementPacks.map(p=>['complemento',p.item.system.codigo,p.item.name,p])]) {
  const result=await findChatParticle({category,code,name},packs,player);
  assert.equal(result.pack,expected);
  assert.equal(result.item,expected.item);
}
assert.equal(await findChatParticle({category:'objeto',code:'Es',name:'Marcar'},packs,player),null);
assert.equal(await findChatParticle({category:'funcao',code:'wrong',name:'Marcar'},packs,player),null);
const locked=mockPack('funcao','funcao','Es','Marcar',{allowed:false});locked.getIndex=()=>{throw Error('Hidden pack must not be read');};
assert.equal(await findChatParticle({category:'funcao',code:'Es',name:'Marcar'},new Map([['etmos.funcao',locked]]),player),null);
const restrictedItem=mockPack('funcao','funcao','Es','Marcar',{itemAllowed:false});
assert.equal(await findChatParticle({category:'funcao',code:'Es',name:'Marcar'},new Map([['etmos.funcao',restrictedItem]]),player),null);
globalThis.game={packs,user:player};
const warnings=[];globalThis.ui={notifications:{warn:message=>warnings.push(message),error:message=>assert.fail(message)}};
assert.equal(await openChatParticle({category:'funcao',code:'Es',name:'Marcar'}),true);
assert.deepEqual(opened,['pack:funcao','item:Marcar']);
assert.equal(await openChatParticle({category:'funcao',code:'Invalid',name:'Ausente'}),false);
assert.equal(warnings.length,1);
console.log('PASS — original compendium lookup, all four complement levels, legacy index, permissions, local windows and missing entries');
