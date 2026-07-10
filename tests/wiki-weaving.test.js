import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alignmentGroups, wikiPages, pisExecutionSpine } from '../src/document-alignment-model.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function read(rel) {
  return readFileSync(join(root, rel), 'utf8');
}

test('canonical standard source is present for the wiki paper', () => {
  const html = read('wiki/hadc-standard.html');
  assert.match(html, /HADC Standard/);
  assert.match(html, /MDP approves/);
  assert.match(html, /PCR routes/);
  assert.match(html, /ACP = COP \+ ALR/);
});

test('standard wiki page is marked as the canonical wiki article page', () => {
  const html = read('wiki/hadc-standard.html');
  assert.match(html, /data-page-slug="hadc-standard"/);
  assert.match(html, /<article class="wiki-article"/);
});

test('required local wiki pages exist in model and filesystem', () => {
  const required = ['hadc-standard','mdp','cam-commonmarkxl','pcs','evs','cop','alr','acp','pcr','pis','iterative-yaml','echo-lite-synapse-lite','prd','srs','hsg','pbg','htr','rcr','sts','acr','ael','epr','wr','simple-example','website-test-case'];
  const slugs = new Set(wikiPages.map((page) => page.slug));
  for (const slug of required) {
    assert.ok(slugs.has(slug), `${slug} missing from wikiPages`);
    assert.ok(read(`wiki/${slug}.html`).includes(`data-page-slug="${slug}"`), `${slug}.html missing page slug`);
  }
});

test('standard page has key anchors and links to examples', () => {
  const html = read('wiki/hadc-standard.html');
  for (const anchor of ['canonical-article','corrected-architecture','acceptance-equation','package-authority','cam-addressability','pcs-source-truth-protection','cop-alr-acp','procedural-wiki-example','simple-example-at-bottom','website-test-case-link']) {
    assert.match(html, new RegExp(`id="${anchor}"`), `${anchor} missing`);
  }
  assert.match(html, /href="\.\/simple-example\.html"/);
  assert.match(html, /href="\.\/website-test-case\.html"/);
});

test('demo text explains the SRS spine and sparse overlays', () => {
  for (const rel of ['wiki/hadc-standard.html', 'wiki/simple-example.html', 'wiki/website-test-case.html']) {
    const html = read(rel);
    assert.match(html, /SRS[^<]*continuous spine/i, `${rel} missing SRS spine text`);
    assert.match(html, /no SRS exists[^<]*no work item/i, `${rel} missing no-SRS/no-work-item text`);
    assert.match(html, /SRS-backed work/i, `${rel} missing SRS-backed work text`);
    assert.match(html, /PRD[^<]*sparse/i, `${rel} missing PRD sparse text`);
    assert.match(html, /EVS[^<]*sparse/i, `${rel} missing EVS sparse text`);
    assert.match(html, /HSG[^<]*sparse|HSG[^<]*conditional/i, `${rel} missing HSG sparse/conditional text`);
    assert.match(html, /PBG[^<]*sparse|PBG[^<]*product-readiness/i, `${rel} missing PBG sparse/product-readiness text`);
  }
});

test('demo text describes HSG/PBG absence correctly instead of empty valid slots', () => {
  for (const rel of ['wiki/hadc-standard.html', 'wiki/simple-example.html', 'wiki/website-test-case.html']) {
    const html = read(rel);
    assert.ok(!html.includes('Empty HSG/PBG slots are valid'), `${rel} still uses the old empty-slot wording`);
    assert.match(html, /no HSG\/PBG row is created/i, `${rel} missing silent-until-required HSG/PBG wording`);
    assert.match(html, /receipt-only containers are not active playback steps/i, `${rel} missing ALR/ACP receipt-layer wording`);
  }
});

