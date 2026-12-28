import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {dataMock} from './foundry-data-mock.mjs';

globalThis.foundry = {...dataMock, utils: {deepClone: structuredClone}};
const {ACTOR_MODELS, ITEM_MODELS, preparedSystem} = await import('../EtmosRPG-UnofficialDMArkhron/module/data-models.mjs');
const read = async file => JSON.parse(await fs.readFile(new URL(file, import.meta.url), 'utf8'));
const old = await read('./fixtures/template-1.2.0.json');
const manifest = await read('../EtmosRPG-UnofficialDMArkhron/system.json');

// Mesmos tipos e mesmos valores iniciais do template.json da 1.2.0
assert.deepEqual(Object.keys(ACTOR_MODELS), old.Actor.types);
assert.deepEqual(Object.keys(ITEM_MODELS), old.Item.types);
assert.deepEqual(Object.keys(manifest.documentTypes.Actor), old.Actor.types);
assert.deepEqual(Object.keys(manifest.documentTypes.Item), old.Item.types);
for (const type of old.Actor.types) assert.deepEqual(new ACTOR_MODELS[type]().toObject(), old.Actor.templates.base, type);
for (const type of old.Item.types) assert.deepEqual(new ITEM_MODELS[type]().toObject(), old.Item[type], type);
await assert.rejects(fs.access(new URL('../EtmosRPG-UnofficialDMArkhron/template.json', import.meta.url)), 'template.json removido');

// Dados salvos atravessam o modelo sem perda
const {personagem: Actor} = ACTOR_MODELS;
const saved = structuredClone(old.Actor.templates.base);
Object.assign(saved, {nivel: 3, idade: 21, empenho: 2, anotacoes: '<p>@UUID[Actor.x]{Iara}</p>', reacao: false});
saved.marcos.mental = {marcos: 5, pontos: 0, notas: 'ok', bonus: 'attribute'};
saved.estresse = {value: 9, max: 6, mode: 'manual', bonus: 1, manualMax: 7};
assert.deepEqual(new Actor(saved).toObject(), {...saved, idade: '21'});

// Texto em campo numérico não invalida o documento; limite manual vazio continua vazio
const legacy = new Actor({nivel: 'x', atributos: {corpo: '3', mente: '', alma: 'dois'}, estresse: {manualMax: ''}}).toObject();
assert.equal(legacy.nivel, 1);
assert.deepEqual(legacy.atributos, {corpo: 3, mente: 0, alma: 0});
assert.equal(legacy.estresse.manualMax, null);

// Atualização parcial: a migração não inventa chaves
assert.deepEqual(Actor.migrateData({empenho: '4'}), {empenho: 4});
assert.deepEqual(Actor.migrateData({}), {});

// As fichas recebem os valores derivados, não só os salvos
const item = {system: new ITEM_MODELS.particula({codigo: 'Al'})};
item.system.descricao = 'do glossário';
assert.equal(preparedSystem(item).descricao, 'do glossário');
assert.equal(item.system.toObject().descricao, '');

console.log('PASS — data models: defaults, saved data, legacy values, partial updates and derived data');
