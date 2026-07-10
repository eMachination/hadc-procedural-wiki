import test from 'node:test';
import assert from 'node:assert/strict';
import { alignmentGroups, wikiPages, acceptanceEquationTerms, getAlignmentSequence, findAlignedGroupBySectionId, getDocumentById, getRoutePhrase, isPlaybackActiveDocument, getActiveAlignmentGroups, getSupportingConceptGroup, pisExecutionSpine, pisExecutionSpineBoundaryNote } from '../src/document-alignment-model.js';

test('aligned MDP groups model a continuous SRS spine with sparse overlays', () => {
  assert.ok(alignmentGroups.length >= 5);
  for (const group of alignmentGroups.slice(0, 5)) {
    assert.ok(group.documents.some((doc) => doc.type === 'SRS' && doc.slotStatus === 'populated'), `${group.id} missing populated SRS spine`);
  }
  const prdDocs = alignmentGroups.flatMap((group) => group.documents.filter((doc) => doc.type === 'PRD'));
  const evsDocs = alignmentGroups.flatMap((group) => group.documents.filter((doc) => doc.type === 'EVS'));
  const hsgDocs = alignmentGroups.flatMap((group) => group.documents.filter((doc) => doc.type === 'HSG'));
  const pbgDocs = alignmentGroups.flatMap((group) => group.documents.filter((doc) => doc.type === 'PBG'));
  assert.ok(prdDocs.some((doc) => doc.slotStatus === 'inherited'));
  assert.ok(evsDocs.some((doc) => doc.slotStatus === 'inherited'));
  assert.ok(hsgDocs.some((doc) => doc.slotStatus === 'required'));
  assert.ok(pbgDocs.some((doc) => doc.slotStatus === 'required'));
  assert.ok(!hsgDocs.some((doc) => doc.state === 'NOT_REQUIRED' || doc.slotStatus === 'not_required'), 'no HSG document should model NOT_REQUIRED as a row');
  assert.ok(!pbgDocs.some((doc) => doc.state === 'NOT_REQUIRED' || doc.slotStatus === 'not_required'), 'no PBG document should model NOT_REQUIRED as a row');
});

test('first visible cycle is a continuous 1.1-1.5 SRS address run', () => {
  const srsIds = alignmentGroups.slice(0, 5).flatMap((group) => group.documents.filter((doc) => doc.type === 'SRS').map((doc) => doc.id));
  assert.deepEqual(srsIds, ['SRS-1.1', 'SRS-1.2', 'SRS-1.3', 'SRS-1.4', 'SRS-1.5']);
  for (const address of ['1.1', '1.2', '1.3', '1.4', '1.5']) {
    assert.ok(getDocumentById(`SRS-${address}`), `SRS-${address} should exist`);
    assert.ok(findAlignedGroupBySectionId(`SRS-${address}`), `Address ${address} should appear in the alignment groups`);
  }
});

test('HSG/PBG are absent, not placeholders, at addresses that do not require a gate', () => {
  for (const address of ['1.1', '1.2', '1.3']) {
    assert.equal(getDocumentById(`HSG-${address}`), null, `HSG-${address} should not exist`);
    assert.equal(getDocumentById(`PBG-${address}`), null, `PBG-${address} should not exist`);
    assert.equal(findAlignedGroupBySectionId(`HSG-${address}`), null);
    assert.equal(findAlignedGroupBySectionId(`PBG-${address}`), null);
  }
});

test('HSG and PBG are separated across address 1.4 (HSG only) and address 1.5 (PBG only)', () => {
  assert.ok(getDocumentById('HSG-1.4'), 'HSG-1.4 should exist');
  assert.equal(getDocumentById('HSG-1.4')?.slotStatus, 'required');
  assert.equal(getDocumentById('PBG-1.4'), null, 'PBG-1.4 should not exist; PBG moved to address 1.5');
  assert.equal(findAlignedGroupBySectionId('PBG-1.4'), null);

  assert.ok(getDocumentById('PBG-1.5'), 'PBG-1.5 should exist');
  assert.equal(getDocumentById('PBG-1.5')?.slotStatus, 'required');
  assert.equal(getDocumentById('HSG-1.5'), null, 'HSG-1.5 should not exist unless intentionally required');
  assert.equal(findAlignedGroupBySectionId('HSG-1.5'), null);

  assert.ok(getDocumentById('HTR-1.4'), 'HTR-1.4 should exist for the HSG decision');
  assert.ok(getDocumentById('HTR-1.5'), 'HTR-1.5 should exist for the PBG decision');

  for (const doc of [getDocumentById('HSG-1.4'), getDocumentById('PBG-1.5')]) {
    assert.notEqual(doc.state, 'NOT_REQUIRED');
    assert.notEqual(doc.slotStatus, 'not_required');
  }
});

