import { getRoutePhrase, isHumanGateDocument } from './document-alignment-model.js';
import { evaluateAcceptance, resolveOpenRcrs, recordAel, recordEpr, recordHtr, recordRcr, recordSts, recordAcr, recordCop, recordAlr } from './acp-receipts.js';

const BLOCKING_STATES = new Set(['REPAIR_REQUIRED', 'BLOCKED']);

export class PlaybackEngine {
  constructor(sequence, receiptStore) {
    this.sequence = sequence;
    this.receiptStore = receiptStore;
    this.index = -1;
    this.state = 'READY';
    this.isPlaying = false;
    this.active = null;
    this.passedGates = new Set();
  }

  #findCycleStartIndex(groupId) {
    return this.sequence.findIndex((item) => item.groupId === groupId);
  }

  #clearPassedGatesForGroup(groupId) {
    const gateIds = this.sequence
      .filter((item) => item.groupId === groupId && isHumanGateDocument(item))
      .map((item) => item.id);
    gateIds.forEach((gateId) => this.passedGates.delete(gateId));
  }

  reset() {
    const previous = this.state;
    this.index = -1;
    this.state = 'READY';
    this.isPlaying = false;
    this.active = null;
    this.passedGates.clear();
    recordSts(this.receiptStore, 'session', previous, this.state, 'RESET');
    recordAel(this.receiptStore, 'RESET_SESSION', 'session');
    recordAlr(this.receiptStore, 'SESSION_RESET', { linkedItem: 'session' });
    return this.snapshot();
  }

  play() {
    if (BLOCKING_STATES.has(this.state) || this.state === 'HUMAN_REVIEW_REQUIRED') {
      return this.snapshot();
    }
    const previous = this.state;
    this.isPlaying = true;
    this.state = 'PLAYING';
    recordAel(this.receiptStore, 'PLAY', 'session');
    recordSts(this.receiptStore, 'session', previous, this.state, 'CONTINUE');
    return this.snapshot();
  }

  pause(reason = 'USER_PAUSE') {
    this.isPlaying = false;
    const previous = this.state;
    if (!BLOCKING_STATES.has(this.state) && this.state !== 'HUMAN_REVIEW_REQUIRED') {
      this.state = 'PAUSED';
    }
    recordAel(this.receiptStore, 'PAUSE', 'session', { reason });
    recordSts(this.receiptStore, 'session', previous, this.state, reason);
    return this.snapshot();
  }

  step() {
    if (BLOCKING_STATES.has(this.state) || this.state === 'HUMAN_REVIEW_REQUIRED') {
      return this.snapshot();
    }

    const previous = this.state;
    const nextIndex = this.index + 1;
    if (nextIndex >= this.sequence.length) {
      this.isPlaying = false;
      const acceptance = this.#evaluateCurrentAcceptance();
      this.state = acceptance.accepted ? 'ACCEPTED' : 'EVIDENCE_PARTIAL';
      recordSts(this.receiptStore, 'session', previous, this.state, acceptance.accepted ? 'ACCEPT' : acceptance.reason);
      recordCop(this.receiptStore, acceptance.accepted ? 'ACCEPTED' : 'BLOCKED', { acceptance });
      recordAcr(this.receiptStore, acceptance.accepted ? 'CONFORMING' : 'REPAIR_REQUIRED', {
        reason: acceptance.accepted ? 'All simulated acceptance terms passed.' : `Acceptance blocked: ${acceptance.reason}`,
      });
      return this.snapshot();
    }

    this.index = nextIndex;
    this.active = this.sequence[this.index] || null;

    if (!this.active) {
      this.state = 'READY';
      this.isPlaying = false;
      return this.snapshot();
    }

    recordAel(this.receiptStore, 'VISIT_SECTION', this.active.id, {
      groupId: this.active.groupId,
      title: this.active.title,
      type: this.active.type,
      route: getRoutePhrase(this.active),
    });
    recordAel(this.receiptStore, 'HIGHLIGHT_SECTION', this.active.id, {
      groupId: this.active.groupId,
      title: this.active.title,
      syncLevel: this.active.meta?.syncLevel || 'SECTION_SYNC',
    });

    if (this.active.type === 'EVS') {
      recordEpr(this.receiptStore, this.active.id, 'PROOF_RULE_LOADED', {
        evidenceType: 'EVS_RULE_VISIBLE',
        linkedRequirement: this.active.groupId,
      });
    }

    if (isHumanGateDocument(this.active)) {
      this.isPlaying = false;
      this.state = 'HUMAN_REVIEW_REQUIRED';
      recordSts(this.receiptStore, this.active.id, previous, this.state, 'HUMAN_REVIEW');
      recordAel(this.receiptStore, 'PAUSE_FOR_HUMAN', this.active.id, {
        gateId: this.active.id,
        requiredContext: 'gate section visible + approval controls visible + matching gate ID',
      });
    } else {
      this.state = 'SECTION_ACTIVE';
      recordSts(this.receiptStore, this.active.id, previous, this.state, getRoutePhrase(this.active));
    }

    return this.snapshot();
  }

  handleGateOutcome(outcome) {
    if (!this.active || !isHumanGateDocument(this.active)) {
      return this.snapshot();
    }

    const previous = this.state;

    if (outcome === 'PASS') {
      recordHtr(this.receiptStore, this.active.id, outcome, {
        title: this.active.title,
        groupId: this.active.groupId,
        evidenceReviewed: [
          'ACTIVE_SECTION_VISIBLE',
          'APPROVAL_CONTROL_VISIBLE',
          'GATE_ID_MATCH',
        ],
      });
      const resolvedCount = resolveOpenRcrs(
        this.receiptStore,
        (entry) => (
          entry.repairLoop === 'RESTART_CURRENT_CYCLE' &&
          (entry.failedGateId === this.active.id || entry.groupId === this.active.groupId)
        ),
        {
          resolvedByGateId: this.active.id,
          resolvedByGroupId: this.active.groupId,
          resolution: 'REPLAY_PASS',
        },
      );
      this.passedGates.add(this.active.id);
      this.state = 'PLAYING';
      this.isPlaying = true;
      if (resolvedCount > 0) {
        recordAlr(this.receiptStore, 'RCR_RESOLVED_BY_REPLAY', {
          linkedItem: this.active.id,
          groupId: this.active.groupId,
          resolvedCount,
        });
      }
      recordSts(this.receiptStore, this.active.id, previous, this.state, 'CONTINUE');
      recordCop(this.receiptStore, 'CONDITIONAL_PASS', { reason: 'Gate passed; corrected acceptance terms still determine final acceptance.' });
      recordAcr(this.receiptStore, 'CONDITIONAL_PASS', { reason: 'Gate passed; remaining PCR/EVS/EPR/HTR/RCR/STS/PCS-drift terms still determine final acceptance.' });
      return this.snapshot();
    }

    if (outcome === 'FAIL') {
      const failedGate = this.active;
      const cycleStartIndex = this.#findCycleStartIndex(failedGate.groupId);
      recordHtr(this.receiptStore, failedGate.id, outcome, {
        title: failedGate.title,
        groupId: failedGate.groupId,
        evidenceReviewed: [
          'ACTIVE_SECTION_VISIBLE',
          'APPROVAL_CONTROL_VISIBLE',
          'GATE_ID_MATCH',
        ],
      });
      recordRcr(this.receiptStore, failedGate.id, 'HUMAN_GATE_FAIL', {
        severity: 'MODERATE',
        failedGateId: failedGate.id,
        groupId: failedGate.groupId,
        requiredEvidenceAfterRepair: ['EVS-HSG-SYNC-001', 'EVS-NAVBAR-001', 'replacement or clarified HTR'],
        repairLoop: 'RESTART_CURRENT_CYCLE',
      });
      recordAlr(this.receiptStore, 'user_marked_fail', {
        linkedItem: failedGate.id,
        groupId: failedGate.groupId,
        title: failedGate.title,
      });
      recordSts(this.receiptStore, failedGate.id, previous, 'REPAIR_REQUIRED', 'RESTART_CURRENT_CYCLE', {
        blockedAcceptance: true,
      });
      recordCop(this.receiptStore, 'BLOCKED', { reason: `Human gate outcome ${outcome} blocks acceptance for this pass.` });
      recordAcr(this.receiptStore, 'REPAIR_REQUIRED', { reason: `Human gate outcome ${outcome} requires repair and replay for the current cycle.` });
      this.#clearPassedGatesForGroup(failedGate.groupId);
      this.index = Math.max(-1, cycleStartIndex - 1);
      this.active = null;
      this.state = 'PLAYING';
      this.isPlaying = true;
      recordAel(this.receiptStore, 'RESTART_CYCLE', failedGate.groupId, {
        failedGateId: failedGate.id,
        restartAtIndex: cycleStartIndex,
      });
      return this.step();
    }

    recordHtr(this.receiptStore, this.active.id, outcome, {
      title: this.active.title,
      groupId: this.active.groupId,
      evidenceReviewed: [
        'ACTIVE_SECTION_VISIBLE',
        'APPROVAL_CONTROL_VISIBLE',
        'GATE_ID_MATCH',
      ],
    });

    const nextState = outcome === 'BLOCKED' ? 'BLOCKED' : outcome === 'DEFERRED' ? 'HUMAN_REVIEW_REQUIRED' : 'REPAIR_REQUIRED';
    this.state = nextState;
    this.isPlaying = false;
    recordRcr(this.receiptStore, this.active.id, `HUMAN_GATE_${outcome}`, {
      severity: outcome === 'BLOCKED' ? 'HIGH' : 'MODERATE',
      requiredEvidenceAfterRepair: ['EVS-HSG-SYNC-001', 'EVS-NAVBAR-001', 'replacement or clarified HTR'],
    });
    recordSts(this.receiptStore, this.active.id, previous, this.state, nextState === 'BLOCKED' ? 'BLOCK' : 'REPAIR');
    recordCop(this.receiptStore, 'BLOCKED', { reason: `Human gate outcome ${outcome} prevents accepted completion.` });
    recordAcr(this.receiptStore, 'REPAIR_REQUIRED', { reason: `Human gate outcome ${outcome} prevents accepted completion.` });
    return this.snapshot();
  }

  #evaluateCurrentAcceptance() {
    const receipts = this.receiptStore.list();
    const requiredGates = this.sequence.filter((item) => isHumanGateDocument(item)).map((item) => item.id);
    const eprExists = receipts.some((entry) => entry.eventType === 'EPR');
    const evsSatisfied = receipts.some((entry) => entry.eventType === 'EPR' && entry.result === 'PROOF_RULE_LOADED');
    const blockingRcrOpen = receipts.some((entry) => entry.eventType === 'RCR' && entry.status === 'OPEN');
    const stsTransitionAuthorized = receipts.some((entry) => entry.eventType === 'STS');
    return evaluateAcceptance({
      conformsToMdp: true,
      followedApplicablePcr: true,
      evsSatisfied,
      eprExists,
      htrRequired: requiredGates.length > 0,
      htrPassed: requiredGates.length > 0 && requiredGates.every((gateId) => this.passedGates.has(gateId)),
      blockingRcrOpen,
      stsTransitionAuthorized,
      protectedSourceApplies: true,
      unresolvedPcsDrift: false,
    });
  }

  snapshot() {
    const gateActive = Boolean(this.active && isHumanGateDocument(this.active) && this.state === 'HUMAN_REVIEW_REQUIRED');
    return {
      index: this.index,
      state: this.state,
      isPlaying: this.isPlaying,
      active: this.active,
      activeId: this.active?.id || 'None',
      activeTitle: this.active?.title || 'None',
      activeType: this.active?.type || 'None',
      activeRoute: getRoutePhrase(this.active),
      gateActive,
      gateId: gateActive ? this.active.id : 'None',
    };
  }
}
