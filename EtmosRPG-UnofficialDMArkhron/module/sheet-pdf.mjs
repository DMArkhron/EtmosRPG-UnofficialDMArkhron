/**
 * Exportar a ficha em PDF (A4), gerado no navegador com a biblioteca jsPDF que acompanha o
 * sistema (lib/jspdf). Não depende de internet nem de impressora.
 *
 * pdfData() transforma os dados já calculados da Ficha Arcana em um objeto simples;
 * renderSheetPDF() desenha o PDF a partir dele.
 */

const JSPDF_PATH = 'systems/etmos/lib/jspdf/jspdf.umd.min.js';

/* Paleta para papel branco (tons mais escuros que os da ficha, para impressão). */
const INK = '#2a2230';
const MUTED = '#6d6274';
const PURPLE = '#4b2a63';
const GOLD = '#a77a2f';
const LINE = '#d9cfe0';
const TONES = {
  corpo: '#a5483f', mente: '#2f7f8c', alma: '#6b4a91',
  estresse: '#6b4a91', ferimentos: '#a5483f', fadiga: '#9a7436', reacao: '#3f7d5e',
  funcao: '#7b4a9a', objeto: '#2f7f8c', caracteristica: '#9a7436', complemento: '#5f7f45',
  fisico: '#a5483f', mental: '#2f7f8c', emocional: '#6b4a91'
};

/** Texto simples a partir do HTML do editor de Notas. */
export function htmlToText(html) {
  const source = String(html ?? '');
  if (!source.trim()) return '';
  const withBreaks = source.replace(/<\s*br\s*\/?>/gi, '\n').replace(/<\s*\/\s*(p|div|h[1-6]|li|blockquote|tr)\s*>/gi, '\n').replace(/<\s*li[^>]*>/gi, '• ');
  let text;
  if (typeof DOMParser !== 'undefined') text = new DOMParser().parseFromString(withBreaks, 'text/html').body.textContent ?? '';
  else text = withBreaks.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  return text.replace(/@UUID\[[^\]]*\]\{([^}]*)\}/g, '$1').replace(/\n{3,}/g, '\n\n').trim();
}

/** Objeto simples (serializável) com tudo o que vai no PDF, a partir do contexto da Ficha Arcana. */
export function pdfData(context, actor) {
  const s = context.system;
  return {
    name: actor.name, img: actor.img, type: actor.type,
    level: s.nivel, age: s.idade, effort: s.empenho,
    attributes: context.attributes.map(a => ({key: a.key, label: a.label, value: a.value, particle: a.glyph?.label ?? '', glyph: a.glyph?.src ?? null})),
    resources: context.arcanaResources.map(r => ({key: r.key, label: r.label, value: r.value, max: r.maximum, glyph: r.glyph?.src ?? null})),
    fatigue: {excess: context.fatigue.excess, label: context.fatigue.label, description: context.fatigue.description, glyph: context.glyphs?.fadiga?.src ?? null},
    reaction: {available: Boolean(s.reacao), glyph: context.glyphs?.reacao?.src ?? null},
    complexity: context.complexity,
    groups: context.groups.map(g => ({key: g.key, label: g.label, items: g.items.map(p => ({code: p.system.codigo, name: p.name, glyph: p.glyph?.src ?? null}))})),
    origins: context.origins.map(o => ({name: o.name, tag: [o.system.mundo, o.system.exclusivo ? 'Exclusiva' : ''].filter(Boolean).join(' · '), text: o.system.descricao, detail: o.system.detalhe})),
    skills: context.skills.map(k => ({name: k.name, tag: [k.system.tipo, Number(k.system.bonus) ? `+${Number(k.system.bonus)}` : ''].filter(Boolean).join(' · '), text: k.system.descricao})),
    inventory: (context.inventory ?? []).map(i => ({name: i.name, quantity: i.quantity, totem: i.totem, uses: i.uses, text: i.description,
      phrase: i.phrase.map(g => ({code: g.label, glyph: g.src}))})),
    concept: context.conceptFields.map(f => ({label: f.label, text: f.value})),
    milestones: context.milestones.map(m => ({key: m.key, label: m.label, count: m.count, bonus: m.bonus, notes: m.notas})),
    sections: Object.fromEntries(['ficha','caracteristicas','inventario','conceito','marcos','notas'].map(key => [key, context.glyphs?.[key]?.src ?? null])),
    grimoireNotes: s.notas ?? '',
    notes: htmlToText(s.anotacoes)
  };
}