test('ALR/ACP remain always-present receipt/package layers but are not active playback steps while receipt_only', () => {
  const alrDocs = alignmentGroups.flatMap((group) => group.documents.filter((doc) => doc.type === 'ALR'));
  const acpDocs = alignmentGroups.flatMap((group) => group.documents.filter((doc) => doc.type === 'ACP'));
  for (const address of ['1.1', '1.2', '1.3', '1.4', '1.5']) {
    assert.ok(alrDocs.some((doc) => doc.id === `ALR-${address}`), `ALR-${address} should exist as a receipt/package layer`);
    assert.ok(acpDocs.some((doc) => doc.id === `ACP-${address}`), `ACP-${address} should exist as a receipt/package layer`);
  }
  assert.ok(alrDocs.some((doc) => doc.slotStatus === 'receipt_only' && doc.state === 'DRAFT'));
  assert.ok(acpDocs.some((doc) => doc.slotStatus === 'receipt_only' && doc.state === 'DRAFT'));
  const sequenceIds = new Set(getAlignmentSequence().map((doc) => doc.id));
  for (const doc of [...alrDocs, ...acpDocs]) {
    if (doc.slotStatus === 'receipt_only') {
      assert.ok(!sequenceIds.has(doc.id), `${doc.id} should not be an active playback step while receipt_only`);
    }
  }
});

test('playback sequence starts with product need then system requirement and approval context', () => {
  const firstGroupDocs = getAlignmentSequence().slice(0, 5).map((doc) => doc.type);
  assert.deepEqual(firstGroupDocs, ['PRD', 'SRS', 'EVS', 'PCR', 'PIS']);
});

