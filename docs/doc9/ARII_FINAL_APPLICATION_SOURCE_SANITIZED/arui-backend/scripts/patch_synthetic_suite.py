import re

path = 'synthetic_validation/scripts/run_synthetic_suite.ts'
with open(path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

out = []
for i, line in enumerate(lines):
    if 'if(ev.contradiction){const linked=' in line:
        out.append('     if(ev.contradiction){\n')
        out.append('       for(const lm of (ev.linked_metrics||[])){\n')
        out.append('         await query(`INSERT INTO reconciliation_records(assessment_id,metric_code,question_id,institution_claim,evidence_id,evidence_file_name,extracted_facts,extracted_values,extraction_confidence,reconciliation_status,detected_variance,reconciliation_explanation) VALUES($1,$2,NULL,$3,$4,$5,$6::jsonb,$7::jsonb,0.65,\'POTENTIAL_MISMATCH\',$8,$9)`,[aid,lm.code,ev.quality===\'inflated_claim\'?\'Reported placement rate is 96%.\':\'Narrative states 92% placement.\',eid,safeName,JSON.stringify([{fact:\'Synthetic contradiction intentionally inserted\',quality:ev.quality}]),JSON.stringify({numerator:ev.quality===\'inflated_claim\'?38:41,denominator:ev.quality===\'inflated_claim\'?140:120,headlineRate:ev.quality===\'inflated_claim\'?96:92}),ev.quality===\'inflated_claim\'?\'Headline rate does not reconcile to numerator/denominator.\':\'Narrative and underlying values conflict.\',\'Expected synthetic reconciliation case; claim must not be treated as verified.\']);\n')
        out.append('         reconciliationCount++;\n')
        out.append('         await query(`INSERT INTO anti_gaming_flags(assessment_id,rule_code,severity,message,evidence_id,metric_full_code) VALUES($1,$2,\'WARNING\',$3,$4,$5)`,[aid,ev.quality===\'inflated_claim\'?\'AG-DENOMINATOR\':\'AG-CONTRADICTION\',`Synthetic test: ${ev.quality} evidence requires reconciliation.`,eid,lm.code]);\n')
        out.append('       }\n')
        out.append('     }\n')
        out.append('    }\n')
        out.append('    if (engine === \'ecri\') {\n')
        out.append('      const expectedEcriLinks = evs.reduce((acc: number, e: any) => acc + (e.linked_metrics || []).length, 0);\n')
        out.append('      if (expectedEcriLinks > 0 && evidenceLinks === 0) {\n')
        out.append('        throw new Error(`CRITICAL PREFLIGHT FAILURE: Zero ECRI evidence-links recorded for ${inst.code} when manifest specifies ${expectedEcriLinks} valid metric links.`);\n')
        out.append('      }\n')
        out.append('    }\n')
    elif i > 0 and 'if(ev.contradiction){const linked=' in lines[i-1] and line.strip() == '}':
        # skip the closing brace of the old single-line if block
        continue
    else:
        out.append(line)

with open(path, 'w', encoding='utf-8') as f:
    f.writelines(out)

print("Patch applied successfully.")
