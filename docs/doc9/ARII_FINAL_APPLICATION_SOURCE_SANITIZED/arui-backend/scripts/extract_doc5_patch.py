import os
import json
import zipfile
import xml.etree.ElementTree as ET

def parse_cell(c, shared_strings, ns):
    t = c.attrib.get('t')
    if t == 's':
        v = c.find('main:v', ns)
        return shared_strings[int(v.text)] if v is not None and v.text else ''
    elif t == 'inlineStr':
        is_elem = c.find('main:is', ns)
        return ''.join([elem.text for elem in is_elem.iter() if elem.text]) if is_elem is not None else ''
    else:
        v = c.find('main:v', ns)
        if v is not None and v.text:
            return v.text
        is_elem = c.find('main:is', ns)
        return ''.join([elem.text for elem in is_elem.iter() if elem.text]) if is_elem is not None else ''

def read_sheet(fname, target_sheet_name):
    with zipfile.ZipFile(fname) as z:
        wb_xml = ET.fromstring(z.read('xl/workbook.xml'))
        ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
        
        shared_strings = []
        if 'xl/sharedStrings.xml' in z.namelist():
            ss_xml = ET.fromstring(z.read('xl/sharedStrings.xml'))
            for si in ss_xml.findall('main:si', ns):
                texts = [elem.text for elem in si.iter() if elem.tag.endswith('}t') and elem.text]
                shared_strings.append(''.join(texts))
        
        rels_xml = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
        rel_map = {r.attrib['Id']: r.attrib['Target'] for r in rels_xml}
        
        sheet_path = None
        for s in wb_xml.findall('main:sheets/main:sheet', ns):
            if s.attrib['name'] == target_sheet_name:
                rId = s.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']
                target = rel_map[rId].lstrip('/')
                sheet_path = target if target.startswith('xl/') else 'xl/' + target
                break
        if not sheet_path:
            raise ValueError(f"Sheet {target_sheet_name} not found in {fname}")
            
        sheet_xml = ET.fromstring(z.read(sheet_path))
        rows = []
        for r in sheet_xml.findall('main:sheetData/main:row', ns):
            row_dict = {}
            for c in r.findall('main:c', ns):
                coord = c.attrib.get('r', '')
                col_letter = ''.join([ch for ch in coord if ch.isalpha()])
                val = parse_cell(c, shared_strings, ns)
                row_dict[col_letter] = val
            rows.append(row_dict)
        return rows

def extract_pl_questions(rows, is_arui=True):
    # Header is rows[0]
    # Expected columns:
    # A: Domain/Dimension ID
    # B: Domain/Dimension
    # C: Metric ID
    # D: Metric
    # E: What It Measures (source definition)
    # F: Plain-Language Question
    # G: Clarification for Respondent
    # H: Metric-Specific Evidence Request
    # I: Public URL / Internal Source Guidance
    # J: Default Period Guidance
    # K: Developer Note
    questions = []
    for r in rows[1:]:
        domain_id = r.get('A', '').strip()
        metric_id = r.get('C', '').strip()
        if not domain_id or not metric_id:
            continue
        
        # Canonical full code formatting
        full_code = metric_id if '-' in metric_id else f"{domain_id}-{metric_id}"
        
        item = {
            "domainCode": domain_id,
            "domainName": r.get('B', '').strip(),
            "metricCode": metric_id,
            "fullCode": full_code,
            "metricName": r.get('D', '').strip(),
            "whatMeasured": r.get('E', '').strip(),
            "plainLanguageQuestion": r.get('F', '').strip(),
            "clarification": r.get('G', '').strip(),
            "evidenceRequest": r.get('H', '').strip(),
            "publicUrlGuidance": r.get('I', '').strip(),
            "periodGuidance": r.get('J', '').strip(),
            "developerNote": r.get('K', '').strip()
        }
        questions.append(item)
    return questions

def extract_evidence_families(rows):
    families = []
    for r in rows[1:]:
        num = r.get('A', '').strip()
        name = r.get('B', '').strip()
        desc = r.get('C', '').strip()
        if name:
            families.append({
                "number": int(num) if num.isdigit() else len(families) + 1,
                "name": name,
                "description": desc
            })
    return families

def extract_verification_controls(rows):
    controls = []
    for r in rows[1:]:
        cid = r.get('A', '').strip()
        if cid:
            controls.append({
                "controlId": cid,
                "control": r.get('B', '').strip(),
                "implementationRequirement": r.get('C', '').strip(),
                "appliesTo": r.get('D', '').strip(),
                "scoringTrustGuardrail": r.get('E', '').strip(),
                "owner": r.get('F', '').strip()
            })
    return controls

def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    arui_xlsx = os.path.join(root, '..', 'docs', 'doc5', 'ARUI_Master_v4_PlainLanguage_EvidencePatch_v2.xlsx')
    ecri_xlsx = os.path.join(root, '..', 'docs', 'doc5', 'ECRI_P0-3_P0-4_PlainLanguage_EvidencePatch_v2.xlsx')
    
    print(f"Reading ARUI: {arui_xlsx}")
    arui_q_rows = read_sheet(arui_xlsx, 'PL_Question_Bank_v2')
    arui_questions = extract_pl_questions(arui_q_rows, is_arui=True)
    print(f"Extracted {len(arui_questions)} ARUI plain-language questions (expected 143)")
    
    print(f"Reading ECRI: {ecri_xlsx}")
    ecri_q_rows = read_sheet(ecri_xlsx, 'PL_Question_Bank_v2')
    ecri_questions = extract_pl_questions(ecri_q_rows, is_arui=False)
    print(f"Extracted {len(ecri_questions)} ECRI plain-language questions (expected 132)")
    
    fam_rows = read_sheet(arui_xlsx, 'Evidence_Families_16')
    evidence_families = extract_evidence_families(fam_rows)
    print(f"Extracted {len(evidence_families)} Evidence Families (expected 16)")
    
    ctrl_rows = read_sheet(arui_xlsx, 'Evidence_Verification_v2')
    controls = extract_verification_controls(ctrl_rows)
    print(f"Extracted {len(controls)} Verification Controls (expected 16)")
    
    # Save outputs
    arui_reg = os.path.join(root, 'src', 'methodology', 'registry')
    ecri_reg = os.path.join(root, 'src', 'methodology', 'ecri_registry')
    
    with open(os.path.join(arui_reg, 'pl_question_bank_v2.json'), 'w') as f:
        json.dump(arui_questions, f, indent=2)
    with open(os.path.join(ecri_reg, 'pl_question_bank_v2.json'), 'w') as f:
        json.dump(ecri_questions, f, indent=2)
    with open(os.path.join(arui_reg, 'evidence_families_16.json'), 'w') as f:
        json.dump(evidence_families, f, indent=2)
    with open(os.path.join(ecri_reg, 'evidence_families_16.json'), 'w') as f:
        json.dump(evidence_families, f, indent=2)
    with open(os.path.join(arui_reg, 'evidence_verification_v2.json'), 'w') as f:
        json.dump(controls, f, indent=2)
    with open(os.path.join(ecri_reg, 'evidence_verification_v2.json'), 'w') as f:
        json.dump(controls, f, indent=2)
        
    print("Successfully exported all registries to JSON!")

if __name__ == '__main__':
    main()
