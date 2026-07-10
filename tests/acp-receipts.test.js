import test from 'node:test';
import assert from 'node:assert/strict';
import { createReceiptStore, exportReceipts, recordAel, recordEpr, recordHtr, recordRcr, recordSts, recordCop, recordAcr, evaluateAcceptance } from '../src/acp-receipts.js';

test('acceptance is blocked without EVS/EPR/HTR terms', () => {
  assert.deepEqual(evaluateAcceptance({ evsSatisfied: false, eprExists: true, htrRequired: false, htrPassed: false, blockingRcrOpen: false }), { accepted: false, reason: 'EVS_NOT_SATISFIED' });
  assert.deepEqual(evaluateAcceptance({ evsSatisfied: true, eprExists: false, htrRequired: false, htrPassed: false, blockingRcrOpen: false }), { accepted: false, reason: 'EPR_MISSING' });
  assert.deepEqual(evaluateAcceptance({ evsSatisfied: true, eprExists: true, htrRequired: true, htrPassed: false, blockingRcrOpen: false }), { accepted: false, reason: 'HTR_REQUIRED' });
});

test('acceptance uses followed_applicable_PCR and blocks when PCR is not followed', () => {
  assert.deepEqual(evaluateAcceptance({ followedApplicablePcr: false, evsSatisfied: true, eprExists: true, htrRequired: false, htrPassed: false, blockingRcrOpen: false }), { accepted: false, reason: 'PCR_NOT_FOLLOWED' });
});

test('acceptance is blocked with open blocking RCR', () => {
  assert.deepEqual(evaluateAcceptance({ evsSatisfied: true, eprExists: true, htrRequired: false, htrPassed: false, blockingRcrOpen: true }), { accepted: false, reason: 'BLOCKING_RCR_OPEN' });
});

test('acceptance is blocked with unresolved PCS drift when protected source applies', () => {
  assert.deepEqual(evaluateAcceptance({ evsSatisfied: true, eprExists: true, htrRequired: false, htrPassed: false, blockingRcrOpen: false, protectedSourceApplies: true, unresolvedPcsDrift: true }), { accepted: false, reason: 'UNRESOLVED_PCS_DRIFT' });
});

test('HTR and RCR receipts can be recorded', () => {
  const store = createReceiptStore();
  recordHtr(store, 'HSG-1.1', 'PASS');
  recordRcr(store, 'PBG-1.2', 'HUMAN_GATE_FAIL');
  const receipts = store.list();
  assert.equal(receipts[0].eventType, 'HTR');
  assert.equal(receipts[1].eventType, 'RCR');
});

test('ACP export is represented as COP plus ALR', () => {
  const store = createReceiptStore();
  recordAel(store, 'VISIT_SECTION', 'SRS-1');
  recordEpr(store, 'EVS-1', 'PROOF_RULE_LOADED');
  recordHtr(store, 'HSG-1', 'PASS');
  recordSts(store, 'session', 'PLAYING', 'ACCEPTED', 'ACCEPT');
  const exported = exportReceipts(store);
  assert.equal(exported.package, 'ACP');
  assert.equal(exported.formula, 'ACP = COP + ALR');
  assert.equal(exported.COP.package, 'COP');
  assert.equal(exported.ALR.package, 'ALR');
  assert.equal(exported.ALR.recordTypes.AEL, 1);
});

test('ACP export after one passed gate is not accepted without final acceptance state', () => {
  const store = createReceiptStore();
  recordAel(store, 'PAUSE_FOR_HUMAN', 'HSG-1', { gateId: 'HSG-1' });
  recordEpr(store, 'EVS-1', 'PROOF_RULE_LOADED');
  recordHtr(store, 'HSG-1', 'PASS');
  recordSts(store, 'session', 'PLAYING', 'SECTION_ACTIVE', 'CONTINUE');
  const exported = exportReceipts(store);
  assert.equal(exported.COP.acceptance.accepted, false);
  assert.equal(exported.COP.acceptance.reason, 'FINAL_ACCEPTANCE_NOT_RECORDED');
  assert.equal(exported.COP.terms.final_accepted_state_recorded, false);
});

