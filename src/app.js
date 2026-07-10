import { getActiveAlignmentGroups, getSupportingConceptGroup, getAlignmentSequence, humanOutcomes, pisExecutionSpine, pisExecutionSpineBoundaryNote } from './document-alignment-model.js';
import { createReceiptStore, exportReceipts, recordAel, recordEpr } from './acp-receipts.js';
import { PlaybackEngine } from './playback-engine.js';
import { currentSlugFromLocation, renderWikiLinks } from './wiki-router.js';

const store = createReceiptStore(window.localStorage);
const engine = new PlaybackEngine(getAlignmentSequence(), store);
let timer = null;
let lastActiveId = null;

function qs(selector, root = document) {
  return root.querySelector(selector);
}

function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]));
}

function formatDisplayValue(value) {
  const labels = {
    EVIDENCE_PARTIAL: 'REPAIR REQUIRED',
    REPAIR_REQUIRED: 'REPAIR REQUIRED',
    CONDITIONAL_PASS: 'CONDITIONAL PASS',
    HUMAN_REVIEW_REQUIRED: 'HUMAN REVIEW REQUIRED',
    SECTION_ACTIVE: 'SECTION ACTIVE',
  };
  return labels[value] || value;
}

function resolveDocHref(doc) {
  return `./${doc.page}.html${doc.anchor ? `#${doc.anchor}` : ''}`;
}

function measureControlSurface() {
  const topbar = qs('.site-topbar');
  if (!topbar) return;
  const height = Math.ceil(topbar.getBoundingClientRect().height);
  document.documentElement.style.setProperty('--topbar-height', `${height}px`);
}

function renderSupportingConceptNotes(group) {
  if (!group) return '';
  return `
    <section class="supporting-concept-notes" data-supporting-notes>
      <header class="supporting-concept-header">
        <p class="eyebrow">Supporting concept notes</p>
        <h2>${escapeHtml(group.title)}</h2>
        <p>${escapeHtml(group.summary)}</p>
      </header>
      <ul class="supporting-concept-list">
        ${group.documents.map((doc) => `
          <li class="supporting-concept-item">
            <a href="${resolveDocHref(doc)}"><strong>${escapeHtml(doc.shortType || doc.type)}</strong></a>
            <span>${escapeHtml(doc.title)}</span>
          </li>
        `).join('')}
      </ul>
    </section>
  `;
}

function renderPisExecutionSpine() {
  return `
    <section class="pis-execution-spine" data-pis-execution-spine>
      <header class="pis-execution-spine-header">
        <p class="eyebrow">Execution / instruction spine</p>
        <h2>Execution / instruction spine</h2>
        <p>PIS is the execution/instruction spine. It answers what bounded instruction runs next against approved source truth and applicable PCR controls. PIS does not redefine SRS, replace PCR, replace EVS, or declare acceptance by itself.</p>
      </header>
      <div class="pis-execution-spine-list">
        ${pisExecutionSpine.map((slice) => `
          <article class="pis-execution-spine-item" data-pis-id="${escapeHtml(slice.id)}">
            <h3>${escapeHtml(slice.id)}</h3>
            <p class="pis-instruction-purpose">${escapeHtml(slice.instructionPurpose)}</p>
            <dl>
              <dt>Source-truth references</dt><dd>${slice.sourceTruthRefs.map((ref) => escapeHtml(ref)).join(', ')}</dd>
              <dt>PCR references</dt><dd>${slice.pcrRefs.map((ref) => escapeHtml(ref)).join(', ')}</dd>
              <dt>Expected outputs</dt><dd>${slice.expectedOutputs.map((ref) => escapeHtml(ref)).join(', ')}</dd>
              <dt>Gate behavior</dt><dd>${escapeHtml(slice.gateBehavior)}</dd>
              <dt>Playback eligibility</dt><dd>${escapeHtml(slice.playbackEligibility)}</dd>
            </dl>
          </article>
        `).join('')}
      </div>
      <p class="pis-execution-spine-boundary">${escapeHtml(pisExecutionSpineBoundaryNote)}</p>
    </section>
  `;
}

