// HADC procedural wiki document alignment model.
// Runtime is static JavaScript; no Python or AI model is required.

export const wikiPages = [
  { title: 'HADC Standard', slug: 'hadc-standard', longTitle: 'Human-Agent Design and Conformance Documentation Standard', summary: 'Human-Agent Design and Conformance (HADC) is presented here as the canonical HADC v1.5-aligned article for the procedural wiki.' },
  { title: 'MDP', slug: 'mdp', longTitle: 'Master Design Package', summary: 'Master Design Package (MDP) is the approval package that says what should happen and binds PRD, SRS, EVS, gates, and acceptance terms.' },
  { title: 'Common Mark Address (CMA)', shortTitle: 'CMA', slug: 'cam-commonmarkxl', longTitle: 'Common Mark Address (CMA)', summary: 'Proposal for a CommonMark-compatible procedural Markdown standard and MarkdownXL profile for deterministic parsing and Iterative YAML export, while CMA remains addressability only with no execution semantics.' },
  { title: 'PCS', slug: 'pcs', longTitle: 'Procedural Control Sections', summary: 'Procedural Control Sections (PCS) is a working-phase source-truth protection scaffold for controlled drafting and fine-tuning.' },
  { title: 'EVS', slug: 'evs', longTitle: 'Evidence Validation Specification', summary: 'Evidence Validation Specification (EVS) is the predeclared evidence rule set that decides what proof can satisfy a requirement.' },
  { title: 'COP', slug: 'cop', longTitle: 'Conformance Operating Plan', summary: 'Conformance Operating Plan (COP) is the conformance verdict side of ACP: acceptance terms, outcomes, waivers, and open blockers.' },
  { title: 'ALR', slug: 'alr', longTitle: 'Agentic Ledger Record', summary: 'Agentic Ledger Record (ALR) is the ledger side of ACP: AEL, EPR, HTR, RCR, STS, ACR, and other execution records.' },
  { title: 'ACP', slug: 'acp', longTitle: 'Agentic Conformance Package', summary: 'Agentic Conformance Package (ACP) is the package of conformance outputs and logs. ACP = COP + ALR.' },
  { title: 'PCR', slug: 'pcr', longTitle: 'Procedural Control Router', summary: 'Procedural Control Router (PCR) is the route engine concept for atomic route, check, stop, repair, evidence, and state rules.' },
  { title: 'PIS', slug: 'pis', longTitle: 'Procedural Instruction Slice', summary: 'Procedural Instruction Slice (PIS) is a bounded instruction package prepared for a model, harness, or downstream procedure step.' },
  { title: 'Iterative DIY (iDIY)', shortTitle: 'iDIY', slug: 'iterative-yaml', longTitle: 'Iterative DIY (iDIY)', summary: 'A YAML-compatible procedural DSL and parser/runtime model for deterministic routing, validation, repair loops, human gates, runtime traces, and conformance records downstream of HADC.' },
  { title: 'Echo Lite', shortTitle: 'Echo Lite', slug: 'echo-lite-synapse-lite', longTitle: 'Echo Lite / Synapse Lite', summary: 'The AI-session packet optimizer that prepends/appends bounded context without becoming the parent standard.' },
  { title: 'PRD', slug: 'prd', longTitle: 'Product Requirements Document', summary: 'Product Requirements Document (PRD) is the product-facing statement of user need, value, scope, and acceptance intent.' },
  { title: 'SRS', slug: 'srs', longTitle: 'System Requirements Specification', summary: 'System Requirements Specification (SRS) is the system-facing behavior required to satisfy the approved product need.' },
  { title: 'HSG', slug: 'hsg', longTitle: 'Human Stop Gate', summary: 'Human Stop Gate (HSG) is a required human decision point that stops automated progress until HTR exists.' },
  { title: 'PBG', slug: 'pbg', longTitle: 'Product Breakout Gate', summary: 'Product Breakout Gate (PBG) is a product-facing human review gate that checks whether the result works as a product.' },
  { title: 'HTR', slug: 'htr', longTitle: 'Human Test Record', summary: 'Human Test Record (HTR) is the human observation and decision record for HSG/PBG outcomes.' },
  { title: 'RCR', slug: 'rcr', longTitle: 'Repair Control Record', summary: 'Repair Control Record (RCR) is the controlled record for failed, blocked, incomplete, or drifted work that needs repair.' },
  { title: 'STS', slug: 'sts', longTitle: 'State Transition Status', summary: 'State Transition Status (STS) is the current state and authorized transition history for a work item.' },
  { title: 'ACR', slug: 'acr', longTitle: 'Acceptance Check Record', summary: 'Acceptance Check Record (ACR) is the report that compares actual work against MDP, PCR, EVS/EPR, HSG/HTR, RCR, and STS.' },
  { title: 'AEL', slug: 'ael', longTitle: 'Agentic Event Log', summary: 'Agentic Event Log (AEL) is the event log of material agent, tool, UI, and user-interface actions.' },
  { title: 'EPR', slug: 'epr', longTitle: 'Evidence Proof Record', summary: 'Evidence Proof Record (EPR) is the collected evidence record that satisfies or fails EVS.' },
  { title: 'WR', slug: 'wr', longTitle: 'Waiver Record', summary: 'Waiver Record (WR) is the approved exception record used when a normal requirement cannot be met safely.' },
  { title: 'Simple example', slug: 'simple-example', longTitle: 'Simple HADC Example', summary: 'A compact example showing MDP approval, PCR routing, PIS packaging, evidence, gates, and ACP receipts.' },
  { title: 'Website test case', slug: 'website-test-case', longTitle: 'Website as Advanced Test Case', summary: 'The procedural wiki itself as a test case for the standard and aligned model.' }
];

