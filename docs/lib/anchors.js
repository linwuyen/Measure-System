// 小節連結：#chapter/小節。替章內 h2/h3 產生穩定 id，並加上可複製的 # 連結。
const SKIP = '.quiz, .exercise, .lesson-card, #pipeline-detail, #diagnostic-result, #glossary-grid, .chapter-head, .hero';

export function slugify(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\s　]+/g, '-')
    .replace(/[^\p{L}\p{N}\-]+/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section';
}

/** 解析 location.hash：#power/先記住這些指標 → { chapter: 'power', section: '先記住這些指標' } */
export function parseHash(hash) {
  const raw = hash.replace(/^#/, '');
  const slash = raw.indexOf('/');
  const chapter = slash === -1 ? raw : raw.slice(0, slash);
  let section = slash === -1 ? '' : raw.slice(slash + 1);
  try {
    section = decodeURIComponent(section);
  } catch {}
  return { chapter, section };
}

export function addSectionAnchors(main, chapterId, onCopy) {
  const used = new Set();
  for (const h of main.querySelectorAll('h2, h3')) {
    if (h.closest(SKIP)) continue;
    let slug = slugify(h.textContent);
    for (let i = 2; used.has(slug); i++) slug = `${slugify(h.textContent)}-${i}`;
    used.add(slug);
    h.id = `${chapterId}--${slug}`;
    h.dataset.section = slug;
    const a = document.createElement('a');
    a.className = 'heading-anchor';
    a.href = `#${chapterId}/${encodeURIComponent(slug)}`;
    a.textContent = '#';
    a.setAttribute('aria-label', `複製「${h.textContent.trim()}」這一節的連結`);
    a.addEventListener('click', () => onCopy?.(new URL(a.href, location.href).href));
    h.append(a);
  }
}

export function scrollToSection(main, section) {
  if (!section) return false;
  const target = [...main.querySelectorAll('[data-section]')].find((h) => h.dataset.section === section);
  if (!target) return false;
  target.scrollIntoView({ block: 'start' });
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  return true;
}
