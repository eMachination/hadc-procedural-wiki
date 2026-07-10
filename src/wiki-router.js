import { wikiPages } from './document-alignment-model.js';

export function renderWikiLinks(container) {
  if (!container) return;
  const list = container.querySelector('[data-wiki-page-list]');
  if (!list) return;
  list.innerHTML = wikiPages.map((page) => `<a href="./${page.slug}.html">${page.shortTitle || page.title}</a>`).join('');
}

export function currentSlugFromLocation(locationLike = window.location) {
  const file = locationLike.pathname.split('/').pop() || 'hadc-standard.html';
  return file.replace(/\.html$/, '') || 'hadc-standard';
}