function renderAlignmentBoard() {
  const board = qs('[data-alignment-board]');
  if (!board) return;
  board.innerHTML = getActiveAlignmentGroups().map((group) => `
    <section class="alignment-group" data-group-id="${escapeHtml(group.id)}">
      <header class="alignment-group-header">
        <p class="eyebrow">Aligned SRS-spine map</p>
        <h2>${escapeHtml(group.title)}</h2>
        <p class="local-id">Local simulator ID: ${escapeHtml(group.id)}</p>
      </header>
      <div class="aligned-doc-stack">
        ${group.documents.map((doc, index) => `
          <a class="aligned-doc-card" href="${resolveDocHref(doc)}" data-doc-id="${escapeHtml(doc.id)}" data-doc-type="${escapeHtml(doc.type)}" data-procedure-section="${escapeHtml(doc.id)}" data-sequence-index="${index}">
            <span class="doc-type">${escapeHtml(doc.shortType || doc.type)}</span>
            <span class="doc-id">${escapeHtml(doc.id)}</span>
            <span class="doc-title">${escapeHtml(doc.title)}</span>
            <span class="doc-state">${escapeHtml(`${doc.state}${doc.slotStatus ? ` · ${doc.slotStatus}` : ''}`)}</span>
          </a>
        `).join('')}
      </div>
    </section>
  `).join('') + renderSupportingConceptNotes(getSupportingConceptGroup()) + renderPisExecutionSpine();
}

function renderArticleProcedureMap() {
  const article = qs('.wiki-article');
  if (!article || article.dataset.procedureMapRendered === 'true') return;
  const slug = article.dataset.pageSlug || currentSlugFromLocation();
  const insertionPoint = qs('#see-also', article) || article.lastElementChild;
  if (!insertionPoint) return;

  const isStandard = slug === 'hadc-standard';
  const section = document.createElement('section');
  section.className = 'article-integrated-playback';
  section.id = isStandard ? 'procedural-playback-demonstration' : 'aligned-procedural-map';
  section.innerHTML = `
    <h1>${isStandard ? 'Procedural playback demonstration' : 'Aligned procedural map'} <a class="anchor" href="#${section.id}" aria-label="Permalink">§</a></h1>
    <p class="lead">This simulation is part of the paper: the standard remains readable as a wiki article, and the same addresses line up as an SRS-spine woven address grid with sparse PRD, EVS, HSG, and PBG overlays. Supporting concepts are shown as concept notes and wiki pages, not as active MDP or playback rows.</p>
    <div class="article-procedure-flow" aria-label="Procedure flow">
      ${getActiveAlignmentGroups().map((group) => `
        <section class="article-procedure-group" data-group-id="${escapeHtml(group.id)}">
          <h2>${escapeHtml(group.title)}</h2>
          <p>${escapeHtml(group.summary)}</p>
          <ol class="article-procedure-list">
            ${group.documents.map((doc) => `
              <li data-procedure-section="${escapeHtml(doc.id)}" data-alignment-ref="${escapeHtml(doc.id)}" class="article-procedure-step ${doc.gate ? 'is-human-gate-step' : ''}">
                <a href="${resolveDocHref(doc)}"><strong>${escapeHtml(doc.id)}</strong></a>
                <span>${escapeHtml(doc.shortType || doc.type)}</span>
                <em>${escapeHtml(doc.title)}</em>
              </li>
            `).join('')}
          </ol>
        </section>
      `).join('')}
    </div>
    ${renderSupportingConceptNotes(getSupportingConceptGroup())}
    ${renderPisExecutionSpine()}
    ${document.getElementById('simple-example-at-bottom') ? '' : `
    <h2 id="simple-example-at-bottom" data-procedure-section="SIMPLE-BOTTOM-EXAMPLE" data-section-title="Simple example at the bottom of the specification">Simple example at the bottom of the specification <a class="anchor" href="#simple-example-at-bottom" aria-label="Permalink">§</a></h2>
    <p><strong>SRS is the continuous spine</strong> for real work addresses. <strong>PRD and EVS are sparse overlays</strong> that repopulate only where product intent or proof rules change. <strong>HSG and PBG are conditional overlays</strong> that appear only where human or product judgment is meaningful. <strong>ACP records</strong> COP plus ALR only when actual SRS-backed work or event history exists to record.</p>
    <p><a href="./simple-example.html">Open the simple example</a> or <a href="./website-test-case.html">open the advanced website-as-standard test case</a>.</p>`}
  `;
  article.insertBefore(section, insertionPoint);
  article.dataset.procedureMapRendered = 'true';
}