export const humanOutcomes = [
  'PASS',
  'FAIL',
  'BLOCKED',
  'DEFERRED',
  'CONDITIONAL_PASS',
  'NEEDS_CLARIFICATION',
];

const commonMeta = {
  syncLevel: 'SECTION_SYNC',
  viewModes: ['WIKI_READING_MODE', 'PROCEDURAL_ALIGNMENT_MODE'],
  displayRequirement: 'Active section must be visible before waiting for human input.',
};

const inactiveSlotStatuses = new Set([
  'inherited',
  'empty',
  'not_required',
  'receipt_only',
  'supporting_only',
]);

export const acceptanceEquationTerms = [
  'conforms_to_MDP',
  'followed_applicable_PCR',
  'EVS_satisfied_by_EPR',
  'required_HSG_satisfied_by_HTR',
  'no_open_blocking_RCR',
  'STS_transition_authorized',
  'no_unresolved_PCS_drift_if_protected_source_applies',
];

export const alignmentGroups = [
  {
    id: 'MDP-DOCPLAY-001',
    groupRole: 'active_srs_spine',
    title: 'Address 1.1 initializes the SRS spine',
    summary: 'The aligned map is an SRS-spine woven address grid. SRS 1.1 is an active work address, PRD and EVS are populated here, and no HSG/PBG row is created because no gate is required at this address.',
    documents: [
      { type: 'PRD', id: 'PRD-1.1', title: 'Product intent overlay starts at address 1.1', state: 'READY', slotStatus: 'populated', playbackRole: 'product_intent_overlay', page: 'prd', anchor: 'role-in-the-standard', meta: commonMeta },
      { type: 'SRS', id: 'SRS-1.1', title: 'Continuous SRS spine address 1.1 exists', state: 'READY', slotStatus: 'populated', playbackRole: 'srs_spine', page: 'srs', anchor: 'role-in-the-standard', meta: commonMeta },
      { type: 'EVS', id: 'EVS-1.1', title: 'Proof rule overlay is defined early at address 1.1', state: 'READY', slotStatus: 'populated', playbackRole: 'evidence_rule_overlay', page: 'evs', anchor: 'evs-to-epr', meta: commonMeta },
      { type: 'PCR', id: 'PCR-1.1', title: 'Route actual SRS-backed work at address 1.1', state: 'READY', slotStatus: 'populated', playbackRole: 'route', page: 'pcr', anchor: 'route-engine', meta: commonMeta },
      { type: 'PIS', id: 'PIS-1.1', title: 'Package the bounded instruction slice for address 1.1', state: 'READY', slotStatus: 'populated', playbackRole: 'instruction_slice', page: 'pis', anchor: 'instruction-boundary', meta: commonMeta },
      { type: 'ALR', id: 'ALR-1.1', title: 'ALR stays a receipt-only container until address 1.1 generates real work events', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'alr', anchor: 'alr-role', meta: commonMeta },
      { type: 'ACP', id: 'ACP-1.1', title: 'ACP stays a receipt-only container until address 1.1 has SRS-backed work history', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'acp', anchor: 'cop-plus-alr', meta: commonMeta },
    ],
  },
  {
    id: 'MDP-DOCPLAY-002',
    groupRole: 'active_srs_spine',
    title: 'Address 1.2 continues the SRS spine',
    summary: 'SRS 1.2 remains active work. PRD and EVS may be inherited context from 1.1, and no HSG/PBG row is created because no gate is required at this address.',
    documents: [
      { type: 'PRD', id: 'PRD-1.2', title: 'Product intent overlay is inherited from address 1.1', state: 'INHERITED', slotStatus: 'inherited', playbackRole: 'product_intent_overlay', page: 'prd', anchor: 'role-in-the-standard', meta: commonMeta },
      { type: 'SRS', id: 'SRS-1.2', title: 'Continuous SRS spine address 1.2 exists', state: 'READY', slotStatus: 'populated', playbackRole: 'srs_spine', page: 'srs', anchor: 'role-in-the-standard', meta: commonMeta },
      { type: 'EVS', id: 'EVS-1.2', title: 'Proof rule overlay is inherited from address 1.1', state: 'INHERITED', slotStatus: 'inherited', playbackRole: 'evidence_rule_overlay', page: 'evs', anchor: 'evs-to-epr', meta: commonMeta },
      { type: 'PCR', id: 'PCR-1.2', title: 'Route actual SRS-backed work at address 1.2', state: 'READY', slotStatus: 'populated', playbackRole: 'route', page: 'pcr', anchor: 'route-engine', meta: commonMeta },
      { type: 'PIS', id: 'PIS-1.2', title: 'Package the bounded instruction slice for address 1.2', state: 'READY', slotStatus: 'populated', playbackRole: 'instruction_slice', page: 'pis', anchor: 'instruction-boundary', meta: commonMeta },
      { type: 'ALR', id: 'ALR-1.2', title: 'ALR stays a receipt-only container until address 1.2 generates real work events', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'alr', anchor: 'alr-role', meta: commonMeta },
      { type: 'ACP', id: 'ACP-1.2', title: 'ACP stays a receipt-only container until address 1.2 has SRS-backed work history', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'acp', anchor: 'cop-plus-alr', meta: commonMeta },
    ],
  },
  {
    id: 'MDP-DOCPLAY-003',
    groupRole: 'active_srs_spine',
    title: 'Address 1.3 records actual SRS-backed work history',
    summary: 'SRS 1.3 remains active work. EPR, RCR, STS, and ACR attach here because actual SRS-backed work/event history is being demonstrated, and no HSG/PBG row is created because no gate is required at this address.',
    documents: [
      { type: 'SRS', id: 'SRS-1.3', title: 'Continuous SRS spine address 1.3 exists', state: 'READY', slotStatus: 'populated', playbackRole: 'srs_spine', page: 'srs', anchor: 'role-in-the-standard', meta: commonMeta },
      { type: 'PCR', id: 'PCR-1.3', title: 'Route actual SRS-backed work at address 1.3', state: 'READY', slotStatus: 'populated', playbackRole: 'route', page: 'pcr', anchor: 'route-engine', meta: commonMeta },
      { type: 'PIS', id: 'PIS-1.3', title: 'Package the bounded instruction slice for address 1.3', state: 'READY', slotStatus: 'populated', playbackRole: 'instruction_slice', page: 'pis', anchor: 'instruction-boundary', meta: commonMeta },
      { type: 'EPR', id: 'EPR-1.3', title: 'Evidence records attach only after actual SRS-backed work occurs', state: 'PENDING', slotStatus: 'pending', playbackRole: 'evidence_record', page: 'epr', anchor: 'evidence-record', meta: commonMeta },
      { type: 'RCR', id: 'RCR-1.3', title: 'Repair records exist only when actual SRS-backed work needs repair', state: 'PENDING', slotStatus: 'pending', playbackRole: 'repair_record', page: 'rcr', anchor: 'repair-blocker', meta: commonMeta },
      { type: 'STS', id: 'STS-1.3', title: 'State records attach to actual SRS-backed work transitions', state: 'READY', slotStatus: 'satisfied', playbackRole: 'state_record', page: 'sts', anchor: 'authorized-transition', meta: commonMeta },
      { type: 'ACR', id: 'ACR-1.3', title: 'Conformance report rows exist only for actual SRS-backed work history', state: 'DRAFT', slotStatus: 'generated_by_runtime', playbackRole: 'acceptance_record', page: 'acr', anchor: 'report-card', meta: commonMeta },
      { type: 'ALR', id: 'ALR-1.3', title: 'ALR stays a receipt-only container until address 1.3 generates real work events', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'alr', anchor: 'alr-role', meta: commonMeta },
      { type: 'ACP', id: 'ACP-1.3', title: 'ACP stays a receipt-only container until address 1.3 has SRS-backed work history', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'acp', anchor: 'cop-plus-alr', meta: commonMeta },
    ],
  },
  {
    id: 'MDP-DOCPLAY-004',
    groupRole: 'active_srs_spine',
    title: 'Address 1.4 activates HSG for meaningful human review',
    summary: 'SRS 1.4 remains active work. PRD and EVS may be inherited context from 1.1, HSG appears here because human judgment is actually required at this address, and HTR records the resulting decision. PBG is not required at this address; HSG and PBG can occur together, but they do not need to, and this example demonstrates PBG separately at address 1.5.',
    documents: [
      { type: 'PRD', id: 'PRD-1.4', title: 'Product intent overlay is inherited unless a boundary changes it', state: 'INHERITED', slotStatus: 'inherited', playbackRole: 'product_intent_overlay', page: 'prd', anchor: 'role-in-the-standard', meta: commonMeta },
      { type: 'SRS', id: 'SRS-1.4', title: 'Continuous SRS spine address 1.4 exists', state: 'READY', slotStatus: 'populated', playbackRole: 'srs_spine', page: 'srs', anchor: 'role-in-the-standard', meta: commonMeta },
      { type: 'EVS', id: 'EVS-1.4', title: 'Proof rule overlay is inherited unless evidence rules change', state: 'INHERITED', slotStatus: 'inherited', playbackRole: 'evidence_rule_overlay', page: 'evs', anchor: 'evs-to-epr', meta: commonMeta },
      { type: 'PCR', id: 'PCR-1.4', title: 'Route actual SRS-backed work at address 1.4', state: 'READY', slotStatus: 'populated', playbackRole: 'route', page: 'pcr', anchor: 'route-engine', meta: commonMeta },
      { type: 'PIS', id: 'PIS-1.4', title: 'Package the bounded instruction slice for address 1.4', state: 'READY', slotStatus: 'populated', playbackRole: 'instruction_slice', page: 'pis', anchor: 'instruction-boundary', meta: commonMeta },
      { type: 'HSG', id: 'HSG-1.4', title: 'Human stop gate becomes required when judgment is meaningful', state: 'HUMAN_REVIEW_REQUIRED', slotStatus: 'required', playbackRole: 'conditional_human_gate', gate: true, page: 'hsg', anchor: 'gate-behavior', meta: commonMeta },
      { type: 'HTR', id: 'HTR-1.4', title: 'HTR records the human decision when HSG is used', state: 'PENDING', slotStatus: 'pending', playbackRole: 'human_decision_record', page: 'htr', anchor: 'htr-behavior', meta: commonMeta },
      { type: 'ALR', id: 'ALR-1.4', title: 'ALR stays a receipt-only container until address 1.4 generates real work events', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'alr', anchor: 'alr-role', meta: commonMeta },
      { type: 'ACP', id: 'ACP-1.4', title: 'ACP stays a receipt-only container until address 1.4 has SRS-backed work history', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'acp', anchor: 'cop-plus-alr', meta: commonMeta },
    ],
  },
  {
    id: 'ADDRESS-1.5',
    groupRole: 'active_srs_spine',
    title: 'Address 1.5 activates PBG for product-readiness review',
    summary: 'SRS 1.5 remains active work. PRD and EVS may be inherited context from 1.1, PBG appears here because product-readiness review is actually required at this address, and HTR records the resulting decision. HSG is not required at this address; this example demonstrated HSG separately at address 1.4.',
    documents: [
      { type: 'PRD', id: 'PRD-1.5', title: 'Product intent overlay is inherited unless a boundary changes it', state: 'INHERITED', slotStatus: 'inherited', playbackRole: 'product_intent_overlay', page: 'prd', anchor: 'role-in-the-standard', meta: commonMeta },
      { type: 'SRS', id: 'SRS-1.5', title: 'Continuous SRS spine address 1.5 exists', state: 'READY', slotStatus: 'populated', playbackRole: 'srs_spine', page: 'srs', anchor: 'role-in-the-standard', meta: commonMeta },
      { type: 'EVS', id: 'EVS-1.5', title: 'Proof rule overlay is inherited unless evidence rules change', state: 'INHERITED', slotStatus: 'inherited', playbackRole: 'evidence_rule_overlay', page: 'evs', anchor: 'evs-to-epr', meta: commonMeta },
      { type: 'PCR', id: 'PCR-1.5', title: 'Route actual SRS-backed work at address 1.5', state: 'READY', slotStatus: 'populated', playbackRole: 'route', page: 'pcr', anchor: 'route-engine', meta: commonMeta },
      { type: 'PIS', id: 'PIS-1.5', title: 'Package the bounded instruction slice for address 1.5', state: 'READY', slotStatus: 'populated', playbackRole: 'instruction_slice', page: 'pis', anchor: 'instruction-boundary', meta: commonMeta },
      { type: 'PBG', id: 'PBG-1.5', title: 'Product breakout gate becomes required for product-readiness review', state: 'HUMAN_REVIEW_REQUIRED', slotStatus: 'required', playbackRole: 'conditional_product_gate', gate: true, page: 'pbg', anchor: 'product-review', meta: commonMeta },
      { type: 'HTR', id: 'HTR-1.5', title: 'HTR records the product-review decision when PBG is used', state: 'PENDING', slotStatus: 'pending', playbackRole: 'human_decision_record', page: 'htr', anchor: 'htr-behavior', meta: commonMeta },
      { type: 'ALR', id: 'ALR-1.5', title: 'ALR stays a receipt-only container until address 1.5 generates real work events', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'alr', anchor: 'alr-role', meta: commonMeta },
      { type: 'ACP', id: 'ACP-1.5', title: 'ACP stays a receipt-only container until address 1.5 has SRS-backed work history', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'acp', anchor: 'cop-plus-alr', meta: commonMeta },
    ],
  },
  {
    id: 'SUPPORTING-CONCEPT-NOTES',
    groupRole: 'supporting_notes',
    title: 'Supporting concept notes',
    summary: 'Same-number alignment is an address grid, not execution semantics by itself. CMA is addressability only, and iDIY, Echo Lite, and AEL remain supporting concepts or receipt internals rather than active work-step rows. These notes are not active MDP or playback rows.',
    documents: [
      { type: 'CMA', id: 'CMA-SUPPORT-001', title: 'CMA is same-number addressability only', state: 'READY', slotStatus: 'supporting_only', playbackRole: 'supporting_concept', page: 'cam-commonmarkxl', anchor: 'addressability-no-execution', meta: commonMeta },
      { type: 'iDIY', id: 'IDIY-SUPPORT-001', title: 'iDIY remains a downstream companion layer', state: 'READY', slotStatus: 'supporting_only', playbackRole: 'supporting_concept', page: 'iterative-yaml', anchor: 'downstream-execution', meta: commonMeta },
      { type: 'Echo Lite', id: 'ECHO-SUPPORT-001', title: 'Echo Lite remains a supporting companion layer', state: 'READY', slotStatus: 'supporting_only', playbackRole: 'supporting_concept', page: 'echo-lite-synapse-lite', anchor: 'packet-behavior', meta: commonMeta },
      { type: 'AEL', id: 'AEL-SUPPORT-001', title: 'AEL is a log stream inside ALR/ACP, not a normal work row', state: 'DRAFT', slotStatus: 'receipt_only', playbackRole: 'receipt_record', page: 'ael', anchor: 'execution-log', meta: commonMeta },
    ],
  },
];

