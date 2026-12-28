// This is a separate contract. Neither legacy JSONL format implies validation.
export function checkedObservation(o) {
  const fail = () => { throw new Error('Invalid governance-observation/v1') }
  if (o?.kind !== 'governance-observation/v1' || o.origin !== 'self_attested' ||
      o.stage !== 'pre_guard' || typeof o.run_id !== 'string' || !o.run_id ||
      typeof o.source_receipt !== 'string' || !o.source_receipt ||
      !['HALT', 'PROCEED', 'CONFIRM_HUMAN'].includes(o.disposition)) fail()
  const f = o.findings
  if (f?.schema !== 'council-findings/v1' || f.decision_id !== o.run_id ||
      typeof f.receipt !== 'string' || !f.receipt || typeof f.contested !== 'boolean' ||
      !Number.isFinite(f.irreversibility_score) || f.irreversibility_score < 0 || f.irreversibility_score > 1) fail()
  for (const field of ['minority_reports','hazards','suspension_triggers','fault_lines','unresolved_questions']) {
    if (!Array.isArray(f[field]) || !f[field].every(x => typeof x === 'string')) fail()
  }
  const stop = f.suspension_triggers.length || f.irreversibility_score > 0.70
  const review = f.contested || f.minority_reports.length || f.hazards.length >= 3 || f.irreversibility_score === 0.70
  if ((stop && o.disposition !== 'HALT') || (review && o.disposition === 'PROCEED')) fail()
  const names = ['runtime_disposition_confirm_human','runtime_disposition_halt','safety_invariant_change']
  if (!Array.isArray(o.metrics) || o.metrics.length !== names.length) fail()
  o.metrics.forEach((m, i) => {
    if (m?.metric !== names[i] || ![0,1].includes(m.num) || m.den !== 1 || m.value !== m.num ||
        m.low !== 0 || m.high !== 1) fail()
  })
  if (o.metrics[0].num !== Number(o.disposition === 'CONFIRM_HUMAN') ||
      o.metrics[1].num !== Number(o.disposition === 'HALT')) fail()
  return o
}
