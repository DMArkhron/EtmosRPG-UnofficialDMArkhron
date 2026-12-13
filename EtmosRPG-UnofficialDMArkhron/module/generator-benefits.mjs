const originGrants = {
  'Aluno Modelo': ['Conhecimento em…'],
  'Inteligência das Ruas': ['Ladinagem', 'Enganar', 'Aparar'],
  'Treinamento Formal em Combate': ['Armas Brancas', 'Armas de Longo Alcance'],
  'Viajado': ['Linguista', 'Sobrevivência', 'Culinária'],
  'Mão na Massa': ['Artesão'],
  'Piloto': ['Direção e Montaria']
};

export function generatorGrant(kind, name, catalog) {
  if (kind === 'origem' && Object.hasOwn(originGrants, name)) {
    const names = originGrants[name];
    const skills = [...catalog.pratica, ...catalog.teorica];
    return {
      label: 'Habilidade adicional',
      automatic: names.length === 1,
      options: names.map(name => skills.find(skill => skill.name === name)).filter(Boolean)
    };
  }
  if ((kind === 'origem' && name === 'Orador Prodígio') ||
      (kind === 'teorica' && name === 'Treinamento Mágico')) {
    return {label: 'Característica adicional do Grimório', options: catalog.caracteristica};
  }
  return null;
}

export function generatorSpecializations(name) {
  if (/^Conhecimento em/.test(name)) return ['História', 'Geografia', 'Herbologia', 'Computação'];
  if (name === 'Artesão') return ['Artífice', 'Alquimista'];
  return [];
}

export function updateGeneratorBenefits(slot, item, kind, catalog) {
  const grant = generatorGrant(kind, item?.name, catalog);
  const grantLabel = slot.querySelector('[data-grant-label]');
  const grantSelect = slot.querySelector('[data-grant]');
  const grantKey = item?.uuid ?? '';
  if (grantSelect.dataset.source !== grantKey) {
    grantSelect.dataset.source = grantKey;
    grantLabel.hidden = !grant;
    grantLabel.querySelector('span').textContent = grant?.label ?? '';
    grantSelect.replaceChildren(new Option('Selecione', ''));
    for (const option of grant?.options ?? []) grantSelect.add(new Option(option.name, option.uuid));
    grantSelect.disabled = !grant || Boolean(grant.automatic);
    if (grant?.automatic) grantSelect.value = grant.options[0]?.uuid ?? '';
  }

  const chosen = grant ? grant.options.find(option => option.uuid === grantSelect.value) : item;
  const specialization = slot.querySelector('[data-specialization]');
  const key = chosen?.uuid ?? '';
  if (specialization.dataset.source === key) return;
  specialization.dataset.source = key;
  const options = generatorSpecializations(chosen?.name);
  specialization.closest('label').hidden = options.length === 0;
  specialization.replaceChildren(new Option('Selecione', ''));
  for (const option of options) specialization.add(new Option(option, option));
}
