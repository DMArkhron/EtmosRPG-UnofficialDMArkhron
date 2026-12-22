import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {SKILL_TYPES, ORIGIN_WORLDS, skillKind, choicesWith} from '../EtmosRPG-UnofficialDMArkhron/module/data-choices.mjs';

const read = path => readFileSync(new URL(`../EtmosRPG-UnofficialDMArkhron/${path}`, import.meta.url), 'utf8');

// skillKind tolera acento, caixa e prefixos como "Habilidade Prática".
for (const value of ['Prática', 'pratica', 'PRÁTICA', ' Habilidade Prática ']) assert.equal(skillKind(value), 'pratica', value);
for (const value of ['Teórica', 'teorica', 'TEÓRICA', 'Habilidade Teórica']) assert.equal(skillKind(value), 'teorica', value);
for (const value of ['', null, undefined, 'Mista', 'xyz']) assert.equal(skillKind(value), null, String(value));

// choicesWith marca a opção atual e preserva valores antigos fora da lista.
assert.deepEqual(choicesWith(SKILL_TYPES, 'Teórica').map(c => [c.value, c.selected]), [['Prática', false], ['Teórica', true]]);
assert.deepEqual(choicesWith(ORIGIN_WORLDS, 'Ambos').map(c => c.selected), [true, false, false]);
const legacy = choicesWith(SKILL_TYPES, 'pratica');
assert.equal(legacy.length, 3);
assert.deepEqual(legacy[0], {value: 'pratica', label: 'pratica (valor atual)', selected: true});
assert.equal(choicesWith(SKILL_TYPES, '').length, 2);
assert.equal(choicesWith(SKILL_TYPES, undefined).some(c => c.selected), false);

// Ficha Arcana: nenhum <label> pode envolver botões do contador (o clique no texto acionaria o primeiro botão).
const arcana = read('templates/actor-arcana.hbs');
for (const label of arcana.match(/<label\b[\s\S]*?<\/label>/g) ?? []) {
  assert.ok(!label.includes('data-action="arcanaResource"'), `label envolve botão de contador: ${label.slice(0, 80)}`);
}

// Ficha Arcana: botões de remover só aparecem para quem pode editar.
const outsideEditable = arcana.replace(/\{\{#if @root\.editable\}\}[\s\S]*?\{\{\/if\}\}/g, '');
assert.ok(!outsideEditable.includes('data-action="remove"'), 'botão remover fora do bloco editable na Ficha Arcana');
// A ficha clássica foi removida na 1.2.0.
assert.ok(!existsSync(new URL('../EtmosRPG-UnofficialDMArkhron/templates/actor.hbs', import.meta.url)), 'ficha clássica ainda presente');

// Ficha de item: tipo e procedência são selects, não texto livre.
const item = read('templates/item.hbs');
assert.ok(!/name="system\.tipo"[^>]*type="text"|type="text"[^>]*name="system\.tipo"/.test(item));
assert.ok(!/name="system\.mundo"[^>]*type="text"|type="text"[^>]*name="system\.mundo"/.test(item));
assert.ok(item.includes('<select name="system.tipo">') && item.includes('<select name="system.mundo">'));

// Gerador: só Origens carregam "mundo" (evita "· Ambos" em todas as opções).
const main = read('module/etmos.mjs');
assert.ok(main.includes("mundo:kind==='origem' ? (doc.system.mundo || 'Ambos') : ''"));
console.log('data-choices: ok');
