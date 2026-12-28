/** Imitação mínima de foundry.abstract e foundry.data.fields, só para os testes. Não é o código do Foundry. */
class Field {
  constructor(options = {}) {this.options = {nullable: false, ...options};}
  getInitial() {return this.options.initial;}
  clean(value) {
    if (value === undefined) return this.getInitial();
    if (value === null) return this.options.nullable ? null : this.getInitial();
    return this.cast(value);
  }
}
class StringField extends Field {cast(value) {return String(value);} getInitial() {return this.options.initial ?? '';}}
class HTMLField extends StringField {}
class NumberField extends Field {
  cast(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) throw new Error(`Número inválido: ${value}`);
    return number;
  }
}
class BooleanField extends Field {cast(value) {return typeof value === 'string' ? value === 'true' : Boolean(value);}}
class SchemaField extends Field {
  constructor(fields, options) {super(options); this.fields = fields;}
  getInitial() {return this.cast({});}
  cast(value) {return Object.fromEntries(Object.entries(this.fields).map(([key, field]) => [key, field.clean(value[key])]));}
}
class TypeDataModel {
  static migrateData(source) {return source;}
  constructor(source = {}) {
    const schema = new SchemaField(this.constructor.defineSchema());
    this._source = schema.cast(this.constructor.migrateData(structuredClone(source)));
    Object.defineProperty(this, '_source', {enumerable: false});
    Object.assign(this, structuredClone(this._source));
  }
  toObject(source = true) {return structuredClone(source ? this._source : {...this});}
}
export const dataMock = {
  abstract: {TypeDataModel},
  data: {fields: {SchemaField, StringField, NumberField, BooleanField, HTMLField}}
};
