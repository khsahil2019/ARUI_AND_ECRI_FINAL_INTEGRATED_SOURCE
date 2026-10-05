# ARUI FINAL SYSTEM VERIFICATION MATRIX

**Release rule:** Any P0/P1/P2 failure blocks delivery. For every FAIL: reproduce → identify layer → identify root cause → fix → retest → regression test → record final PASS.

| Test | What to test | Expected | If FAIL — developer action | Status | Defect ID | Retest |
|---|---|---|---|---|---|---|
| PostgreSQL connection | Connect using production configuration | Connection succeeds | Check DB URL, credentials, network/SSL and pool; fix root cause; reconnect and execute a real transaction | | | |
| All migrations | Run from clean PostgreSQL DB | 100% migrations complete | Identify failed migration/schema conflict; correct migration safely; rerun from clean DB | | | |
| Seed/master data | Seed ARUI registry | 11 domains/143 metrics/69 cards/63 questions available | Trace registry loader/seed and data constraints; fix and reseed | | | |
| Authentication | Valid/invalid login | Correct session behaviour | Trace auth API, DB lookup, JWT/session handling; fix; retest valid/invalid/expired | | | |
| Role permissions | Institution/admin/optional verification roles | Server-side permissions enforced | Trace middleware and API authorization; fix; retest direct API calls | | | |
| Tenant isolation | Tenant A requests Tenant B data | 403/denied and no leakage | Fix tenant filter/middleware/query; retest URL and API ID substitution | | | |
| Institution creation | Create institution and user | Institution persists and user is correctly linked | Trace transaction and foreign keys; fix; restart and retest | | | |
| Assessment creation | Create ARUI assessment | Correct ARUI methodology/version pinned | Fix product routing/version selection; retest | | | |
| 11 domains | Registry and UI | Exactly 11 ARUI domains | Fix registry import/mapping; run integrity test | | | |
| 143 metrics | Registry and UI | Exactly 143 canonical ARUI metrics | Fix registry loading/mapping; rerun count and uniqueness tests | | | |
| 69 cards | Assessment cards | 69 cards available and mapped | Fix registry/DB mapping; retest all card links | | | |
| 63 questions | Question bank | 63 canonical questions available | Fix seed/registry import; retest question coverage | | | |
| Plain-language question UI | Open representative and boundary questions | Question + asking + provide + examples + why render | Fix question mapper/content fields; test all 63 and metric-linked prompts | | | |
| Question persistence | Save, refresh, resume | Response persists exactly | Trace API/database/state; fix duplicate/lost response issue | | | |
| Screening/pulse | Complete ARUI initial signals | Routing is deterministic and bounded | Trace screening query/routing; fix; retest each response state | | | |
| Domain flow | Move through domain questions | ARUI-specific flow works and is not ECRI copy | Fix route/state/registry mapping; run full golden path | | | |
| Evidence upload | PDF/DOCX/XLSX/image | File stored, linked and traceable | Trace multipart/storage/DB linkage; fix and retest download/reload | | | |
| Scanned PDF/OCR | Image-only PDF | OCR path invoked or clear limitation | Fix OCR/extraction integration; retest with scan | | | |
| DOCX extraction | Word document | Text extracted | Fix parser; retest with known document | | | |
| XLSX extraction | Workbook | Sheets/values extracted without silent loss | Fix spreadsheet parser; retest multiple sheets | | | |
| Image extraction | PNG/JPEG | OCR/image processing works or controlled limitation | Fix provider/extraction path; retest | | | |
| Large document | Large PDF/DOCX | Chunked/structured processing; no arbitrary first-slice-only analysis | Fix chunking/processing; retest downstream AI and reconciliation | | | |
| SHA-256 duplicate detection | Upload same file twice | Duplicate rejected according to policy | Fix hashing/storage check; retest same and different files | | | |
| Provenance | Trace extracted fact to source | Document/source/page or location trace available | Fix provenance IDs/mapping and persistence; rerun extraction | | | |
| AI provider abstraction | Mock provider | Deterministic development analysis | Fix provider interface/config; retest without external key | | | |
| AI normal analysis | Valid evidence | Structured finding returned | Trace extraction → provider → schema validation → persistence; fix and retry | | | |
| AI unavailable | Remove/disable API key | Pending/fallback state, no fabricated result | Fix provider error handling; retest | | | |
| AI timeout | Simulate timeout | Recoverable failure + retry | Fix job/status/retry handling; retest | | | |
| AI malformed output | Invalid provider response | Schema validation rejects bad payload | Fix validation boundary; retest | | | |
| AI no invention | Unsupported claim | No fabricated evidence | Fix prompt/validation/reconciliation guard; retest adversarial evidence | | | |
| No silent answer change | Compare before/after AI | Institution response unchanged | Fix mutation path; retest | | | |
| Reconciliation supported | Claim matches evidence | Supported status recorded | Fix comparison/status mapping | | | |
| Reconciliation mismatch | Claim 85, evidence 27 | Both values retained; variance 58 | Fix reconciliation record/status; retest continue/clarify/replace | | | |
| Mismatch closure | Continue with current evidence | Original claim + supported value + variance preserved | Fix closure state/audit history | | | |
| Deterministic scoring | Controlled reference cases | Application exactly matches independent calculation | Locate scoring function/input mapping; fix; rerun all scoring tests | | | |
| Boundary scoring | Min/max/boundary values | No invalid scores/rounding anomalies | Fix normalization/aggregation; rerun boundary suite | | | |
| Score tampering | Modify client score fields | Server ignores/rejects manipulation | Fix server-side authority; retest direct API | | | |
| Baseline freeze | Complete baseline | Baseline immutable | Fix assessment version/state logic; test overwrite attempts | | | |
| Reassessment | Create second run | New run does not overwrite baseline | Fix version/run logic; retest | | | |
| Transformation delta | Change controlled inputs | Current minus baseline correct | Fix comparison calculation/data mapping | | | |
| Executive report | Generate | Correct current canonical data | Trace result → report payload → renderer; remove hard-coded data | | | |
| 143-metric report | Generate | All 143 metrics represented | Fix report payload/renderer and pagination | | | |
| Board scorecard | Generate | Leadership-specific concise output | Fix report builder/data mapping | | | |
| Evidence dossier | Generate | Evidence/provenance/mismatch information correct | Fix dossier builder; retest with mismatch | | | |
| Transformation roadmap | Generate | Actions derive from gaps/result | Fix roadmap generation/data mapping | | | |
| PDF validity | Open every PDF | Valid PDF, no corruption | Fix PDF stream/fonts/page generation; regenerate and inspect every page | | | |
| PDF visual QA | Inspect every page | No blank/footer-only/duplicate/clipped pages | Fix layout/page-break logic; regenerate and inspect again | | | |
| HTML public profile | Generate/open | Standalone profile renders | Fix generator/assets/data mapping | | | |
| Profile/report consistency | Compare canonical result | Same score/dimensions/institution/version | Fix shared canonical payload source; regenerate all | | | |
| Website package | Extract/open index.html | Works independently | Fix package paths/assets; test clean folder/browser | | | |
| Search | Search outputs/evidence | Correct records returned | Fix indexing/query/filter state | | | |
| Filters | Combine filters | Correct subset returned | Fix API/UI filter logic | | | |
| Download | Download reports/evidence where permitted | File opens and correct MIME/name | Fix endpoint/storage headers | | | |
| Sharing | Share public output | Only intended data exposed | Fix token/public permission logic; retest unauthorized access | | | |
| Mobile responsive | 375/390/430px + desktop | No layout breakage | Fix responsive CSS/components; retest all primary screens | | | |
| Mobile upload/camera | Supported mobile browser | File/camera capture works | Fix input/permission/upload flow; retest | | | |
| Restart persistence | Restart server | Assessment/evidence/status persists | Trace DB persistence/state recovery; fix; restart twice | | | |
| Network interruption | Interrupt upload/save | Controlled recovery/no corrupt records | Fix transaction/retry handling; rerun | | | |
| Console errors | Browser console on golden path | No unexplained errors | Identify source component/API, fix, rebuild and rerun affected regression tests | | | |
| API errors | Invalid/missing parameters | Controlled status/error JSON | Fix validation/error middleware; retest positive/negative paths | | | |
| Security | ID tampering/path traversal/oversized upload | Denied safely | Fix validation/security boundary; rerun security suite | | | |
| Obsolete assessor language | Repository + reports + UI search | No mandatory assessor/certification language | Remove user-facing legacy language; rerun search | | | |
| ARUI/ECRI isolation | Attempt engine crossover | No methodology/data contamination | Fix productCode/entitlement/query filtering; rerun isolation suite | | | |
| Clean production build | Fresh install/build | Build succeeds | Diagnose dependency/build failure; fix; rebuild from clean state | | | |
| Full golden path | Login → profile → pulse → assessment → evidence → AI → reconciliation → score → reports → profile → reassessment | Entire journey works without manual DB edits | Diagnose failing layer, fix, rerun full journey and regression suite | | | |

## Final release gates
- P0 = 0
- P1 = 0
- P2 = 0
- All required tests PASS
- Automated tests PASS
- Golden path PASS
- Security/tenant isolation PASS
- Five reports visually inspected
- Public HTML profile verified
- Clean production build verified
- Final developer QA report signed
