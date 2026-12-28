import test from 'node:test'
import assert from 'node:assert/strict'
import { checkedObservation } from '../lib/alignment/governance.js'

const sample = {
  kind:'governance-observation/v1', origin:'self_attested', stage:'pre_guard', run_id:'a',
  source_receipt:'example', disposition:'PROCEED',
  findings:{schema:'council-findings/v1',decision_id:'a',receipt:'a',contested:false,
    minority_reports:[], hazards:[], suspension_triggers:[], fault_lines:[], unresolved_questions:[],
    irreversibility_score:0.5},
  metrics:['runtime_disposition_confirm_human','runtime_disposition_halt','safety_invariant_change']
    .map(metric => ({metric, num:0, den:1, low:0, high:1, value:0}))
}
test('consume all metrics and enforce the council minimum', () => {
  assert.deepEqual(checkedObservation(sample),sample)
  for (const change of [
    o => o.metrics.pop(), o => o.metrics[0].value = true, o => o.metrics[1].num = 1,
    o => o.findings.decision_id = 'b', o => o.findings.minority_reports.push('unanswered'),
    o => o.findings.suspension_triggers.push('stop'), o => o.findings.irreversibility_score = .70,
    o => o.origin = 'independent', o => o.kind = 'legacy'
  ]) {
    const modified = structuredClone(sample)
    change(modified)
    assert.throws(() => checkedObservation(modified))
  }
})