/** Carrega a jsPDF do sistema (uma vez) e devolve o construtor. */
export async function loadJsPDF() {
  if (globalThis.jspdf?.jsPDF) return globalThis.jspdf.jsPDF;
  await new Promise((resolve, reject) => {
    const script = Object.assign(document.createElement('script'), {src: JSPDF_PATH, onload: resolve, onerror: () => reject(new Error('Não foi possível carregar a biblioteca de PDF.'))});
    document.head.append(script);
  });
  return globalThis.jspdf.jsPDF;
}

/** Converte uma imagem em PNG (data URL), opcionalmente pintada de uma cor (glifos). */
export async function imageToPNG(src, {tint = null, size = 160} = {}) {
  if (!src) return null;
  const image = await new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img); img.onerror = () => resolve(null);
    img.src = src;
  });
  if (!image || !image.naturalWidth) return null;
  const scale = Math.min(1, size / Math.max(image.naturalWidth, image.naturalHeight)) || 1;
  const width = Math.max(1, Math.round((image.naturalWidth || size) * scale));
  const height = Math.max(1, Math.round((image.naturalHeight || size) * scale));
  const canvas = Object.assign(document.createElement('canvas'), {width, height});
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, width, height);
  if (tint) { ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = tint; ctx.fillRect(0, 0, width, height); }
  try { return {data: canvas.toDataURL('image/png'), ratio: width / height}; } catch { return null; }
}

