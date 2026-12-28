/**
 * Modelos de dados do ETMOS (substituem o antigo template.json, removido na V16 do Foundry).
 *
 * Atenção: campos que não estão declarados aqui são descartados pelo Foundry.
 * Ao criar um campo novo em uma ficha, declare-o também no esquema correspondente.
 */
const {TypeDataModel} = foundry.abstract;
const {SchemaField, StringField, NumberField, BooleanField, HTMLField} = foundry.data.fields;

const text = (initial = '') => new StringField({required: true, blank: true, initial});
const number = (initial = 0) => new NumberField({required: true, nullable: false, initial});
const flag = initial => new BooleanField({required: true, initial});

/** Estresse e Ferimentos. manualMax vazio (null) faz a ficha usar o limite calculado. */
const resource = () => new SchemaField({
  value: number(0),
  max: number(4),
  mode: text('auto'),
  bonus: number(0),
  manualMax: new NumberField({required: true, nullable: true, initial: 4})
});

const milestone = () => new SchemaField({marcos: number(0), pontos: number(0), notas: text(), bonus: text()});

/**
 * Dados antigos podem ter texto onde hoje só cabe número. Um valor ilegível invalidaria o
 * documento inteiro, então ele é trocado pelo valor padrão. Só mexe em chaves presentes:
 * esta função também recebe atualizações parciais.
 */
function repairNumbers(source, defaults) {
  for (const [path, fallback] of Object.entries(defaults)) {
    const keys = path.split('.');
    const last = keys.pop();
    const parent = keys.reduce((data, key) => data?.[key], source);
    if (!parent || typeof parent !== 'object' || typeof parent[last] !== 'string') continue;
    const value = parent[last].trim();
    parent[last] = value !== '' && Number.isFinite(Number(value)) ? Number(value) : fallback;
  }
}

class EtmosActorData extends TypeDataModel {
  static defineSchema() {
    return {
      atributos: new SchemaField({corpo: number(0), mente: number(0), alma: number(0)}),
      nivel: number(1),
      origem: text(),
      estresse: resource(),
      ferimentos: resource(),
      fadiga: number(0),
      reacao: flag(true),
      notas: text(),
      anotacoes: new HTMLField({required: true, blank: true, initial: ''}),
      marcos: new SchemaField({fisico: milestone(), mental: milestone(), emocional: milestone()}),
      idade: text(),
      empenho: number(0),
      conceito: new SchemaField({
        valores: text(), comportamentos: text(), futuro: text(),
        importancia: text(), aparencia: text(), historia: text()
      })
    };
  }

  static migrateData(source, ...args) {
    const resources = ['estresse', 'ferimentos'].flatMap(key => [
      [`${key}.value`, 0], [`${key}.max`, 4], [`${key}.bonus`, 0], [`${key}.manualMax`, null]
    ]);
    const milestones = ['fisico', 'mental', 'emocional'].flatMap(key => [
      [`marcos.${key}.marcos`, 0], [`marcos.${key}.pontos`, 0]
    ]);
    repairNumbers(source, {
      'atributos.corpo': 0, 'atributos.mente': 0, 'atributos.alma': 0,
      nivel: 1, fadiga: 0, empenho: 0, ...Object.fromEntries([...resources, ...milestones])
    });
    return super.migrateData(source, ...args);
  }
}

export class PersonagemData extends EtmosActorData {}
export class CriaturaData extends EtmosActorData {}

export class ParticulaData extends TypeDataModel {
  static defineSchema() {
    return {categoria: text('funcao'), codigo: text(), descricao: text()};
  }
}

export class HabilidadeData extends TypeDataModel {
  static defineSchema() {
    return {tipo: text('Prática'), bonus: number(0), descricao: text(), especializacao: text()};
  }
  static migrateData(source, ...args) {
    repairNumbers(source, {bonus: 0});
    return super.migrateData(source, ...args);
  }
}

export class EquipamentoData extends TypeDataModel {
  static defineSchema() {
    return {
      descricao: text(), quantidade: number(1), totem: flag(false), frase: text(),
      usos: new SchemaField({value: number(0), max: number(0)})
    };
  }
  static migrateData(source, ...args) {
    repairNumbers(source, {quantidade: 1, 'usos.value': 0, 'usos.max': 0});
    return super.migrateData(source, ...args);
  }
}

export class OrigemData extends TypeDataModel {
  static defineSchema() {
    return {mundo: text('Ambos'), exclusivo: flag(false), descricao: text(), detalhe: text()};
  }
}

export const ACTOR_MODELS = {personagem: PersonagemData, criatura: CriaturaData};
export const ITEM_MODELS = {particula: ParticulaData, habilidade: HabilidadeData, equipamento: EquipamentoData, origem: OrigemData};

/**
 * Cópia simples dos dados já preparados (com valores derivados), para as fichas.
 * toObject() sem argumento devolveria só o que está salvo, sem limites nem glossário.
 */
export function preparedSystem(document) {
  return foundry.utils.deepClone(document.system.toObject?.(false) ?? document.system);
}
