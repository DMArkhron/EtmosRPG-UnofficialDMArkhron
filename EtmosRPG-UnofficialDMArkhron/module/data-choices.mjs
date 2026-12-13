/** Valores fixos e utilitários puros usados pelas fichas, pelos itens e pelo gerador. */
export const SKILL_TYPES = Object.freeze(['Prática', 'Teórica']);
export const ORIGIN_WORLDS = Object.freeze(['Ambos', 'Mundano', 'Fantástico']);

const fold = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

/**
 * Classifica o campo `system.tipo` de uma habilidade, ignorando acentos e caixa.
 * Aceita "Prática", "pratica", "Habilidade Prática" etc. Devolve null se não reconhecer.
 */
export function skillKind(tipo) {
  const value = fold(tipo);
  if (value.includes('pratic')) return 'pratica';
  if (value.includes('teoric')) return 'teorica';
  return null;
}

/**
 * Opções de um <select>. Se o valor atual não está na lista (dado antigo digitado
 * à mão), ele é preservado como opção extra para não ser apagado ao salvar.
 */
export function choicesWith(values, current) {
  const choices = values.map(value => ({value, label: value, selected: value === current}));
  const text = String(current ?? '');
  if (text && !values.includes(text)) choices.unshift({value: text, label: `${text} (valor atual)`, selected: true});
  return choices;
}
