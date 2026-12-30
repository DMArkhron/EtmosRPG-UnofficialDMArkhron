/**
 * Exportar e importar a ficha de personagem em .json.
 *
 * A exportação leva o ator inteiro (dados, retrato e itens: partículas, habilidades, origens e
 * inventário). A importação substitui os dados e os itens da ficha aberta, mas mantém o dono,
 * as permissões e a pasta do ator, para que o jogador não perca o acesso à própria ficha.
 */

export const EXPORT_FORMAT = 'etmos-ficha';
const ITEM_TYPES = new Set(['particula', 'habilidade', 'origem', 'equipamento']);
const ACTOR_LABELS = {personagem: 'um personagem', criatura: 'uma criatura'};
const ID_PATTERN = /^[a-zA-Z0-9]{16}$/;

/** Nome de arquivo seguro: "etmos-cael-do-remanso.json". */
export function exportFileName(name, extension) {
  const slug = String(name ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'ficha';
  return `etmos-${slug}.${extension}`;
}

/** Dados exportados: o ator com seus itens, sem dono, permissões nem pasta deste mundo. */
export function actorExportData(actor, systemVersion = '') {
  const data = actor.toObject();
  delete data.ownership;
  delete data.folder;
  delete data.sort;
  data.flags ??= {};
  data.flags.etmos = {...(data.flags.etmos ?? {}), export: {format: EXPORT_FORMAT, version: systemVersion, exportedAt: new Date().toISOString()}};
  return data;
}

/**
 * Lê e confere um arquivo .json antes de importar. Não altera nada.
 * Devolve {ok:true, system, update, items, effects, summary} ou {ok:false, error}.
 * system substitui o bloco de dados inteiro; update (nome, retrato, flags, token) é mesclado.
 */
export function prepareImport(text, actor) {
  let data;
  try { data = typeof text === 'string' ? JSON.parse(text) : text; }
  catch { return {ok: false, error: 'O arquivo não é um .json válido.'}; }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return {ok: false, error: 'O arquivo não contém uma ficha.'};
  const systemId = data._stats?.systemId;
  if (systemId && systemId !== 'etmos') return {ok: false, error: `Este arquivo é de outro sistema (${systemId}), não do ETMOS.`};
  if (!data.system || typeof data.system !== 'object' || !data.system.atributos) return {ok: false, error: 'O arquivo não contém uma ficha do ETMOS.'};
  if (!ACTOR_LABELS[data.type]) return {ok: false, error: 'O arquivo não contém uma ficha de personagem ou criatura.'};
  if (data.type !== actor.type) {
    return {ok: false, error: `Este arquivo é de ${ACTOR_LABELS[data.type]}, e esta ficha é de ${ACTOR_LABELS[actor.type] ?? 'outro tipo'}. Importe-o em uma ficha do mesmo tipo.`};
  }

  const clean = entry => {
    const copy = foundryClone(entry);
    delete copy.ownership; delete copy.folder; delete copy._stats;
    if (!ID_PATTERN.test(copy._id ?? '')) delete copy._id;
    return copy;
  };
  const items = (Array.isArray(data.items) ? data.items : [])
    .filter(item => item && typeof item === 'object' && ITEM_TYPES.has(item.type) && item.name).map(clean);
  const effects = (Array.isArray(data.effects) ? data.effects : []).filter(effect => effect && typeof effect === 'object').map(clean);

  const system = foundryClone(data.system);
  const update = {};
  if (typeof data.name === 'string' && data.name.trim()) update.name = data.name.trim();
  if (typeof data.img === 'string' && data.img) update.img = data.img;
  const flags = foundryClone(data.flags ?? {});
  delete flags.core?.sheetClass;
  if (flags.etmos) delete flags.etmos.export;
  update.flags = flags;
  if (data.prototypeToken?.texture?.src) update['prototypeToken.texture.src'] = data.prototypeToken.texture.src;
  if (update.name) update['prototypeToken.name'] = update.name;

  const count = type => items.filter(item => item.type === type).length;
  return {
    ok: true, system, update, items, effects,
    summary: {name: update.name ?? actor.name, particles: count('particula'), skills: count('habilidade'), origins: count('origem'), inventory: count('equipamento'),
      version: data.flags?.etmos?.export?.version ?? ''}
  };
}

function foundryClone(value) {
  return globalThis.foundry?.utils?.deepClone ? globalThis.foundry.utils.deepClone(value) : structuredClone(value);
}

/** Aplica uma importação já conferida: troca os dados e substitui todos os itens. */
export async function applyImport(actor, prepared) {
  await actor.update({system: prepared.system}, {diff: false, recursive: false});
  if (Object.keys(prepared.update).length) await actor.update(prepared.update);
  const oldItems = actor.items.map(item => item.id);
  if (oldItems.length) await actor.deleteEmbeddedDocuments('Item', oldItems);
  if (prepared.items.length) await actor.createEmbeddedDocuments('Item', prepared.items, {keepId: true});
  const oldEffects = actor.effects?.map(effect => effect.id) ?? [];
  if (oldEffects.length) await actor.deleteEmbeddedDocuments('ActiveEffect', oldEffects);
  if (prepared.effects.length) await actor.createEmbeddedDocuments('ActiveEffect', prepared.effects, {keepId: true});
}

/** Baixa um arquivo no navegador. */
export function downloadFile(content, type, filename) {
  const save = globalThis.foundry?.utils?.saveDataToFile ?? globalThis.saveDataToFile;
  if (save) return save(content, type, filename);
  const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], {type}));
  const link = Object.assign(document.createElement('a'), {href: url, download: filename});
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Abre a janela do sistema para escolher um arquivo .json e devolve o texto (ou null se cancelar). */
export function pickJsonFile() {
  return new Promise(resolve => {
    const input = Object.assign(document.createElement('input'), {type: 'file', accept: '.json,application/json'});
    input.addEventListener('change', async () => resolve(input.files?.[0] ? await input.files[0].text() : null), {once: true});
    input.addEventListener('cancel', () => resolve(null), {once: true});
    input.click();
  });
}
