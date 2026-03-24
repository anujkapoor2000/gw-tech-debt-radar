// ─── Tech Debt Radar -- Scan Data ─────────────────────────────────────────────
// PHASE 1 (PoC): Data is static here. Engineers add findings manually.
// PHASE 2 (Production): Replace getScanResult() with a real Claude API call.
// See README.md for the Claude prompt and API integration guide.

export var FILES = [
  { id: 'PC-001', file: 'PolicyValidationPlugin.gs',  module: 'PolicyCenter',  category: 'Validation' },
  { id: 'BC-002', file: 'BillingWorkflowHandler.gs',   module: 'BillingCenter', category: 'Workflow'   },
  { id: 'CC-003', file: 'ClaimAssignmentRule.gs',       module: 'ClaimCenter',   category: 'Assignment' },
];

export var STATIC_RESULTS = {
  'PC-001': {
    file: 'PolicyValidationPlugin.gs', module: 'PolicyCenter',
    riskLevel: 'CRITICAL', riskScore: 87, debtHours: 14,
    headline: 'Critical N+1 query pattern and dead code causing production timeouts',
    findings: [
      { id: 'TD-001', severity: 'CRITICAL', category: 'Performance', effort: 'M', gwSpecific: true,
        title: 'N+1 Query Inside Validation Loop',
        description: 'Query.make(PolicyLine) called inside for-loop. One DB round-trip per iteration. Times out on 100+ line HO-3 policies.',
        location: 'validatePolicy() line 26',
        impact: 'Policy validation timeouts on new business and renewal flows.' },
      { id: 'TD-002', severity: 'HIGH', category: 'Maintainability', effort: 'S', gwSpecific: false,
        title: 'Magic Number: Hardcoded Threshold 99',
        description: 'ExposureCount threshold hardcoded as 99. Should be a rating configuration parameter.',
        location: 'validatePolicy() line 44',
        impact: 'Any threshold change requires a code deployment.' },
      { id: 'TD-003', severity: 'HIGH', category: 'Dead-Code', effort: 'S', gwSpecific: false,
        title: 'Dead Method: legacyValidate() Has No Callers',
        description: 'legacyValidate() last modified 2018, zero callers. Increases maintenance surface.',
        location: 'legacyValidate() line 55',
        impact: 'Confuses future maintainers. Inflates build size.' },
      { id: 'TD-004', severity: 'MEDIUM', category: 'Maintainability', effort: 'S', gwSpecific: false,
        title: 'DRY Violation: Premium Check Duplicated',
        description: 'premium > 50000 check copy-pasted into validateLine(). Changes need two edits.',
        location: 'validateLine() line 63',
        impact: 'Divergence risk -- one copy gets updated, the other does not.' },
    ],
    remediationPlan: [
      { priority: 1, category: 'Quick Win',    effort: '3 hours',   action: 'Extract Query.make() outside the for-loop using a single batch fetch before iteration.' },
      { priority: 2, category: 'Quick Win',    effort: '30 minutes',action: 'Delete legacyValidate() after confirming no callers in full codebase search.' },
      { priority: 3, category: 'Sprint Task',  effort: '2 hours',   action: 'Replace magic number 99 with a configuration parameter in the rating tables.' },
      { priority: 4, category: 'Sprint Task',  effort: '1 hour',    action: 'Extract shared premium validation into a helper called by both sites.' },
    ],
    jiraTickets: [
      { key: 'GW-DEBT-001', type: 'Tech Debt', priority: 'Critical', points: 3,
        summary: 'Fix N+1 query in PolicyValidationPlugin.validatePolicy()',
        ac: 'Single batch query executes before loop; no per-iteration DB calls.' },
      { key: 'GW-DEBT-002', type: 'Tech Debt', priority: 'Medium', points: 1,
        summary: 'Remove dead legacyValidate() method from PolicyValidationPlugin',
        ac: 'Method deleted; no compile errors; regression tests pass.' },
      { key: 'GW-DEBT-003', type: 'Tech Debt', priority: 'High', points: 2,
        summary: 'Move hardcoded exposure threshold to rating configuration table',
        ac: 'Value driven from config; no magic numbers in source.' },
    ],
    metrics: { cyclomaticComplexity: 9, duplicateBlocks: 2, deadCodeLines: 12, hardcodedValues: 3, missingErrorHandling: 0 },
  },

  'BC-002': {
    file: 'BillingWorkflowHandler.gs', module: 'BillingCenter',
    riskLevel: 'HIGH', riskScore: 74, debtHours: 10,
    headline: 'SQL injection risk and silent exception swallowing in billing handler',
    findings: [
      { id: 'TD-001', severity: 'CRITICAL', category: 'Security', effort: 'S', gwSpecific: false,
        title: 'SQL Injection via String Concatenation',
        description: 'findInvoiceByRef() concatenates user input directly into a raw SQL query string without parameterisation.',
        location: 'findInvoiceByRef() line 121',
        impact: 'Full DB compromise possible. OWASP Top 10.' },
      { id: 'TD-002', severity: 'HIGH', category: 'Reliability', effort: 'S', gwSpecific: false,
        title: 'Empty Catch Block -- Silent Exception Swallowing',
        description: 'catch block in processInvoice() is empty. Payment failures silently discarded.',
        location: 'processInvoice() catch block',
        impact: 'Payment failures go undetected. Financial reconciliation breaks silently.' },
      { id: 'TD-003', severity: 'HIGH', category: 'GW-Best-Practice', effort: 'M', gwSpecific: true,
        title: 'Deprecated: setStatusDirect() Bypasses GW Workflow',
        description: 'setStatusDirect() skips workflow engine, validation rules, and audit trail. GW Cloud upgrade blocker.',
        location: 'processInvoice() line 100',
        impact: 'Workflow state corruption. Missing audit entries. Blocks Q3 upgrade.' },
      { id: 'TD-004', severity: 'MEDIUM', category: 'Reliability', effort: 'M', gwSpecific: false,
        title: 'Unbounded In-Memory Cache Causes Memory Leak',
        description: '_cache ArrayList grows indefinitely. Not thread-safe. Causes OOM under load.',
        location: '_cache field, processInvoice()',
        impact: 'Intermittent billing service OOM restarts in production.' },
    ],
    remediationPlan: [
      { priority: 1, category: 'Quick Win',   effort: '1 hour',  action: 'Replace raw SQL concatenation with parameterised Query.make() call immediately.' },
      { priority: 2, category: 'Quick Win',   effort: '1 hour',  action: 'Add structured logging and re-throw in empty catch block; create alert on payment failure.' },
      { priority: 3, category: 'Sprint Task', effort: '4 hours', action: 'Replace setStatusDirect() with proper GW workflow transition to restore audit trail.' },
      { priority: 4, category: 'Sprint Task', effort: '2 hours', action: 'Replace unbounded ArrayList with bounded ConcurrentHashMap or remove the cache.' },
    ],
    jiraTickets: [
      { key: 'GW-DEBT-004', type: 'Bug',       priority: 'Critical', points: 2,
        summary: 'CRITICAL: Fix SQL injection in BillingWorkflowHandler.findInvoiceByRef()',
        ac: 'Parameterised query used; no string concatenation in SQL.' },
      { key: 'GW-DEBT-005', type: 'Tech Debt', priority: 'High',     points: 1,
        summary: 'Fix empty catch block in processInvoice() -- add logging and alerting',
        ac: 'All payment failures logged; alert fires within 1 minute of failure.' },
      { key: 'GW-DEBT-006', type: 'Tech Debt', priority: 'High',     points: 3,
        summary: 'Replace setStatusDirect() with workflow transition in BillingWorkflowHandler',
        ac: 'Workflow engine invoked; audit trail entries present for all status changes.' },
    ],
    metrics: { cyclomaticComplexity: 7, duplicateBlocks: 0, deadCodeLines: 0, hardcodedValues: 2, missingErrorHandling: 2 },
  },

  'CC-003': {
    file: 'ClaimAssignmentRule.gs', module: 'ClaimCenter',
    riskLevel: 'HIGH', riskScore: 71, debtHours: 8,
    headline: 'Deprecated class with O(n squared) query pattern handling live assignment traffic',
    findings: [
      { id: 'TD-001', severity: 'HIGH', category: 'Performance', effort: 'L', gwSpecific: true,
        title: 'O(n^2) Nested Loop with N+1 Query Pattern',
        description: 'Nested for-loops over adjusters and AssignedClaims. Each inner iteration triggers a lazy-load DB fetch. 10,000+ queries per assignment with 200 adjusters.',
        location: 'assignClaim() lines 160-170',
        impact: 'Assignment job runs minutes instead of seconds. Claims queue backs up.' },
      { id: 'TD-002', severity: 'HIGH', category: 'Reliability', effort: 'M', gwSpecific: false,
        title: 'Race Condition: Global Mutable Static State',
        description: 'lastAssignedAdjuster is a static class variable shared across all threads. Concurrent assignments corrupt each other.',
        location: 'static var lastAssignedAdjuster',
        impact: 'Claims assigned to wrong adjuster under concurrent load.' },
      { id: 'TD-003', severity: 'MEDIUM', category: 'GW-Best-Practice', effort: 'L', gwSpecific: true,
        title: '@Deprecated Class Still Handling Production Traffic',
        description: 'Class annotated @Deprecated with note to use ClaimRoutingService, but no callers updated. Debt grows with every GW upgrade.',
        location: 'Class declaration',
        impact: 'Migration effort compounds. Each upgrade increases risk.' },
    ],
    remediationPlan: [
      { priority: 1, category: 'Quick Win',    effort: '2 hours',  action: 'Remove static lastAssignedAdjuster and replace with local variable to eliminate race condition.' },
      { priority: 2, category: 'Sprint Task',  effort: '4 hours',  action: 'Replace nested loops with single batch query fetching all adjuster workloads at once.' },
      { priority: 3, category: 'Backlog Item', effort: '8 hours',  action: 'Migrate all callers from ClaimAssignmentRule to ClaimRoutingService and retire deprecated class.' },
    ],
    jiraTickets: [
      { key: 'GW-DEBT-007', type: 'Bug',       priority: 'High',   points: 2,
        summary: 'Fix race condition: remove static mutable state from ClaimAssignmentRule',
        ac: 'lastAssignedAdjuster removed; concurrent assignments produce correct results.' },
      { key: 'GW-DEBT-008', type: 'Tech Debt', priority: 'High',   points: 5,
        summary: 'Optimise ClaimAssignmentRule: replace O(n^2) loop with batch query',
        ac: 'Assignment completes under 2 seconds for 200+ adjuster pool.' },
      { key: 'GW-DEBT-009', type: 'Tech Debt', priority: 'Medium', points: 8,
        summary: 'Migrate from ClaimAssignmentRule to ClaimRoutingService',
        ac: 'All callers use ClaimRoutingService; ClaimAssignmentRule deleted.' },
    ],
    metrics: { cyclomaticComplexity: 11, duplicateBlocks: 0, deadCodeLines: 6, hardcodedValues: 1, missingErrorHandling: 1 },
  },
};

// ─── getScanResult ────────────────────────────────────────────────────────────
// PHASE 1 (PoC): Returns static data after a simulated delay.
// PHASE 2 (Production): Replace with a real Claude API call.
//
// Example production implementation:
//
//   export async function getScanResult(fileItem) {
//     const response = await fetch('https://api.anthropic.com/v1/messages', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         model: 'claude-sonnet-4-6',
//         max_tokens: 2000,
//         system: YOUR_SYSTEM_PROMPT,
//         messages: [{ role: 'user', content: fileItem.code }],
//       }),
//     });
//     const data = await response.json();
//     return JSON.parse(data.content[0].text);
//   }

export function getScanResult(fileId) {
  return new Promise(function(resolve) {
    setTimeout(function() {
      resolve(STATIC_RESULTS[fileId] || null);
    }, 2800);
  });
}