test('companion project external links are visible on CMA, iDIY, and standard pages', () => {
  assert.match(read('wiki/cam-commonmarkxl.html'), /https:\/\/github\.com\/eMachination\/CommonMarkXL/);
  assert.match(read('wiki/cam-commonmarkxl.html'), /CommonMarkXL - CMA/);
  assert.match(read('wiki/cam-commonmarkxl.html'), /CommonMark-compatible procedural Markdown standard/);
  assert.match(read('wiki/cam-commonmarkxl.html'), /MarkdownXL profile/);
  assert.match(read('wiki/cam-commonmarkxl.html'), /deterministic parsing/);
  assert.match(read('wiki/cam-commonmarkxl.html'), /Iterative YAML export/);
  assert.match(read('wiki/iterative-yaml.html'), /https:\/\/github\.com\/eMachination\/iterative-diy/);
  assert.match(read('wiki/iterative-yaml.html'), /Iterative DIY - iDIY/);
  assert.match(read('wiki/iterative-yaml.html'), /YAML-compatible procedural DSL/);
  assert.match(read('wiki/iterative-yaml.html'), /parser\/runtime model/);
  assert.match(read('wiki/iterative-yaml.html'), /deterministic routing/);
  assert.match(read('wiki/iterative-yaml.html'), /validation/);
  assert.match(read('wiki/iterative-yaml.html'), /repair loops/);
  assert.match(read('wiki/iterative-yaml.html'), /human gates/);
  assert.match(read('wiki/iterative-yaml.html'), /runtime traces/);
  assert.match(read('wiki/iterative-yaml.html'), /conformance records/);
  assert.match(read('wiki/hadc-standard.html'), /https:\/\/github\.com\/eMachination\/CommonMarkXL/);
  assert.match(read('wiki/hadc-standard.html'), /https:\/\/github\.com\/eMachination\/iterative-diy/);
});

test('COP, ALR, CAM, PCR, and PCS pages state corrected concepts', () => {
  assert.match(read('wiki/cop.html'), /PCS.*EVS.*ACP.*MDP/s);
  assert.match(read('wiki/alr.html'), /ACP.*AEL.*EPR.*STS.*ACR/s);
  assert.match(read('wiki/cam-commonmarkxl.html'), /no execution semantics/);
  assert.match(read('wiki/cam-commonmarkxl.html'), /does not execute procedures, branch routes, or replace PCR/);
  assert.match(read('wiki/pcr.html'), /route engine concept/);
  assert.match(read('wiki/pcs.html'), /not the broad route engine/);
});

test('alignment model includes the simple example and advanced website test case pages', () => {
  const allPages = new Set(alignmentGroups.flatMap((group) => group.documents.map((doc) => doc.page)));
  assert.ok(allPages.has('prd'));
  assert.ok(allPages.has('srs'));
  assert.ok(allPages.has('pbg'));
  assert.ok(read('wiki/simple-example.html').includes('Simple HADC Example'));
  assert.ok(read('wiki/website-test-case.html').includes('Website as Advanced HADC Test Case'));
});