// PIS v0.1 execution/instruction spine. PIS answers what bounded instruction
// runs next against approved source truth and applicable PCR controls. PIS
// does not redefine SRS, PRD, EVS, HSG, or PBG; does not replace PCR or EVS;
// and does not create acceptance by itself. Generated output is not completion.
export const pisExecutionSpineBoundaryNote =
  'PIS packages bounded instructions against approved source truth. PIS does not approve product intent, redefine SRS, replace PCR, replace EVS, or create acceptance by itself.';

export const pisExecutionSpine = [
  {
    id: 'PIS-WIKI-001',
    title: 'Canonical wiki article instruction slice',
    instructionPurpose: 'Render and validate the canonical HADC Standard wiki article.',
    sourceTruthRefs: ['SRS-1.1', 'PRD-1.1', 'EVS-1.1'],
    pcrRefs: ['PCR-LINK-CHECK', 'PCR-ANCHOR-CHECK', 'PCR-ACCEPTANCE-CHECK'],
    expectedOutputs: ['EPR', 'STS', 'ALR/AEL'],
    gateBehavior: 'No HSG/PBG unless actually required.',
    playbackEligibility: 'active',
    boundaryNote: pisExecutionSpineBoundaryNote,
  },
  {
    id: 'PIS-WIKI-002',
    title: 'Concept link instruction slice',
    instructionPurpose: 'Add and validate concept pages, internal links, related links, and backlinks.',
    sourceTruthRefs: ['SRS-1.2', 'EVS-1.1'],
    pcrRefs: ['PCR-LINK-CHECK', 'PCR-ANCHOR-CHECK', 'PCR-ACCEPTANCE-CHECK'],
    expectedOutputs: ['EPR', 'STS', 'ALR/AEL'],
    gateBehavior: 'No HSG/PBG unless actually required.',
    playbackEligibility: 'active',
    boundaryNote: pisExecutionSpineBoundaryNote,
  },
  {
    id: 'PIS-WIKI-003',
    title: 'Receipt/conformance instruction slice',
    instructionPurpose: 'Render and validate the receipt/conformance explanation.',
    sourceTruthRefs: ['SRS-1.3', 'EVS-1.1'],
    pcrRefs: ['PCR-RECEIPT-EXPORT', 'PCR-ACCEPTANCE-CHECK'],
    expectedOutputs: ['EPR', 'STS', 'ACR/COP', 'ALR/AEL'],
    gateBehavior: 'No HSG/PBG unless actually required.',
    playbackEligibility: 'active',
    boundaryNote: pisExecutionSpineBoundaryNote,
  },
  {
    id: 'PIS-HSG-004',
    title: 'Human gate instruction slice',
    instructionPurpose: 'Demonstrate HSG stop behavior and HTR creation.',
    sourceTruthRefs: ['SRS-1.4', 'HSG-1.4', 'EVS-1.1'],
    pcrRefs: ['PCR-GATE-STOP', 'PCR-PLAYBACK-STEP', 'PCR-FAIL-TO-RCR', 'PCR-REPLAY-REPAIR', 'PCR-ACCEPTANCE-CHECK'],
    expectedOutputs: ['HTR', 'EPR', 'STS', 'ALR/AEL', 'RCR if FAIL or BLOCKED'],
    gateBehavior: 'HSG required.',
    playbackEligibility: 'active gate stop',
    boundaryNote: pisExecutionSpineBoundaryNote,
  },
  {
    id: 'PIS-PBG-005',
    title: 'Product gate instruction slice',
    instructionPurpose: 'Demonstrate PBG stop behavior and product HTR creation.',
    sourceTruthRefs: ['SRS-1.5', 'PBG-1.5', 'EVS-1.1'],
    pcrRefs: ['PCR-GATE-STOP', 'PCR-PLAYBACK-STEP', 'PCR-FAIL-TO-RCR', 'PCR-REPLAY-REPAIR', 'PCR-ACCEPTANCE-CHECK'],
    expectedOutputs: ['Product HTR', 'EPR', 'STS', 'ALR/AEL', 'RCR if FAIL or BLOCKED'],
    gateBehavior: 'PBG required.',
    playbackEligibility: 'active product gate stop',
    boundaryNote: pisExecutionSpineBoundaryNote,
  },
];

