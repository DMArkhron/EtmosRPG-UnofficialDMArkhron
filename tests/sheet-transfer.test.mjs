import assert from 'node:assert/strict';
const {exportFileName, actorExportData, prepareImport, applyImport, EXPORT_FORMAT} = await import('../EtmosRPG-UnofficialDMArkhron/module/sheet-transfer.mjs');
const {htmlToText} = await import('../EtmosRPG-UnofficialDMArkhron/module/sheet-pdf.mjs');

// Nome de arquivo
assert.equal(exportFileName('Cael do Remanso', 'json'), 'etmos-cael-do-remanso.json');
assert.equal(exportFileName('Jaçanã Ávila!!', 'pdf'), 'etmos-jacana-avila.pdf');
assert.equal(exportFileName('', 'json'), 'etmos-ficha.json');

// Exportação: sem dono, permissões nem pasta; com metadados
const saved = {
  _id: 'AAAAAAAAAAAAAAAA', name: 'Cael', type: 'personagem', img: 'worlds/x/cael.webp', folder: 'FFFFFFFFFFFFFFFF', sort: 100,
  ownership: {default: 0, userA: 3}, flags: {core: {sheetClass: 'etmos.EtmosSheet'}, outro: {a: 1}},
  system: {atributos: {corpo: 2, mente: 3, alma: 1}, nivel: 2, anotacoes: '<p>Oi</p>'},
  prototypeToken: {name: 'Cael', texture: {src: 'worlds/x/cael-token.webp'}},
  items: [
    {_id: 'BBBBBBBBBBBBBBBB', name: 'Revelar', type: 'particula', system: {codigo: 'Il', categoria: 'funcao'}, ownership: {default: 0}, _stats: {systemId: 'etmos'}},
    {_id: 'curto', name: 'Lanterna', type: 'equipamento', system: {quantidade: 2}},
    {_id: 'CCCCCCCCCCCCCCCC', name: 'Arma de outro sistema', type: 'weapon', system: {}},
    {name: '', type: 'habilidade', system: {}}
  ],
  effects: [], _stats: {systemId: 'etmos', systemVersion: '1.2.1'}
};
const exported = actorExportData({toObject: () => structuredClone(saved)}, '1.3.0');
assert.equal(exported.ownership, undefined); assert.equal(exported.folder, undefined); assert.equal(exported.sort, undefined);
assert.equal(exported.flags.etmos.export.format, EXPORT_FORMAT); assert.equal(exported.flags.etmos.export.version, '1.3.0');
assert.equal(exported.items.length, 4); assert.equal(exported.flags.outro.a, 1);

// Importação: erros claros
const target = {type: 'personagem', name: 'Ficha vazia'};
assert.match(prepareImport('{nao e json', target).error, /\.json válido/);
assert.match(prepareImport('[]', target).error, /não contém uma ficha/);
assert.match(prepareImport(JSON.stringify({...saved, _stats: {systemId: 'dnd5e'}}), target).error, /outro sistema \(dnd5e\)/);
assert.match(prepareImport(JSON.stringify({name: 'x', type: 'npc', system: {abilities: {}}}), target).error, /não contém uma ficha do ETMOS/);
assert.match(prepareImport(JSON.stringify(saved), {type: 'criatura'}).error, /de um personagem, e esta ficha é de uma criatura/);

// Importação: válida, a partir do arquivo exportado
const prepared = prepareImport(JSON.stringify(exported), target);
assert.ok(prepared.ok, prepared.error);
assert.deepEqual(prepared.system.atributos, {corpo: 2, mente: 3, alma: 1});
assert.equal(prepared.update.name, 'Cael'); assert.equal(prepared.update.img, 'worlds/x/cael.webp');
assert.equal(prepared.update['prototypeToken.texture.src'], 'worlds/x/cael-token.webp');
assert.equal(prepared.update['prototypeToken.name'], 'Cael');
assert.equal(prepared.update.ownership, undefined, 'Ownership is never imported');
assert.equal(prepared.update.flags.core.sheetClass, undefined, 'Old sheet choice is dropped');
assert.equal(prepared.update.flags.etmos?.export, undefined, 'Export metadata is not stored');
assert.equal(prepared.items.length, 2, 'Only valid ETMOS items are imported');
assert.equal(prepared.items[0]._id, 'BBBBBBBBBBBBBBBB'); assert.equal(prepared.items[0].ownership, undefined); assert.equal(prepared.items[0]._stats, undefined);
assert.equal(prepared.items[1]._id, undefined, 'Invalid ids are dropped');
assert.deepEqual(prepared.summary, {name: 'Cael', particles: 1, skills: 0, origins: 0, inventory: 1, version: '1.3.0'});
// Exportação nativa do Foundry (sem metadados ETMOS) também é aceita
assert.ok(prepareImport(JSON.stringify(saved), target).ok);

// Aplicar: troca o system inteiro, mescla o resto e substitui os itens
const calls = [];
const actor = {
  items: [{id: 'old1'}, {id: 'old2'}], effects: [],
  update: async (data, options) => calls.push(['update', data, options]),
  deleteEmbeddedDocuments: async (type, ids) => calls.push(['delete', type, ids]),
  createEmbeddedDocuments: async (type, list, options) => calls.push(['create', type, list.length, options])
};
await applyImport(actor, prepared);
assert.deepEqual(calls[0][2], {diff: false, recursive: false}); assert.deepEqual(Object.keys(calls[0][1]), ['system']);
assert.equal(calls[1][0], 'update'); assert.equal(calls[1][2], undefined, 'Name, image and flags are merged, not replaced');
assert.deepEqual(calls[2], ['delete', 'Item', ['old1', 'old2']]);
assert.deepEqual(calls[3], ['create', 'Item', 2, {keepId: true}]);

// Notas (HTML do editor) viram texto para o PDF
assert.equal(htmlToText('<h2>Pistas</h2><p>O farol <strong>apaga</strong></p><ul><li>Jaci</li><li>@UUID[Actor.x]{Marina}</li></ul>'), 'Pistas\nO farol apaga\n• Jaci\n• Marina');
assert.equal(htmlToText(''), '');

console.log('PASS — export file names, export metadata, import validation (json, system, type), item filtering, ownership kept, apply order, notes to text');