test('ACP export after incomplete playback is not accepted', () => {
  const store = createReceiptStore();
  recordAel(store, 'VISIT_SECTION', 'SRS-1');
  recordEpr(store, 'EVS-1', 'PROOF_RULE_LOADED');
  recordSts(store, 'session', 'READY', 'SECTION_ACTIVE', 'CONTINUE');
  const exported = exportReceipts(store);
  assert.equal(exported.COP.acceptance.accepted, false);
  assert.equal(exported.COP.acceptance.reason, 'FINAL_ACCEPTANCE_NOT_RECORDED');
});

test('ACP export after completed playback with all required gates passed can be accepted', () => {
  const store = createReceiptStore();
  recordAel(store, 'PAUSE_FOR_HUMAN', 'HSG-1', { gateId: 'HSG-1' });
  recordEpr(store, 'EVS-1', 'PROOF_RULE_LOADED');
  recordHtr(store, 'HSG-1', 'PASS');
  recordSts(store, 'session', 'PLAYING', 'ACCEPTED', 'ACCEPT');
  recordCop(store, 'ACCEPTED');
  recordAcr(store, 'CONFORMING');
  const exported = exportReceipts(store);
  assert.equal(exported.COP.acceptance.accepted, true);
  assert.equal(exported.COP.acceptance.reason, 'ACCEPTANCE_TERMS_SATISFIED');
});

test('ACP export with open blocking RCR is not accepted', () => {
  const store = createReceiptStore();
  recordAel(store, 'PAUSE_FOR_HUMAN', 'HSG-1', { gateId: 'HSG-1' });
  recordEpr(store, 'EVS-1', 'PROOF_RULE_LOADED');
  recordHtr(store, 'HSG-1', 'PASS');
  recordSts(store, 'session', 'PLAYING', 'ACCEPTED', 'ACCEPT');
  recordCop(store, 'ACCEPTED');
  recordAcr(store, 'CONFORMING');
  recordRcr(store, 'HSG-1', 'HUMAN_GATE_FAIL');
  const exported = exportReceipts(store);
  assert.equal(exported.COP.acceptance.accepted, false);
  assert.equal(exported.COP.acceptance.reason, 'BLOCKING_RCR_OPEN');
});

test('ACP export does not treat unrelated EPR receipts as EVS satisfaction', () => {
  for (const unrelatedResult of ['ACTIVE_SECTION_VISIBLE', 'APPROVAL_CONTROL_VISIBLE']) {
    const store = createReceiptStore();
    recordAel(store, 'PAUSE_FOR_HUMAN', 'HSG-1', { gateId: 'HSG-1' });
    recordEpr(store, 'EVS-1', unrelatedResult);
    recordHtr(store, 'HSG-1', 'PASS');
    recordSts(store, 'session', 'PLAYING', 'ACCEPTED', 'ACCEPT');
    recordCop(store, 'ACCEPTED');
    recordAcr(store, 'CONFORMING');

    const exported = exportReceipts(store);

    assert.equal(exported.COP.acceptance.accepted, false);
    assert.equal(exported.COP.acceptance.reason, 'EVS_NOT_SATISFIED');
    assert.equal(exported.COP.terms.EVS_satisfied_by_EPR, false);
  }
});

test('ACP export requires PROOF_RULE_LOADED for EVS satisfaction even when final state is present', () => {
  const store = createReceiptStore();
  recordAel(store, 'PAUSE_FOR_HUMAN', 'HSG-1', { gateId: 'HSG-1' });
  recordHtr(store, 'HSG-1', 'PASS');
  recordSts(store, 'session', 'PLAYING', 'ACCEPTED', 'ACCEPT');
  recordCop(store, 'ACCEPTED');
  recordAcr(store, 'CONFORMING');

  const exported = exportReceipts(store);

  assert.equal(exported.COP.acceptance.accepted, false);
  assert.equal(exported.COP.acceptance.reason, 'EVS_NOT_SATISFIED');
  assert.equal(exported.COP.terms.EVS_satisfied_by_EPR, false);
});