export function getPageBySlug(slug) {
  return wikiPages.find((page) => page.slug === slug) || null;
}

export function getActiveAlignmentGroups() {
  return alignmentGroups.filter((group) => group.groupRole !== 'supporting_notes');
}

export function getSupportingConceptGroup() {
  return alignmentGroups.find((group) => group.groupRole === 'supporting_notes') || null;
}

export function getAlignmentSequence() {
  return alignmentGroups.flatMap((group) =>
    group.documents
      .filter(isPlaybackActiveDocument)
      .map((document, index) => ({
      ...document,
      groupId: group.id,
      groupTitle: group.title,
      groupSummary: group.summary,
      sequenceId: `${group.id}::${document.id}`,
      sequenceIndex: index,
    }))
  );
}

export function findAlignedGroupBySectionId(sectionId) {
  return alignmentGroups.find((group) =>
    group.documents.some((document) => document.id === sectionId)
  ) || null;
}

export function isHumanGateDocument(document) {
  return Boolean(document?.gate || document?.type === 'HSG' || document?.type === 'PBG');
}

export function isPlaybackActiveDocument(document) {
  if (!document) return false;
  return !inactiveSlotStatuses.has(document.slotStatus || '');
}

export function getDocumentById(documentId) {
  return getAlignmentSequence().find((document) => document.id === documentId) || null;
}

export function getRoutePhrase(document) {
  if (!document) return 'Ready';
  if (isHumanGateDocument(document)) return 'Pause for human decision';
  if (document.type === 'SRS') return 'Traverse active SRS-backed work address';
  if (document.type === 'PRD') return 'Load product intent overlay';
  if (document.type === 'PCR') return 'Apply route/check/stop/repair rule';
  if (document.type === 'PIS') return 'Package bounded instruction slice';
  if (document.type === 'CMA') return 'Use addressable metadata only';
  if (document.type === 'EVS') return 'Load proof rule';
  if (document.type === 'PCS') return 'Protect approved source truth';
  if (document.type === 'COP') return 'Update conformance output';
  if (document.type === 'ALR') return 'Append agentic ledger record';
  if (document.type === 'ACP') return 'Combine COP and ALR';
  if (document.type === 'EPR') return 'Collect evidence receipt';
  if (document.type === 'RCR') return 'Open or inspect repair';
  if (document.type === 'HTR') return 'Inspect human observation record';
  if (document.type === 'ACR') return 'Update conformance report card';
  if (document.type === 'STS') return 'Update current state';
  if (document.type === 'WR') return 'Inspect waiver record';
  return 'Continue traversal';
}
