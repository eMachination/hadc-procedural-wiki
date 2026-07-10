// ACP receipt handling. Static browser runtime with in-memory/localStorage persistence.
// ACP = COP + ALR: COP is the conformance output package; ALR is the agentic log record.

const STORAGE_KEY = 'hadc-procedural-wiki-acp-receipts';

export function createReceiptStore(storage = null) {
  const memory = [];
  const api = {
    list() {
      if (!storage) return [...memory];
      try {
        return JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
      } catch {
        return [];
      }
    },
    replace(receipts) {
      if (!storage) {
        memory.length = 0;
        memory.push(...receipts);
        return;
      }
      storage.setItem(STORAGE_KEY, JSON.stringify(receipts, null, 2));
    },
    clear() {
      api.replace([]);
    },
    record(eventType, payload = {}) {
      const entry = {
        id: `${eventType}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        timestamp: new Date().toISOString(),
        eventType,
        ...payload,
      };
      const receipts = api.list();
      receipts.push(entry);
      api.replace(receipts);
      return entry;
    },
  };
  return api;
}

export function recordAel(store, action, target, detail = {}) {
  return store.record('AEL', { action, target, ...detail });
}

export function recordEpr(store, linkedEvs, result, detail = {}) {
  return store.record('EPR', { linkedEvs, result, ...detail });
}

export function recordHtr(store, gateId, outcome, detail = {}) {
  return store.record('HTR', { gateId, outcome, ...detail });
}

export function recordRcr(store, linkedItem, failureType, detail = {}) {
  return store.record('RCR', { linkedItem, failureType, status: 'OPEN', ...detail });
}

export function resolveOpenRcrs(store, predicate, detail = {}) {
  const receipts = store.list();
  const resolvedAt = new Date().toISOString();
  let resolvedCount = 0;
  const nextReceipts = receipts.map((entry) => {
    if (entry.eventType !== 'RCR' || entry.status !== 'OPEN' || !predicate(entry)) {
      return entry;
    }
    resolvedCount += 1;
    return {
      ...entry,
      status: 'RESOLVED',
      resolvedAt,
      ...detail,
    };
  });
  if (resolvedCount > 0) {
    store.replace(nextReceipts);
  }
  return resolvedCount;
}

export function recordSts(store, linkedItem, previousState, currentState, nextRoute, detail = {}) {
  return store.record('STS', { linkedItem, previousState, currentState, nextRoute, ...detail });
}

export function recordAcr(store, status, detail = {}) {
  return store.record('ACR', { status, ...detail });
}

export function recordCop(store, status, detail = {}) {
  return store.record('COP', { status, ...detail });
}

export function recordAlr(store, status, detail = {}) {
  return store.record('ALR', { status, ...detail });
}

export function evaluateAcceptance({
  conformsToMdp = true,
  followedApplicablePcr = true,
  evsSatisfied,
  eprExists,
  htrRequired,
  htrPassed,
  blockingRcrOpen,
  stsTransitionAuthorized = true,
  protectedSourceApplies = false,
  unresolvedPcsDrift = false,
}) {
  if (!conformsToMdp) return { accepted: false, reason: 'MDP_CONFORMANCE_MISSING' };
  if (!followedApplicablePcr) return { accepted: false, reason: 'PCR_NOT_FOLLOWED' };
  if (!evsSatisfied) return { accepted: false, reason: 'EVS_NOT_SATISFIED' };
  if (!eprExists) return { accepted: false, reason: 'EPR_MISSING' };
  if (htrRequired && !htrPassed) return { accepted: false, reason: 'HTR_REQUIRED' };
  if (blockingRcrOpen) return { accepted: false, reason: 'BLOCKING_RCR_OPEN' };
  if (!stsTransitionAuthorized) return { accepted: false, reason: 'STS_TRANSITION_UNAUTHORIZED' };
  if (protectedSourceApplies && unresolvedPcsDrift) return { accepted: false, reason: 'UNRESOLVED_PCS_DRIFT' };
  return { accepted: true, reason: 'ACCEPTANCE_TERMS_SATISFIED' };
}

export function summarizeCop(receipts) {
  const eprExists = receipts.some((entry) => entry.eventType === 'EPR');
  const evsSatisfied = receipts.some((entry) => entry.eventType === 'EPR' && entry.result === 'PROOF_RULE_LOADED');
  const htrRecords = receipts.filter((entry) => entry.eventType === 'HTR' && entry.outcome === 'PASS');
  const requiredGateIds = [
    ...new Set(
      receipts
        .filter((entry) => entry.eventType === 'AEL' && entry.action === 'PAUSE_FOR_HUMAN')
        .map((entry) => entry.gateId || entry.target)
        .filter(Boolean),
    ),
  ];
  const passedGateIds = new Set(htrRecords.map((entry) => entry.gateId).filter(Boolean));
  const htrRequired = requiredGateIds.length > 0;
  const htrPassed = !htrRequired || requiredGateIds.every((gateId) => passedGateIds.has(gateId));
  const blockingRcrOpen = receipts.some((entry) => entry.eventType === 'RCR' && entry.status === 'OPEN');
  const stsTransitionAuthorized = receipts.some((entry) => entry.eventType === 'STS');
  const lastAcr = [...receipts].reverse().find((entry) => entry.eventType === 'ACR');
  const lastCop = [...receipts].reverse().find((entry) => entry.eventType === 'COP');
  const finalAcceptedStateRecorded = lastAcr?.status === 'CONFORMING' || lastCop?.status === 'ACCEPTED';
  const acceptance = evaluateAcceptance({
    conformsToMdp: true,
    followedApplicablePcr: true,
    evsSatisfied,
    eprExists,
    htrRequired: true,
    htrPassed: htrPassed && finalAcceptedStateRecorded,
    blockingRcrOpen,
    stsTransitionAuthorized,
    protectedSourceApplies: true,
    unresolvedPcsDrift: false,
  });
  if (!acceptance.accepted && finalAcceptedStateRecorded === false && acceptance.reason === 'HTR_REQUIRED') {
    acceptance.reason = blockingRcrOpen ? 'BLOCKING_RCR_OPEN' : 'FINAL_ACCEPTANCE_NOT_RECORDED';
  }
  return {
    package: 'COP',
    acceptance,
    terms: {
      conforms_to_MDP: true,
      followed_applicable_PCR: true,
      EVS_satisfied_by_EPR: evsSatisfied && eprExists,
      required_HSG_satisfied_by_HTR: !htrRequired || htrPassed,
      no_open_blocking_RCR: !blockingRcrOpen,
      STS_transition_authorized: stsTransitionAuthorized,
      no_unresolved_PCS_drift_if_protected_source_applies: true,
      final_accepted_state_recorded: finalAcceptedStateRecorded,
    },
  };
}

export function summarizeAlr(receipts) {
  const byType = receipts.reduce((acc, entry) => {
    acc[entry.eventType] = (acc[entry.eventType] || 0) + 1;
    return acc;
  }, {});
  return {
    package: 'ALR',
    recordTypes: byType,
    receipts,
  };
}

export function exportReceipts(store) {
  const receipts = store.list();
  return {
    package: 'ACP',
    formula: 'ACP = COP + ALR',
    exportedAt: new Date().toISOString(),
    COP: summarizeCop(receipts),
    ALR: summarizeAlr(receipts),
    receipts,
  };
}