test('layout classes for right-rail non-overlap and sticky controls exist', () => {
  const css = read('styles.css');
  assert.match(css, /\.wiki-shell\s*\{/);
  assert.match(css, /grid-template-columns:\s*var\(--rail\) minmax\(0, var\(--content\)\) var\(--rail\)/);
  assert.match(css, /\.right-rail/);
  assert.match(css, /position:\s*sticky/);
  assert.match(css, /scroll-padding-top/);
});

test('no old PCS acceptance condition remains in source, test, or wiki files', () => {
  const dirs = ['src', 'tests', 'wiki'];
  for (const dir of dirs) {
    for (const file of readdirSync(join(root, dir)).filter((name) => /\.(js|html)$/.test(name))) {
      assert.ok(!read(`${dir}/${file}`).includes(`followed_applicable_${'PCS'}`), `${dir}/${file} still has old acceptance term`);
    }
  }
});

test('user-facing wiki text prefers Common Mark Address, iDIY, and Echo Lite labels', () => {
  assert.match(read('wiki/cam-commonmarkxl.html'), /Common Mark Address \(CMA\)/);
  assert.match(read('wiki/cam-commonmarkxl.html'), /no execution semantics/);
  assert.match(read('wiki/iterative-yaml.html'), /<title>Iterative DIY \(iDIY\)/);
  assert.match(read('wiki/iterative-yaml.html'), /<span>Iterative DIY \(iDIY\)<\/span>/);
  assert.match(read('wiki/iterative-yaml.html'), /<h1[^>]*>Iterative DIY \(iDIY\)/);
  assert.match(read('wiki/iterative-yaml.html'), /Iterative DIY \(iDIY\) is a YAML-compatible procedural DSL/);
  assert.match(read('wiki/iterative-yaml.html'), /github\.com\/eMachination\/iterative-diy/);
  assert.match(read('wiki/iterative-yaml.html'), /Iterative DIY - iDIY/);
  assert.match(read('wiki/iterative-yaml.html'), /does not replace MDP, PCR, PCS, ACP, or human gates/);
  assert.match(read('wiki/echo-lite-synapse-lite.html'), /<h1[^>]*>Echo Lite/);
  assert.ok(!read('wiki/cam-commonmarkxl.html').includes('CAM / CommonMarkXL'));
  assert.ok(!read('wiki/iterative-yaml.html').includes('Iterative YAML'));
});

test('alignment model exposes slot status and playback role metadata', () => {
  const flattened = alignmentGroups.flatMap((group) => group.documents);
  assert.ok(flattened.some((doc) => doc.slotStatus === 'populated' && doc.playbackRole === 'srs_spine'));
  assert.ok(flattened.some((doc) => doc.slotStatus === 'inherited' && doc.playbackRole === 'product_intent_overlay'));
  assert.ok(flattened.some((doc) => doc.slotStatus === 'inherited' && doc.playbackRole === 'evidence_rule_overlay'));
  assert.ok(flattened.some((doc) => doc.slotStatus === 'required' && doc.playbackRole === 'conditional_human_gate'));
  assert.ok(flattened.some((doc) => doc.slotStatus === 'required' && doc.playbackRole === 'conditional_product_gate'));
  assert.ok(flattened.some((doc) => doc.slotStatus === 'receipt_only'));
  assert.ok(flattened.some((doc) => doc.slotStatus === 'supporting_only'));
});

test('no HADC GitHub link is present yet', () => {
  for (const rel of ['index.html', 'wiki/cam-commonmarkxl.html', 'wiki/iterative-yaml.html', 'wiki/hadc-standard.html']) {
    assert.ok(!/github\.com\/eMachination\/hadc/i.test(read(rel)), `${rel} unexpectedly links to HADC GitHub`);
  }
});

test('old MDP-DOCPLAY-005 support-concept scaffold id does not appear in wiki HTML', () => {
  const oldGroupId = ['MDP-DOCPLAY', '005'].join('-');
  const oldSupportIds = [
    ['CMA', 'SUPPORT', '001'].join('-'),
    ['IDIY', 'SUPPORT', '001'].join('-'),
    ['ECHO', 'SUPPORT', '001'].join('-'),
    ['AEL', 'SUPPORT', '001'].join('-'),
  ];
  for (const rel of ['wiki/hadc-standard.html', 'wiki/simple-example.html', 'wiki/website-test-case.html', 'index.html']) {
    const html = read(rel);
    assert.ok(!html.includes(oldGroupId), `${rel} still contains the old ${oldGroupId} scaffold id`);
    for (const id of oldSupportIds) {
      assert.ok(!html.includes(id), `${rel} still shows the generated support-concept id ${id}`);
    }
  }
});

test('supporting concepts are described as concept notes, not active playback rows, on demo pages', () => {
  for (const rel of ['wiki/hadc-standard.html', 'wiki/simple-example.html', 'wiki/website-test-case.html']) {
    const html = read(rel);
    assert.match(html, /concept notes/i, `${rel} missing supporting concept notes wording`);
    assert.match(html, /not (as )?active MDP or playback rows/i, `${rel} missing not-active-playback-row wording`);
  }
});

test('right rail still links to CMA, iDIY, Echo Lite, and AEL concept pages', () => {
  const html = read('wiki/hadc-standard.html');
  assert.match(html, /href="\.\/cam-commonmarkxl\.html"/);
  assert.match(html, /href="\.\/iterative-yaml\.html"/);
  assert.match(html, /href="\.\/echo-lite-synapse-lite\.html"/);
  assert.match(html, /href="\.\/ael\.html"/);
});

test('visible pages render the execution/instruction spine and its five PIS slices', () => {
  for (const rel of ['wiki/hadc-standard.html', 'wiki/simple-example.html', 'wiki/website-test-case.html']) {
    const html = read(rel);
    assert.match(html, /Execution \/ instruction spine/, `${rel} missing Execution / instruction spine heading`);
    for (const slice of pisExecutionSpine) {
      assert.ok(html.includes(slice.id), `${rel} missing visible ${slice.id}`);
    }
  }
});

test('visible pages state the PIS/SRS/PCR/acceptance boundary in plain wording', () => {
  for (const rel of ['wiki/hadc-standard.html', 'wiki/simple-example.html', 'wiki/website-test-case.html']) {
    const html = read(rel);
    assert.match(html, /PIS does not redefine SRS/, `${rel} missing PIS does not redefine SRS wording`);
    assert.match(html, /PIS does not replace PCR/, `${rel} missing PIS does not replace PCR wording`);
    assert.match(html, /PIS does not create acceptance by itself/, `${rel} missing PIS does not create acceptance by itself wording`);
  }
});

test('SRS source-truth spine wording remains alongside the new PIS execution spine wording', () => {
  for (const rel of ['wiki/hadc-standard.html', 'wiki/simple-example.html', 'wiki/website-test-case.html']) {
    const html = read(rel);
    assert.match(html, /SRS is the (MDP\/)?[^<]*spine/i, `${rel} missing SRS source-truth spine wording`);
    assert.match(html, /PIS is the execution\/instruction spine/, `${rel} missing PIS execution/instruction spine wording`);
  }
});

test('each acronym concept page spells out its expanded name', () => {
  const expectations = {
    'wiki/acp.html': 'Agentic Conformance Package (ACP)',
    'wiki/acr.html': 'Acceptance Check Record (ACR)',
    'wiki/ael.html': 'Agentic Event Log (AEL)',
    'wiki/alr.html': 'Agentic Ledger Record (ALR)',
    'wiki/cop.html': 'Conformance Operating Plan (COP)',
    'wiki/epr.html': 'Evidence Proof Record (EPR)',
    'wiki/evs.html': 'Evidence Validation Specification (EVS)',
    'wiki/hsg.html': 'Human Stop Gate (HSG)',
    'wiki/htr.html': 'Human Test Record (HTR)',
    'wiki/mdp.html': 'Master Design Package (MDP)',
    'wiki/pbg.html': 'Product Breakout Gate (PBG)',
    'wiki/pcr.html': 'Procedural Control Router (PCR)',
    'wiki/pcs.html': 'Procedural Control Sections (PCS)',
    'wiki/pis.html': 'Procedural Instruction Slice (PIS)',
    'wiki/prd.html': 'Product Requirements Document (PRD)',
    'wiki/rcr.html': 'Repair Control Record (RCR)',
    'wiki/srs.html': 'System Requirements Specification (SRS)',
    'wiki/sts.html': 'State Transition Status (STS)',
    'wiki/wr.html': 'Waiver Record (WR)',
    'wiki/cam-commonmarkxl.html': 'Common Mark Address (CMA)',
    'wiki/hadc-standard.html': 'Human-Agent Design and Conformance (HADC)',
  };
  for (const [rel, expanded] of Object.entries(expectations)) {
    const html = read(rel);
    assert.ok(html.includes(expanded), `${rel} missing expanded acronym "${expanded}"`);
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<a class="anchor"/);
    assert.ok(h1Match && h1Match[1].includes(expanded), `${rel} H1 heading missing expanded acronym "${expanded}"`);
  }
});

