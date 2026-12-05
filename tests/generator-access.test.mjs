import assert from 'node:assert/strict';
import {canCreateEtmosCharacter, mountEtmosGeneratorButton} from '../EtmosRPG-UnofficialDMArkhron/module/generator-access.mjs';

class Element {
  constructor(tagName, document, selectors=[]) {
    this.tagName=tagName; this.ownerDocument=document; this.selectors=selectors;
    this.children=[]; this.listeners={}; this.className='';
  }
  append(child) { child.parent=this; this.children.push(child); }
  prepend(child) { child.parent=this; this.children.unshift(child); }
  before(child) { child.parent=this.parent; this.parent.children.splice(this.parent.children.indexOf(this),0,child); }
  querySelector(selector) {
    const matches=element=>selector.split(', ').some(part=>element.selectors.includes(part) || (part.startsWith('.') && element.className.split(' ').includes(part.slice(1))));
    for(const child of this.children){if(matches(child))return child; const result=child.querySelector(selector);if(result)return result;}
    return null;
  }
  addEventListener(type,listener){this.listeners[type]=listener;}
  click(){this.listeners.click?.();}
}
const document={createElement:tag=>new Element(tag,document)};
const user=(allowed,isGM=false)=>({isGM,hasPermission:permission=>permission==='ACTOR_CREATE' && allowed});
assert.equal(canCreateEtmosCharacter(user(false,true)),true);
assert.equal(canCreateEtmosCharacter(user(true)),true);
assert.equal(canCreateEtmosCharacter(user(false)),false);
assert.equal(canCreateEtmosCharacter(undefined),false);

for(const [label,withHeader,withList] of [['GM',true,true],['player',true,true],['player without create header',false,true],['empty actor directory',false,false]]) {
  const root=new Element('aside',document);
  const header=withHeader?new Element('header',document,['.directory-header']):null;
  const list=withList?new Element('ol',document,['.directory-list']):null;
  if(header)root.append(header); if(list)root.append(list);
  let opened=0;
  const button=mountEtmosGeneratorButton(root,()=>opened++);
  assert.ok(button,label); assert.equal(button.type,'button');
  assert.match(button.innerHTML,/Gerar personagem ETMOS/);
  const row=root.querySelector('.etmos-generator-launch');
  assert.equal(row.parent,header??root);
  if(!header)assert.equal(root.children[0],row);
  assert.equal(mountEtmosGeneratorButton(root,()=>opened++),null,'no duplicate buttons');
  button.click(); assert.equal(opened,1,label);
}
console.log('PASS — generator availability for GM and players, missing headers, duplicate prevention and actor creation permission');
