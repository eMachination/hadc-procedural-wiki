import test from 'node:test';
import assert from 'node:assert/strict';
import { getAlignmentSequence } from '../src/document-alignment-model.js';
import { createReceiptStore } from '../src/acp-receipts.js';
import { PlaybackEngine } from '../src/playback-engine.js';

test('playback stops at first HSG/PBG and requires human outcome', () => {
  const store = createReceiptStore();
  const engine = new PlaybackEngine(getAlignmentSequence(), store);
  let snapshot;
  do {
    snapshot = engine.step();
  } while (!snapshot.gateActive);
  assert.equal(snapshot.activeId, 'HSG-1.4');
  assert.equal(snapshot.state, 'HUMAN_REVIEW_REQUIRED');
  assert.equal(snapshot.gateActive, true);
});

test('PASS records HTR and resumes; FAIL opens RCR, records ALR fail, and replays the same cycle', () => {
  const store = createReceiptStore();
  const engine = new PlaybackEngine(getAlignmentSequence(), store);
  let snapshot;
  do { snapshot = engine.step(); } while (!snapshot.gateActive);
  snapshot = engine.handleGateOutcome('PASS');
  assert.equal(snapshot.state, 'PLAYING');
  assert.ok(store.list().some((entry) => entry.eventType === 'HTR' && entry.outcome === 'PASS'));

  do { snapshot = engine.step(); } while (!snapshot.gateActive);
  const failedGateId = snapshot.activeId;
  const failedGroupId = snapshot.active.groupId;
  snapshot = engine.handleGateOutcome('FAIL');
  assert.equal(snapshot.state, 'SECTION_ACTIVE');
  assert.equal(snapshot.isPlaying, true);
  assert.equal(snapshot.active.groupId, failedGroupId);
  assert.equal(snapshot.index, getAlignmentSequence().findIndex((doc) => doc.groupId === failedGroupId));
  assert.ok(store.list().some((entry) => entry.eventType === 'RCR' && entry.linkedItem === failedGateId));
  assert.ok(store.list().some((entry) => entry.eventType === 'ALR' && entry.status === 'user_marked_fail' && entry.linkedItem === failedGateId));
  assert.ok(store.list().some((entry) => entry.eventType === 'COP' && entry.status === 'BLOCKED'));
  assert.ok(store.list().some((entry) => entry.eventType === 'ACR' && entry.status === 'REPAIR_REQUIRED'));
  assert.ok(store.list().some((entry) => entry.eventType === 'HTR' && entry.outcome === 'FAIL' && entry.gateId === failedGateId));
});

test('FAIL keeps acceptance blocked for the failed pass and records HTR outcome FAIL', () => {
  const store = createReceiptStore();
  const engine = new PlaybackEngine(getAlignmentSequence(), store);
  let snapshot;
  do { snapshot = engine.step(); } while (!snapshot.gateActive);
  const failedGateId = snapshot.activeId;
  snapshot = engine.handleGateOutcome('FAIL');
  assert.equal(snapshot.activeId, 'SRS-1.4');
  assert.ok(store.list().some((entry) => entry.eventType === 'RCR' && entry.status === 'OPEN'));
  assert.ok(store.list().some((entry) => entry.eventType === 'STS' && entry.currentState === 'REPAIR_REQUIRED' && entry.blockedAcceptance === true));
  assert.ok(store.list().some((entry) => entry.eventType === 'HTR' && entry.outcome === 'FAIL' && entry.gateId === failedGateId));
});

test('replay PASS resolves open RCR history and acceptance can recover after remaining gates pass', () => {
  const store = createReceiptStore();
  const engine = new PlaybackEngine(getAlignmentSequence(), store);
  let snapshot;

  do { snapshot = engine.step(); } while (!snapshot.gateActive);
  const failedGateId = snapshot.activeId;
  const failedGroupId = snapshot.active.groupId;
  snapshot = engine.handleGateOutcome('FAIL');

  let receipts = store.list();
  const failedRcr = receipts.find((entry) => entry.eventType === 'RCR' && entry.failedGateId === failedGateId);
  assert.ok(failedRcr);
  assert.equal(failedRcr.status, 'OPEN');
  assert.equal(failedRcr.groupId, failedGroupId);
  assert.equal(failedRcr.repairLoop, 'RESTART_CURRENT_CYCLE');

  do { snapshot = engine.step(); } while (!snapshot.gateActive);
  assert.equal(snapshot.activeId, failedGateId);
  snapshot = engine.handleGateOutcome('PASS');
  assert.equal(snapshot.state, 'PLAYING');

  receipts = store.list();
  const resolvedRcr = receipts.find((entry) => entry.eventType === 'RCR' && entry.failedGateId === failedGateId);
  assert.ok(resolvedRcr);
  assert.equal(resolvedRcr.status, 'RESOLVED');
  assert.equal(resolvedRcr.resolution, 'REPLAY_PASS');
  assert.equal(resolvedRcr.resolvedByGateId, failedGateId);
  assert.ok(receipts.some((entry) => entry.eventType === 'ALR' && entry.status === 'RCR_RESOLVED_BY_REPLAY' && entry.linkedItem === failedGateId));
  assert.ok(receipts.some((entry) => entry.eventType === 'HTR' && entry.outcome === 'FAIL' && entry.gateId === failedGateId));
  assert.ok(receipts.some((entry) => entry.eventType === 'HTR' && entry.outcome === 'PASS' && entry.gateId === failedGateId));

  while (snapshot.state !== 'ACCEPTED' && snapshot.state !== 'EVIDENCE_PARTIAL') {
    if (snapshot.gateActive) snapshot = engine.handleGateOutcome('PASS');
    else snapshot = engine.step();
  }

  assert.equal(snapshot.state, 'ACCEPTED');
  assert.ok(store.list().some((entry) => entry.eventType === 'ACR' && entry.status === 'CONFORMING'));
});