test('wikiPages metadata spells out the expanded acronym while keeping compact rail titles', () => {
  const expectations = {
    mdp: 'Master Design Package (MDP)',
    pcs: 'Procedural Control Sections (PCS)',
    evs: 'Evidence Validation Specification (EVS)',
    cop: 'Conformance Operating Plan (COP)',
    alr: 'Agentic Ledger Record (ALR)',
    acp: 'Agentic Conformance Package (ACP)',
    pcr: 'Procedural Control Router (PCR)',
    pis: 'Procedural Instruction Slice (PIS)',
    prd: 'Product Requirements Document (PRD)',
    srs: 'System Requirements Specification (SRS)',
    hsg: 'Human Stop Gate (HSG)',
    pbg: 'Product Breakout Gate (PBG)',
    htr: 'Human Test Record (HTR)',
    rcr: 'Repair Control Record (RCR)',
    sts: 'State Transition Status (STS)',
    acr: 'Acceptance Check Record (ACR)',
    ael: 'Agentic Event Log (AEL)',
    epr: 'Evidence Proof Record (EPR)',
    wr: 'Waiver Record (WR)',
  };
  for (const [slug, expanded] of Object.entries(expectations)) {
    const page = wikiPages.find((entry) => entry.slug === slug);
    assert.ok(page, `${slug} missing from wikiPages`);
    const combined = `${page.title || ''} ${page.summary || ''}`;
    assert.ok(combined.includes(expanded), `${slug} metadata missing expanded acronym "${expanded}"`);
    assert.ok(!page.title.includes(' '), `${slug} compact rail title "${page.title}" should stay a short acronym`);
  }
});