/** Troca caracteres que as fontes padrão do PDF não têm (emojis, símbolos) por equivalentes. */
function safe(text) {
  return String(text ?? '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u2026/g, '...')
    .replace(/[\u2013\u2014]/g, '-').replace(/[✦◇◆★☆]/g, '*').replace(/[^\n\r\t\x20-\x7E\u00A0-\u00FF•]/g, '');
}

/** Desenha o PDF e devolve o documento jsPDF. */
export async function renderSheetPDF(data, {jsPDF, loadImage = imageToPNG, systemVersion = ''} = {}) {
  const doc = new jsPDF({unit: 'mm', format: 'a4', compress: true});
  const W = 210, H = 297, M = 14, CW = W - 2 * M, BOTTOM = H - 16;
  let y = M;
  const glyphCache = new Map();
  const glyphImage = async (src, tone) => {
    if (!src) return null;
    const key = `${src}|${tone}`;
    if (!glyphCache.has(key)) glyphCache.set(key, await loadImage(src, {tint: tone, size: 128}));
    return glyphCache.get(key);
  };
  const font = (style = 'normal', size = 10, color = INK, family = 'helvetica') => { doc.setFont(family, style); doc.setFontSize(size); doc.setTextColor(color); };
  const ensure = height => { if (y + height > BOTTOM) { doc.addPage(); y = M; } };
  const wrap = (text, width) => doc.splitTextToSize(safe(text), width);
  const lineHeight = size => size * 0.42;
  const paragraph = (text, x, width, size = 9.5, color = INK) => {
    if (!String(text ?? '').trim()) return;
    font('normal', size, color);
    for (const line of wrap(text, width)) { ensure(lineHeight(size) + 0.6); doc.text(line, x, y + lineHeight(size)); y += lineHeight(size) + 0.6; }
  };
  const section = async (title, glyphSrc = null) => {
    ensure(16);
    y += 3;
    const glyph = await glyphImage(glyphSrc, PURPLE);
    let x = M;
    if (glyph) { doc.addImage(glyph.data, 'PNG', x, y - 0.5, 6 * glyph.ratio, 6); x += 6 * glyph.ratio + 2; }
    font('bold', 13, PURPLE, 'times');
    doc.text(safe(title), x, y + 4.4);
    doc.setDrawColor(GOLD); doc.setLineWidth(0.4); doc.line(M, y + 7, M + CW, y + 7);
    y += 10;
  };

  /* ---------- Cabeçalho ---------- */
  doc.setFillColor('#2b1d38'); doc.rect(0, 0, W, 46, 'F');
  doc.setFillColor(GOLD); doc.rect(0, 46, W, 0.8, 'F');
  const portrait = await loadImage(data.img, {size: 300});
  if (portrait) {
    const ph = 34, pw = Math.min(34, ph * portrait.ratio);
    doc.setFillColor('#ffffff'); doc.roundedRect(M - 0.8, 5.2, pw + 1.6, ph + 1.6, 1.5, 1.5, 'F');
    doc.addImage(portrait.data, 'PNG', M, 6, pw, ph);
  }
  const hx = M + (portrait ? 40 : 0);
  font('bold', 8, '#d9b678'); doc.text('ETMOS  ·  FICHA ARCANA', hx, 12);
  font('bold', 22, '#ffffff', 'times'); doc.text(wrap(data.name, W - hx - M)[0] ?? '', hx, 22);
  font('normal', 10, '#e6dcef');
  const meta = [`Nível ${data.level}`, data.age ? `Idade ${data.age}` : '', `Empenho ${data.effort}`, data.type === 'criatura' ? 'Criatura' : ''].filter(Boolean).join('   ·   ');
  doc.text(safe(meta), hx, 30);
  font('italic', 9, '#cbb8dc'); doc.text(safe(`Complexidade máxima: ${data.complexity}`), hx, 37);
  y = 54;

  /* ---------- Atributos ---------- */
  const boxW = (CW - 8) / 3;
  for (const [index, attribute] of data.attributes.entries()) {
    const x = M + index * (boxW + 4), tone = TONES[attribute.key] ?? PURPLE;
    doc.setDrawColor(tone); doc.setLineWidth(0.5); doc.setFillColor('#faf7fc'); doc.roundedRect(x, y, boxW, 24, 2, 2, 'FD');
    const glyph = await glyphImage(attribute.glyph, tone);
    if (glyph) doc.addImage(glyph.data, 'PNG', x + 3, y + 3, 18 * glyph.ratio, 18);
    font('bold', 8, tone); doc.text(safe(attribute.label.toUpperCase()), x + 25, y + 8);
    font('bold', 20, INK, 'times'); doc.text(String(attribute.value ?? 0), x + 25, y + 18);
    font('italic', 8, MUTED); doc.text(safe(attribute.particle), x + boxW - 3, y + 21, {align: 'right'});
  }
  y += 30;

  /* ---------- Recursos e condições ---------- */
  const cards = [
    ...data.resources.map(r => ({key: r.key, label: r.label, value: `${r.value} / ${r.max}`, note: r.value > r.max ? `+${r.value - r.max} excedente` : '', glyph: r.glyph})),
    {key: 'fadiga', label: 'Fadiga', value: String(data.fatigue.excess), note: data.fatigue.label, glyph: data.fatigue.glyph},
    {key: 'reacao', label: 'Reação', value: data.reaction.available ? 'Disponível' : 'Usada', note: '', glyph: data.reaction.glyph}
  ];
  const cardW = (CW - 9) / 4;
  for (const [index, card] of cards.entries()) {
    const x = M + index * (cardW + 3), tone = TONES[card.key] ?? PURPLE;
    doc.setDrawColor(LINE); doc.setLineWidth(0.3); doc.setFillColor('#ffffff'); doc.roundedRect(x, y, cardW, 19, 1.5, 1.5, 'FD');
    doc.setFillColor(tone); doc.rect(x, y, cardW, 1.2, 'F');
    const glyph = await glyphImage(card.glyph, tone);
    if (glyph) doc.addImage(glyph.data, 'PNG', x + 2.5, y + 3.5, 7 * glyph.ratio, 7);
    font('bold', 7.5, tone); doc.text(safe(card.label.toUpperCase()), x + 11, y + 7.5);
    font('bold', card.value.length > 6 ? 11 : 13, INK, 'times'); doc.text(safe(card.value), x + 2.5, y + 15);
    if (card.note) { font('normal', 6.5, MUTED); doc.text(wrap(card.note, cardW - 4)[0] ?? '', x + cardW - 2.5, y + 17.5, {align: 'right'}); }
  }
  y += 24;
  if (data.fatigue.excess > 0 && data.fatigue.description) paragraph(`Fadiga — ${data.fatigue.label}: ${data.fatigue.description}`, M, CW, 8.5, MUTED);

  /* ---------- Grimório ---------- */
  await section('Grimório', data.sections.ficha);
  const colW = (CW - 6) / 2;
  const groupHeight = group => 8 + Math.max(1, group.items.length) * 6.2 + 2;
  for (let i = 0; i < data.groups.length; i += 2) {
    const pair = data.groups.slice(i, i + 2);
    const height = Math.max(...pair.map(groupHeight));
    ensure(Math.min(height, 60));
    const startY = y;
    let maxY = y;
    for (const [column, group] of pair.entries()) {
      const x = M + column * (colW + 6), tone = TONES[group.key] ?? PURPLE;
      let gy = startY;
      doc.setFillColor(tone); doc.roundedRect(x, gy, colW, 6.5, 1, 1, 'F');
      font('bold', 9.5, '#ffffff', 'times'); doc.text(safe(group.label), x + 2.5, gy + 4.6);
      font('bold', 8, '#ffffff'); doc.text(String(group.items.length), x + colW - 2.5, gy + 4.6, {align: 'right'});
      gy += 8.5;
      if (!group.items.length) { font('italic', 8.5, MUTED); doc.text('Nenhuma partícula conhecida.', x + 2, gy + 3); gy += 6.2; }
      for (const particle of group.items) {
        if (gy + 6.2 > BOTTOM) break;
        const glyph = await glyphImage(particle.glyph, tone);
        if (glyph) doc.addImage(glyph.data, 'PNG', x + 1, gy - 0.6, 5.2 * glyph.ratio, 5.2);
        font('bold', 9.5, tone, 'times'); doc.text(safe(particle.code), x + 8, gy + 3.2);
        font('normal', 9, INK); doc.text(wrap(particle.name, colW - 22)[0] ?? '', x + 20, gy + 3.2);
        doc.setDrawColor('#eee8f2'); doc.setLineWidth(0.2); doc.line(x, gy + 5.2, x + colW, gy + 5.2);
        gy += 6.2;
      }
      maxY = Math.max(maxY, gy);
    }
    y = maxY + 4;
  }
  if (data.grimoireNotes.trim()) { font('bold', 8.5, PURPLE); ensure(6); doc.text('NOTAS DO GRIMÓRIO', M, y + 3); y += 5; paragraph(data.grimoireNotes, M, CW); y += 2; }

  /* ---------- Origens e Habilidades ---------- */
  const entries = async (title, list, empty, glyphSrc = null) => {
    await section(title, glyphSrc);
    if (!list.length) { paragraph(empty, M, CW, 9, MUTED); return; }
    for (const entry of list) {
      ensure(12);
      font('bold', 10.5, INK, 'times'); doc.text(safe(entry.name), M, y + 4);
      if (entry.tag) { font('normal', 8, MUTED); doc.text(safe(entry.tag), M + CW, y + 4, {align: 'right'}); }
      y += 6;
      paragraph(entry.text, M, CW, 9);
      if (entry.detail) paragraph(`Escolha: ${entry.detail}`, M, CW, 9, MUTED);
      y += 2.5;
    }
  };
  await entries('Características de Origem', data.origins, 'Nenhuma característica de Origem.', data.sections.caracteristicas);
  await entries('Habilidades', data.skills, 'Nenhuma habilidade.', data.sections.caracteristicas);

  /* ---------- Inventário ---------- */
  await section('Inventário', data.sections.inventario);
  if (!data.inventory.length) paragraph('Nenhum item.', M, CW, 9, MUTED);
  for (const item of data.inventory) {
    ensure(item.totem ? 20 : 12);
    font('bold', 10.5, item.totem ? GOLD : INK, 'times');
    doc.text(safe(item.name), M, y + 4);
    font('normal', 8, MUTED);
    const tag = item.totem ? `Totem de Etmos${item.uses ? ` · ${item.uses.value}/${item.uses.max} usos` : ''}` : `Quantidade: ${item.quantity}`;
    doc.text(safe(tag), M + CW, y + 4, {align: 'right'});
    y += 6;
    if (item.totem && item.phrase.length) {
      let x = M;
      for (const token of item.phrase) {
        const glyph = await glyphImage(token.glyph, PURPLE);
        if (glyph) { doc.addImage(glyph.data, 'PNG', x, y, 7 * glyph.ratio, 7); x += 7 * glyph.ratio + 1; }
        font('bold', 9, PURPLE, 'times'); doc.text(safe(token.code), x, y + 4.8); x += doc.getTextWidth(safe(token.code)) + 4;
      }
      y += 9;
    }
    paragraph(item.text, M, CW, 9);
    y += 2.5;
  }

  /* ---------- Conceito ---------- */
  const concept = data.concept.filter(field => String(field.text ?? '').trim());
  if (concept.length) {
    await section('Conceito', data.sections.conceito);
    for (const field of concept) {
      ensure(10);
      font('bold', 8.5, PURPLE); doc.text(safe(field.label.toUpperCase()), M, y + 3); y += 5;
      paragraph(field.text, M, CW, 9.5); y += 2.5;
    }
  }

  /* ---------- Marcos ---------- */
  await section('Marcos de Crescimento', data.sections.marcos);
  for (const milestone of data.milestones) {
    ensure(12);
    const tone = TONES[milestone.key] ?? PURPLE;
    font('bold', 10.5, tone, 'times'); doc.text(safe(milestone.label), M, y + 4);
    for (let i = 0; i < 5; i++) {
      const x = M + 30 + i * 6.5;
      doc.setDrawColor(tone); doc.setLineWidth(0.4);
      if (i < milestone.count) { doc.setFillColor(tone); doc.roundedRect(x, y, 5, 5, 0.8, 0.8, 'FD'); }
      else doc.roundedRect(x, y, 5, 5, 0.8, 0.8, 'S');
    }
    font('normal', 8.5, MUTED); doc.text(safe(milestone.bonus ? `Bônus: ${milestone.bonus}` : `${milestone.count}/5`), M + 66, y + 4);
    y += 7;
    paragraph(milestone.notes, M, CW, 9); y += 2;
  }

  /* ---------- Notas ---------- */
  if (data.notes) { await section('Notas', data.sections.notas); paragraph(data.notes, M, CW, 9.5); }

  /* ---------- Rodapé em todas as páginas ---------- */
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setDrawColor(LINE); doc.setLineWidth(0.3); doc.line(M, H - 11, W - M, H - 11);
    font('normal', 7, MUTED);
    doc.text(safe(`ETMOS RPG${systemVersion ? ` ${systemVersion}` : ''} · Ficha de ${data.name}`), M, H - 7);
    doc.text(`Página ${page} de ${pages}`, W - M, H - 7, {align: 'right'});
    font('italic', 6, MUTED); doc.text('Glifos das Partículas © Rafa Reis e Editora Balde Galático · projeto de fãs, gratuito.', W / 2, H - 4, {align: 'center'});
  }
  doc.setProperties({title: `ETMOS — ${safe(data.name)}`, subject: 'Ficha de personagem ETMOS RPG', creator: 'ETMOS para Foundry VTT'});
  return doc;
}