test('engine does not move past a gate while HUMAN_REVIEW_REQUIRED', () => {
  const store = createReceiptStore();
  const engine = new PlaybackEngine(getAlignmentSequence(), store);
  let snapshot;
  do { snapshot = engine.step(); } while (!snapshot.gateActive);
  const gateId = snapshot.activeId;
  snapshot = engine.step();
  assert.equal(snapshot.activeId, gateId);
  assert.equal(snapshot.state, 'HUMAN_REVIEW_REQUIRED');
});

test('completed playback records COP and ACR when gates have passed', () => {
  const store = createReceiptStore();
  const engine = new PlaybackEngine(getAlignmentSequence(), store);
  let snapshot = engine.step();
  while (snapshot.activeId !== 'None' || snapshot.index < getAlignmentSequence().length) {
    if (snapshot.gateActive) snapshot = engine.handleGateOutcome('PASS');
    else snapshot = engine.step();
    if (snapshot.state === 'ACCEPTED' || snapshot.state === 'EVIDENCE_PARTIAL') break;
  }
  assert.equal(snapshot.state, 'ACCEPTED');
  assert.ok(store.list().some((entry) => entry.eventType === 'COP'));
  assert.ok(store.list().some((entry) => entry.eventType === 'ACR'));
});

test('FAIL then replay PASS produces correct HTR/RCR audit trail independently at HSG-1.4 and PBG-1.5', () => {
  const store = createReceiptStore();
  const engine = new PlaybackEngine(getAlignmentSequence(), store);
  let snapshot;

  do { snapshot = engine.step(); } while (!snapshot.gateActive);
  assert.equal(snapshot.activeId, 'HSG-1.4');
  snapshot = engine.handleGateOutcome('FAIL');
  assert.ok(store.list().some((entry) => entry.eventType === 'HTR' && entry.outcome === 'FAIL' && entry.gateId === 'HSG-1.4'));
  assert.ok(store.list().some((entry) => entry.eventType === 'RCR' && entry.status === 'OPEN' && entry.failedGateId === 'HSG-1.4'));

  do { snapshot = engine.step(); } while (!snapshot.gateActive);
  assert.equal(snapshot.activeId, 'HSG-1.4');
  snapshot = engine.handleGateOutcome('PASS');
  assert.ok(store.list().some((entry) => entry.eventType === 'HTR' && entry.outcome === 'PASS' && entry.gateId === 'HSG-1.4'));
  assert.ok(store.list().some((entry) => entry.eventType === 'RCR' && entry.status === 'RESOLVED' && entry.failedGateId === 'HSG-1.4'));

  do { snapshot = engine.step(); } while (!snapshot.gateActive);
  assert.equal(snapshot.activeId, 'PBG-1.5');
  snapshot = engine.handleGateOutcome('FAIL');
  assert.ok(store.list().some((entry) => entry.eventType === 'HTR' && entry.outcome === 'FAIL' && entry.gateId === 'PBG-1.5'));
  assert.ok(store.list().some((entry) => entry.eventType === 'RCR' && entry.status === 'OPEN' && entry.failedGateId === 'PBG-1.5'));

  do { snapshot = engine.step(); } while (!snapshot.gateActive);
  assert.equal(snapshot.activeId, 'PBG-1.5');
  snapshot = engine.handleGateOutcome('PASS');
  assert.ok(store.list().some((entry) => entry.eventType === 'HTR' && entry.outcome === 'PASS' && entry.gateId === 'PBG-1.5'));
  assert.ok(store.list().some((entry) => entry.eventType === 'RCR' && entry.status === 'RESOLVED' && entry.failedGateId === 'PBG-1.5'));

  while (snapshot.state !== 'ACCEPTED' && snapshot.state !== 'EVIDENCE_PARTIAL') {
    if (snapshot.gateActive) snapshot = engine.handleGateOutcome('PASS');
    else snapshot = engine.step();
  }
  assert.equal(snapshot.state, 'ACCEPTED');
});

test('playback sequence does not activate supporting concept rows', () => {
  const sequenceIds = new Set(getAlignmentSequence().map((doc) => doc.id));
  for (const id of ['CMA-SUPPORT-001', 'IDIY-SUPPORT-001', 'ECHO-SUPPORT-001', 'AEL-SUPPORT-001']) {
    assert.ok(!sequenceIds.has(id), `${id} should not be active in playback`);
  }
});
