/** Open the canonical compendium entry for a particle shown in a spell card. */
const PACKS = Object.freeze({
  funcao: ['funcao'],
  objeto: ['objeto'],
  caracteristica: ['caracteristica'],
  complemento: ['complemento','complemento-n2','complemento-n3','complemento-n4']
});
const normalize = value => String(value ?? '').normalize('NFC').trim().toLocaleLowerCase('pt-BR');
const entryCode = entry => entry.system?.codigo ?? entry['system.codigo'];
const bound = new WeakSet();

export async function findChatParticle({category, code, name}, packs, user) {
  if (!Object.hasOwn(PACKS, category) || (!normalize(code) && !normalize(name))) return null;
  const matchingCode = normalize(code);
  const matchingName = normalize(name);
  for (const packName of PACKS[category]) {
    const pack = packs.get(`etmos.${packName}`);
    if (!pack || pack.visible === false || !pack.testUserPermission(user, 'OBSERVER')) continue;
    const index = await pack.getIndex({fields:['system.codigo']});
    const entries = Array.from(index.values());
    // Some older worlds expose only names in the initial index. Use names to
    // locate candidates in that case, then validate the full document's code.
    const candidates = entries.filter(entry => entry.type === 'particula' && (
      matchingCode && normalize(entryCode(entry)) === matchingCode ||
      matchingName && normalize(entry.name) === matchingName && (!matchingCode || !normalize(entryCode(entry)))
    ));
    candidates.sort((a,b) => Number(normalize(b.name) === matchingName) - Number(normalize(a.name) === matchingName));
    for (const entry of candidates) {
      const item = await pack.getDocument(entry._id ?? entry.id);
      if (item?.type !== 'particula' || item.system?.categoria !== category) continue;
      if (matchingCode && normalize(item.system.codigo) !== matchingCode) continue;
      if (!matchingCode && normalize(item.name) !== matchingName) continue;
      if (!item.testUserPermission(user, 'OBSERVER')) continue;
      return {pack, item};
    }
  }
  return null;
}

export async function openChatParticle(reference) {
  try {
    const result = await findChatParticle(reference, game.packs, game.user);
    if (!result) {
      ui.notifications.warn('ETMOS: esta partícula não está disponível nos compêndios que você pode consultar.');
      return false;
    }
    // Both windows are local to the user who clicked and use the original
    // compendium document, not an embedded copy owned by the caster.
    await result.pack.render(true);
    await result.item.sheet.render(true);
    return true;
  } catch (error) {
    console.error('ETMOS | Consulta de partícula no chat', error);
    ui.notifications.error('ETMOS: não foi possível abrir a partícula no compêndio.');
    return false;
  }
}

/** Upgrade both existing and newly posted cards in V13/V14 at render time. */
export function bindChatParticles(message, html, open = openChatParticle) {
  if (!message.flags?.etmos?.conjuration || !html?.querySelectorAll) return;
  for (const token of html.querySelectorAll('.etmos-chat-particles .etmos-chat-token')) {
    const category = Object.keys(PACKS).find(key => token.classList.contains(`etmos-token-${key}`));
    const name = token.querySelector('.etmos-token-name')?.textContent?.trim();
    const code = token.querySelector('code')?.textContent?.trim();
    if (!category || (!name && !code)) continue;
    let button = token;
    if (token.tagName !== 'BUTTON') {
      button = token.ownerDocument.createElement('button');
      button.type = 'button';
      button.className = token.className;
      button.append(...token.childNodes);
      token.replaceWith(button);
    }
    if (bound.has(button)) continue;
    bound.add(button);
    button.type = 'button';
    button.classList.add('etmos-particle-link');
    button.title = `Consultar ${name || code} no compêndio`;
    button.setAttribute('aria-label', button.title);
    button.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (button.disabled) return;
      button.disabled = true;
      try { await open({category, name, code}); }
      finally { button.disabled = false; }
    });
  }
}