function setView(view) {
  document.documentElement.dataset.view = view;
  qsa('[data-view-button]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.viewButton === view ? 'true' : 'false');
  });
  recordAel(store, 'SET_VIEW', view);
  window.requestAnimationFrame(() => {
    measureControlSurface();
    const snapshot = engine.snapshot();
    if (snapshot.activeId !== 'None') scrollActiveIntoView(snapshot.activeId, { behavior: 'auto' });
  });
}

function setAppearance(name, value) {
  document.documentElement.dataset[name] = value;
  recordAel(store, 'SET_APPEARANCE', `${name}:${value}`);
  window.requestAnimationFrame(measureControlSurface);
}

function clearActive() {
  qsa('.is-active-procedure').forEach((node) => node.classList.remove('is-active-procedure'));
}

function findVisibleTarget(activeId) {
  const escaped = CSS.escape(activeId);
  const targets = qsa(`[data-doc-id="${activeId}"], [data-procedure-section="${activeId}"], [data-alignment-ref="${activeId}"], #${escaped}`);
  return targets.find((node) => node.offsetParent !== null) || targets[0] || null;
}

function scrollActiveIntoView(activeId, options = {}) {
  const target = findVisibleTarget(activeId);
  if (!target) return false;
  target.classList.add('is-active-procedure');
  target.scrollIntoView({ behavior: options.behavior || 'smooth', block: 'center', inline: 'nearest' });
  recordAel(store, 'SCROLL_TO_SECTION', activeId, { displayEvidence: 'ACTIVE_SECTION_VISIBLE' });
  recordEpr(store, 'EVS-DOCPLAY-001', 'ACTIVE_SECTION_VISIBLE', { target: activeId });
  return true;
}

function updateReceiptsPanel() {
  const panel = qs('[data-receipts-panel]');
  if (!panel) return;
  const receipts = store.list().slice(-14).reverse();
  panel.innerHTML = receipts.length
    ? receipts.map((item) => `<li><strong>${escapeHtml(item.eventType)}</strong><span>${escapeHtml(formatDisplayValue(item.action || item.target || item.linkedItem || item.gateId || item.status || item.result || ''))}</span></li>`).join('')
    : '<li>No receipts yet.</li>';
}

function updateGateSurface(snapshot) {
  const gateSurface = qs('[data-gate-surface]');
  if (!gateSurface) return;
  gateSurface.hidden = !snapshot.gateActive;
  gateSurface.dataset.activeGate = snapshot.gateActive ? snapshot.gateId : '';
  const gateId = qs('[data-gate-id]', gateSurface);
  if (gateId) gateId.textContent = snapshot.gateActive ? snapshot.gateId : 'None';
  const buttons = qs('[data-gate-buttons]', gateSurface) || qs('.gate-buttons', gateSurface);
  if (buttons && buttons.children.length === 0) {
    buttons.innerHTML = humanOutcomes.map((outcome) => `<button data-gate-outcome="${outcome}">${outcome.replace('_', ' ')}</button>`).join('');
    buttons.querySelectorAll('[data-gate-outcome]').forEach((button) => {
      button.addEventListener('click', () => {
        const result = engine.handleGateOutcome(button.dataset.gateOutcome);
        updateUi(result);
        if (result.isPlaying) startPlay();
      });
    });
  }
}

