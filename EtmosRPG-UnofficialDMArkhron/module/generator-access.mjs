/** Show the generator for every user, without changing Foundry role permissions. */
export function canCreateEtmosCharacter(user) {
  return Boolean(user?.isGM || user?.hasPermission?.('ACTOR_CREATE'));
}

export function mountEtmosGeneratorButton(root, open) {
  if (!root?.querySelector || root.querySelector('.etmos-generator-launch')) return null;
  const document = root.ownerDocument;
  if (!document) return null;
  const row = document.createElement('div');
  row.className = 'etmos-generator-launch';
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<i class="fas fa-wand-magic-sparkles" aria-hidden="true"></i> Gerar personagem ETMOS';
  button.addEventListener('click', open);
  row.append(button);
  const header = root.querySelector('.directory-header, [data-application-part="header"]');
  if (header) header.append(row);
  else {
    // The creation header can be absent for players without ACTOR_CREATE.
    const list = root.querySelector('.directory-list, [data-application-part="directory"]');
    if (list) list.before(row);
    else root.prepend(row);
  }
  return button;
}