test('wikiPages longTitle values match the canonical acronym expansions exactly', () => {
  const canonicalLongTitles = {
    acp: 'Agentic Conformance Package',
    acr: 'Acceptance Check Record',
    ael: 'Agentic Event Log',
    alr: 'Agentic Ledger Record',
    cop: 'Conformance Operating Plan',
    epr: 'Evidence Proof Record',
    evs: 'Evidence Validation Specification',
    hsg: 'Human Stop Gate',
    htr: 'Human Test Record',
    mdp: 'Master Design Package',
    pbg: 'Product Breakout Gate',
    pcr: 'Procedural Control Router',
    pcs: 'Procedural Control Sections',
    pis: 'Procedural Instruction Slice',
    prd: 'Product Requirements Document',
    rcr: 'Repair Control Record',
    srs: 'System Requirements Specification',
    sts: 'State Transition Status',
    wr: 'Waiver Record',
  };
  for (const [slug, longTitle] of Object.entries(canonicalLongTitles)) {
    const page = wikiPages.find((entry) => entry.slug === slug);
    assert.ok(page, `${slug} missing from wikiPages`);
    assert.equal(page.longTitle, longTitle, `${slug} longTitle should be exactly "${longTitle}"`);
    assert.ok(!page.title.includes(' '), `${slug} compact rail title "${page.title}" should stay a short acronym`);
  }
});

test('no unsupported fail states exist in source, tests, or wiki files', () => {
  const dirs = ['src', 'tests', 'wiki'];
  const conditionalFail = `CONDITIONAL_${'FAIL'}`;
  const partialFail = `PARTIAL_${'FAIL'}`;
  for (const dir of dirs) {
    for (const file of readdirSync(join(root, dir)).filter((name) => /\.(js|html)$/.test(name))) {
      const content = read(`${dir}/${file}`);
      assert.ok(!content.includes(conditionalFail), `${dir}/${file} still has unsupported conditional fail state`);
      assert.ok(!content.includes(partialFail), `${dir}/${file} still has unsupported partial fail state`);
    }
  }
});