function updateUi(snapshot = engine.snapshot()) {
  const state = qs('[data-current-state]');
  const activeId = qs('[data-active-id]');
  const activeTitle = qs('[data-active-title]');
  const next = qs('[data-next-action]');
  const activeType = qs('[data-active-type]');
  if (state) state.textContent = formatDisplayValue(snapshot.state);
  if (activeId) activeId.textContent = snapshot.activeId;
  if (activeTitle) activeTitle.textContent = snapshot.activeTitle;
  if (activeType) activeType.textContent = snapshot.activeType || 'None';
  if (next) next.textContent = snapshot.gateActive ? 'Human decision required' : snapshot.activeRoute || 'Ready';

  updateGateSurface(snapshot);
  clearActive();
  if (snapshot.activeId !== 'None') {
    const visible = scrollActiveIntoView(snapshot.activeId);
    if (visible && snapshot.gateActive) {
      recordEpr(store, 'EVS-HSG-SYNC-001', 'GATE_ID_MATCH', { gateId: snapshot.gateId });
      recordEpr(store, 'EVS-NAVBAR-001', 'APPROVAL_CONTROL_VISIBLE', { gateId: snapshot.gateId });
    }
  }
  if (snapshot.activeId !== lastActiveId) {
    lastActiveId = snapshot.activeId;
    recordAel(store, 'UPDATE_NAVBAR', snapshot.activeId, { state: snapshot.state, gateId: snapshot.gateId });
  }
  updateReceiptsPanel();
  measureControlSurface();
}

function tick() {
  if (!engine.isPlaying) return;
  const snapshot = engine.step();
  updateUi(snapshot);
  if (!snapshot.isPlaying || snapshot.gateActive) return;
  timer = window.setTimeout(tick, 1100);
}

function startPlay() {
  const snapshot = engine.play();
  updateUi(snapshot);
  window.clearTimeout(timer);
  timer = window.setTimeout(tick, 150);
}

function pausePlay() {
  window.clearTimeout(timer);
  updateUi(engine.pause());
}

function stepOnce() {
  window.clearTimeout(timer);
  updateUi(engine.step());
}

function resetPlayback() {
  window.clearTimeout(timer);
  store.clear();
  lastActiveId = null;
  updateUi(engine.reset());
}

function exportAcp() {
  const payload = exportReceipts(store);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `hadc-acp-receipts-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function bindControls() {
  qsa('[data-view-button]').forEach((button) => {
    button.addEventListener('click', () => setView(button.dataset.viewButton));
  });

  qsa('[data-appearance]').forEach((input) => {
    input.addEventListener('change', () => setAppearance(input.name, input.value));
  });

  qs('[data-action="play"]')?.addEventListener('click', startPlay);
  qs('[data-action="pause"]')?.addEventListener('click', pausePlay);
  qs('[data-action="step"]')?.addEventListener('click', stepOnce);
  qs('[data-action="reset"]')?.addEventListener('click', resetPlayback);
  qs('[data-action="export"]')?.addEventListener('click', exportAcp);

  qsa('[data-gate-outcome]').forEach((button) => {
    button.addEventListener('click', () => {
      const snapshot = engine.handleGateOutcome(button.dataset.gateOutcome);
      updateUi(snapshot);
      if (snapshot.isPlaying) startPlay();
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderAlignmentBoard();
  renderArticleProcedureMap();
  renderWikiLinks(document);
  bindControls();
  setView('wiki');
  setAppearance('width', document.documentElement.dataset.width || 'standard');
  setAppearance('color', document.documentElement.dataset.color || 'light');
  updateUi(engine.snapshot());
  window.addEventListener('resize', measureControlSurface);
});
