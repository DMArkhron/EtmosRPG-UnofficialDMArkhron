/**
 * Glifos das Partículas de ETMOS usados na Ficha Arcana.
 *
 * Os glifos são arte do livro ETMOS RPG (Rafa Reis / Editora Balde Galático) e ficam em
 * assets/particulas/<CÓDIGO>.webp. Se um código não tiver arquivo, a ficha mostra o
 * próprio código como texto no lugar do glifo.
 */

export const GLYPH_DIR = 'systems/etmos/assets/particulas';

/** Códigos com arquivo em assets/particulas (Funções, Objetos, Características e Complementos). */
export const GLYPH_CODES = new Set(('AER AL ALA ALI ALUI AM AN ANI ANU APU AR AS AST AYU AZI BHAS CAND CYSG DUM ELI EM EN EPI ' +
  'ERA ES ET EV EVA EXA GUS HEM HIN IBO IG IL IM IMPE IMU IN INA IR IRO IT IVI KAN KAR LUM MAG MOK MUL MUN NECRO ' +
  'OCUL OMU OR ORA PHYS QUAN RAT ROC SAG TEN TOX TRIZ TUM TUNI UN UNA VIB YM ' +
  // Complementos
  'AG MUT SAN SIN SAR ITAM MOR MIN NO ADA').split(' '));

/** Qual partícula representa cada elemento da ficha. */
export const SHEET_GLYPHS = {
  // Atributos
  corpo:      {code: 'PHYS', name: 'Corpo',             category: 'Característica'},
  mente:      {code: 'IMU',  name: 'Mente/Pensamento',  category: 'Objeto'},
  alma:       {code: 'ANI',  name: 'Alma',              category: 'Objeto'},
  // Recursos e condições
  empenho:    {code: 'EM',   name: 'Empoderar',         category: 'Função'},
  estresse:   {code: 'BHAS', name: 'Emoção',            category: 'Característica'},
  ferimentos: {code: 'HEM',  name: 'Sangue',            category: 'Característica'},
  fadiga:     {code: 'CYSG', name: 'Sono',              category: 'Característica'},
  reacao:     {code: 'AST',  name: 'Velocidade',        category: 'Característica'},
  // Abas
  ficha:           {code: 'MAG', name: 'Magia',      category: 'Característica'},
  caracteristicas: {code: 'UNA', name: 'Sentido',    category: 'Objeto'},
  conceito:        {code: 'IVI', name: 'Pessoa',     category: 'Objeto'},
  marcos:          {code: 'ANU', name: 'Tempo',      category: 'Objeto'},
  inventario:      {code: 'EXA', name: 'Inanimado',  category: 'Objeto'},
  notas:           {code: 'AZI', name: 'Informação', category: 'Objeto'},
  // Domínio mágico
  complexidade: {code: 'MAG', name: 'Magia', category: 'Característica'},
  // Marcos de Crescimento
  fisico:    {code: 'PHYS', name: 'Corpo',            category: 'Característica'},
  mental:    {code: 'IMU',  name: 'Mente/Pensamento', category: 'Objeto'},
  emocional: {code: 'BHAS', name: 'Emoção',           category: 'Característica'}
};

/** Dados de um glifo para o template: {code, label, src, title}. src é null quando não há arquivo. */
export function glyph(code, name = '', category = '') {
  const clean = String(code ?? '').trim();
  const upper = clean.toLocaleUpperCase('pt-BR');
  const label = clean ? clean[0].toLocaleUpperCase('pt-BR') + clean.slice(1).toLocaleLowerCase('pt-BR') : '';
  const title = [label, name].filter(Boolean).join(' — ') + (category ? ` (${category})` : '');
  return {code: upper, label, src: GLYPH_CODES.has(upper) ? `${GLYPH_DIR}/${upper}.webp` : null, title};
}

/** Glifo do elemento da ficha (atributo, recurso, aba…). */
export function sheetGlyph(key) {
  const entry = SHEET_GLYPHS[key];
  return entry ? glyph(entry.code, entry.name, entry.category) : null;
}

/**
 * Glifos de uma frase mágica escrita com os códigos das partículas, como "Il Azi" ou "Itivi-Rat".
 * Aceita espaço, vírgula, ponto e vírgula, ponto, hífen ou "+" como separador.
 */
export function phraseGlyphs(phrase) {
  return String(phrase ?? '').split(/[\s,;.+\-–—]+/).filter(Boolean).slice(0, 12).map(code => glyph(code));
}

/**
 * Partículas que flutuam no cabeçalho: primeiro as conhecidas pelo personagem,
 * completando com os glifos dos atributos. Posições fixas por índice para não
 * "pular" a cada redesenho da ficha.
 */
export function floatingGlyphs(knownCodes = [], count = 9) {
  const codes = [...new Set([...knownCodes.map(c => String(c ?? '').toLocaleUpperCase('pt-BR')), 'PHYS', 'IMU', 'ANI', 'MAG'])]
    .filter(code => GLYPH_CODES.has(code)).slice(0, count);
  return codes.map((code, i) => ({
    ...glyph(code),
    x: (11 + i * 37) % 92 + 4,
    y: (17 + i * 29) % 78 + 6,
    size: 22 + (i * 7) % 16,
    delay: -(i * 2.3).toFixed(1),
    duration: 14 + (i * 5) % 9
  }));
}

/**
 * Partial Handlebars de um glifo. Usa a cor do elemento (--tone) por máscara; sem arquivo, mostra o código.
 * A imagem vai direto no style do elemento: uma url() relativa dentro de variável CSS seria resolvida
 * a partir da pasta do arquivo .css, e não da página do Foundry.
 */
export const GLYPH_PARTIAL = '<span class="arcana-glyph{{#unless glyph.src}} is-text{{/unless}} {{class}}"' +
  '{{#if glyph.src}} style="-webkit-mask-image:url(\'{{glyph.src}}\');mask-image:url(\'{{glyph.src}}\')"{{/if}} title="{{glyph.title}}" aria-hidden="true">' +
  '{{#unless glyph.src}}{{glyph.code}}{{/unless}}</span>';