test('document ids are unique in playback sequence', () => {
  const ids = getAlignmentSequence().map((doc) => doc.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('can find an aligned group and document by section id', () => {
  assert.equal(findAlignedGroupBySectionId('HSG-1.4')?.id, 'MDP-DOCPLAY-004');
  assert.equal(findAlignedGroupBySectionId('PBG-1.5')?.id, 'ADDRESS-1.5');
  assert.equal(getDocumentById('RCR-1.3')?.type, 'RCR');
});

test('PCR remains routing/control and playback follows the SRS spine', () => {
  assert.equal(getRoutePhrase(getDocumentById('SRS-1.1')), 'Traverse active SRS-backed work address');
  assert.equal(getRoutePhrase(getDocumentById('PCR-1.1')), 'Apply route/check/stop/repair rule');
  assert.equal(getRoutePhrase(getDocumentById('PIS-1.1')), 'Package bounded instruction slice');
  assert.match(wikiPages.find((page) => page.slug === 'pcs').summary, /source-truth protection/);
  assert.match(wikiPages.find((page) => page.slug === 'pcr').summary, /route engine/);
});

test('corrected acceptance equation uses followed_applicable_PCR', () => {
  assert.ok(acceptanceEquationTerms.includes('followed_applicable_PCR'));
  assert.ok(!acceptanceEquationTerms.includes(`followed_applicable_${'PCS'}`));
});

test('first-class COP and ALR wiki pages are represented', () => {
  assert.ok(wikiPages.some((page) => page.slug === 'cop'));
  assert.ok(wikiPages.some((page) => page.slug === 'alr'));
  assert.ok(wikiPages.some((page) => page.slug === 'acp' && /ACP = COP \+ ALR/.test(page.summary)));
});

test('playback skips inherited, receipt-only, and supporting-only slots, and never sees removed gate rows', () => {
  const sequenceIds = new Set(getAlignmentSequence().map((doc) => doc.id));
  for (const id of ['PRD-1.4', 'EVS-1.4', 'PRD-1.5', 'EVS-1.5', 'ALR-1.1', 'ACP-1.1', 'ALR-1.5', 'ACP-1.5', 'CMA-SUPPORT-001', 'IDIY-SUPPORT-001', 'ECHO-SUPPORT-001', 'AEL-SUPPORT-001']) {
    assert.ok(!sequenceIds.has(id), `${id} should not be active in playback`);
  }
  assert.equal(isPlaybackActiveDocument(getDocumentById('SRS-1.1')), true);
  assert.equal(getDocumentById('HSG-1.1'), null);
  assert.equal(getDocumentById('PBG-1.1'), null);
});

test('playback sequence includes HSG-1.4 before PBG-1.5 as separate gate steps', () => {
  const sequence = getAlignmentSequence();
  const hsgIndex = sequence.findIndex((doc) => doc.id === 'HSG-1.4');
  const pbgIndex = sequence.findIndex((doc) => doc.id === 'PBG-1.5');
  assert.ok(hsgIndex >= 0, 'HSG-1.4 should be an active playback step');
  assert.ok(pbgIndex >= 0, 'PBG-1.5 should be an active playback step');
  assert.ok(hsgIndex < pbgIndex, 'HSG-1.4 should come before PBG-1.5 in playback order');
});

test('records and gates stay tied to SRS-backed work addresses', () => {
  const historyGroup = alignmentGroups.find((group) => group.id === 'MDP-DOCPLAY-003');
  assert.ok(historyGroup.documents.some((doc) => doc.type === 'SRS' && doc.id === 'SRS-1.3'));
  for (const type of ['EPR', 'RCR', 'STS', 'ACR', 'ALR', 'ACP']) {
    assert.ok(historyGroup.documents.some((doc) => doc.type === type), `${type} missing from SRS-backed history group`);
  }
  assert.ok(historyGroup.documents.every((doc) => doc.id.endsWith('1.3')));

  const hsgGroup = alignmentGroups.find((group) => group.id === 'MDP-DOCPLAY-004');
  assert.ok(hsgGroup.documents.some((doc) => doc.type === 'HSG' && doc.id === 'HSG-1.4' && doc.slotStatus === 'required'));
  assert.ok(!hsgGroup.documents.some((doc) => doc.type === 'PBG'), 'address 1.4 should not carry a PBG row');

  const pbgGroup = alignmentGroups.find((group) => group.id === 'ADDRESS-1.5');
  assert.ok(pbgGroup.documents.some((doc) => doc.type === 'SRS' && doc.id === 'SRS-1.5'));
  assert.ok(pbgGroup.documents.some((doc) => doc.type === 'PBG' && doc.id === 'PBG-1.5' && doc.slotStatus === 'required'));
  assert.ok(!pbgGroup.documents.some((doc) => doc.type === 'HSG'), 'address 1.5 should not carry an HSG row');
});

test('supporting concept group is separated from the active SRS-spine groups', () => {
  const active = getActiveAlignmentGroups();
  const supporting = getSupportingConceptGroup();
  assert.ok(active.every((group) => group.groupRole === 'active_srs_spine'), 'every active group should be tagged active_srs_spine');
  assert.ok(!active.some((group) => group.id === 'MDP-DOCPLAY-005'), 'old MDP-DOCPLAY-005 id should not remain among active groups');
  assert.ok(supporting, 'a supporting concept group should exist');
  assert.equal(supporting.groupRole, 'supporting_notes');
  assert.notEqual(supporting.id, 'MDP-DOCPLAY-005');
  const supportingIds = supporting.documents.map((doc) => doc.id);
  assert.deepEqual(supportingIds.sort(), ['AEL-SUPPORT-001', 'CMA-SUPPORT-001', 'ECHO-SUPPORT-001', 'IDIY-SUPPORT-001'].sort());
  assert.ok(!alignmentGroups.some((group) => group.id === 'MDP-DOCPLAY-005'), 'MDP-DOCPLAY-005 should no longer exist as a group id');
});

test('user-facing page metadata provides compact rail labels for CMA, iDIY, and Echo Lite', () => {
  assert.equal(wikiPages.find((page) => page.slug === 'cam-commonmarkxl').shortTitle, 'CMA');
  assert.equal(wikiPages.find((page) => page.slug === 'iterative-yaml').shortTitle, 'iDIY');
  assert.equal(wikiPages.find((page) => page.slug === 'echo-lite-synapse-lite').shortTitle, 'Echo Lite');
  assert.match(wikiPages.find((page) => page.slug === 'cam-commonmarkxl').title, /Common Mark Address \(CMA\)/);
  assert.equal(wikiPages.find((page) => page.slug === 'iterative-yaml').title, 'Iterative DIY (iDIY)');
  assert.equal(wikiPages.find((page) => page.slug === 'iterative-yaml').longTitle, 'Iterative DIY (iDIY)');
  assert.match(wikiPages.find((page) => page.slug === 'cam-commonmarkxl').summary, /CommonMark-compatible procedural Markdown standard/);
  assert.match(wikiPages.find((page) => page.slug === 'cam-commonmarkxl').summary, /MarkdownXL profile/);
  assert.match(wikiPages.find((page) => page.slug === 'cam-commonmarkxl').summary, /deterministic parsing/);
  assert.match(wikiPages.find((page) => page.slug === 'cam-commonmarkxl').summary, /Iterative YAML export/);
  assert.match(wikiPages.find((page) => page.slug === 'iterative-yaml').summary, /YAML-compatible procedural DSL/);
  assert.match(wikiPages.find((page) => page.slug === 'iterative-yaml').summary, /parser\/runtime model/);
  assert.match(wikiPages.find((page) => page.slug === 'iterative-yaml').summary, /deterministic routing/);
  assert.match(wikiPages.find((page) => page.slug === 'iterative-yaml').summary, /validation/);
  assert.match(wikiPages.find((page) => page.slug === 'iterative-yaml').summary, /repair loops/);
  assert.match(wikiPages.find((page) => page.slug === 'iterative-yaml').summary, /human gates/);
  assert.match(wikiPages.find((page) => page.slug === 'iterative-yaml').summary, /runtime traces/);
  assert.match(wikiPages.find((page) => page.slug === 'iterative-yaml').summary, /conformance records/);
});

test('PIS execution/instruction spine exists with the five required slices', () => {
  assert.ok(Array.isArray(pisExecutionSpine));
  const ids = pisExecutionSpine.map((slice) => slice.id);
  assert.deepEqual(ids, ['PIS-WIKI-001', 'PIS-WIKI-002', 'PIS-WIKI-003', 'PIS-HSG-004', 'PIS-PBG-005']);
});

test('each PIS execution slice references its required source-truth addresses', () => {
  const byId = Object.fromEntries(pisExecutionSpine.map((slice) => [slice.id, slice]));
  assert.deepEqual(byId['PIS-WIKI-001'].sourceTruthRefs, ['SRS-1.1', 'PRD-1.1', 'EVS-1.1']);
  assert.deepEqual(byId['PIS-WIKI-002'].sourceTruthRefs, ['SRS-1.2', 'EVS-1.1']);
  assert.deepEqual(byId['PIS-WIKI-003'].sourceTruthRefs, ['SRS-1.3', 'EVS-1.1']);
  assert.deepEqual(byId['PIS-HSG-004'].sourceTruthRefs, ['SRS-1.4', 'HSG-1.4', 'EVS-1.1']);
  assert.deepEqual(byId['PIS-PBG-005'].sourceTruthRefs, ['SRS-1.5', 'PBG-1.5', 'EVS-1.1']);
});

test('each PIS execution slice references at least one PCR control, and gate slices require gate-stop/fail-to-RCR', () => {
  for (const slice of pisExecutionSpine) {
    assert.ok(Array.isArray(slice.pcrRefs) && slice.pcrRefs.length >= 1, `${slice.id} missing PCR references`);
  }
  const byId = Object.fromEntries(pisExecutionSpine.map((slice) => [slice.id, slice]));
  assert.ok(byId['PIS-HSG-004'].pcrRefs.includes('PCR-GATE-STOP'));
  assert.ok(byId['PIS-HSG-004'].pcrRefs.includes('PCR-FAIL-TO-RCR'));
  assert.ok(byId['PIS-PBG-005'].pcrRefs.includes('PCR-GATE-STOP'));
  assert.ok(byId['PIS-PBG-005'].pcrRefs.includes('PCR-FAIL-TO-RCR'));
});

test('PIS execution spine boundary note preserves PIS/SRS/PCR/EVS/acceptance separation', () => {
  assert.match(pisExecutionSpineBoundaryNote, /does not.*redefine SRS/);
  assert.match(pisExecutionSpineBoundaryNote, /replace PCR/);
  assert.match(pisExecutionSpineBoundaryNote, /replace EVS/);
  assert.match(pisExecutionSpineBoundaryNote, /create acceptance by itself/);
  for (const slice of pisExecutionSpine) {
    assert.equal(slice.boundaryNote, pisExecutionSpineBoundaryNote);
  }
});
