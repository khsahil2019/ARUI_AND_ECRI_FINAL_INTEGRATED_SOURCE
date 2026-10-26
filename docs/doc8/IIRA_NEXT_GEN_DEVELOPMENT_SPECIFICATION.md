# Industry Integration Readiness Assessment (IIRA) V3.0
## Master Development Specification & Architecture Blueprint

> **Document Authority:** Canonical Source of Truth for IIRA Next-Generation Development  
> **Target Systems:** ARUI & ECRI Integrated Platform (`arui-backend`, `arui-frontend`, `university-insights-main`)  
> **Version Status:** Frozen Candidate Specification (V3.0 / P0-P7 Final)  
> **Source Directory:** `docs/doc8/iira/` (Synthesizing 8 Audited & Canonical Workbooks)  
> **Date:** October 2026  

---

## Table of Contents
1. [Executive Summary & Core Architectural Principles](#1-executive-summary--core-architectural-principles)
2. [Comprehensive Source Inventory of Workbooks in `docs/doc8`](#2-comprehensive-source-inventory-of-workbooks-in-docsdoc8)
3. [Dimension & Capability Hierarchy (11 Dimensions, 55 Capabilities)](#3-dimension--capability-hierarchy-11-dimensions-55-capabilities)
4. [Canonical Metric Control Master (55 Metrics)](#4-canonical-metric-control-master-55-metrics)
5. [25 Evidence Packs Master (EP01 – EP25)](#5-25-evidence-packs-master-ep01--ep25)
6. [65-Question Assessment Instrument & Evidence Mapping](#6-65-question-assessment-instrument--evidence-mapping)
7. [Institutional Context Overlays & Required Maturity Framework (8 Contexts)](#7-institutional-context-overlays--required-maturity-framework-8-contexts)
8. [Scoring Protocol, Component Rubrics & Evidence Gating](#8-scoring-protocol-component-rubrics--evidence-gating)
9. [Diagnostic Engine & Rule Library (DR01 – DR10)](#9-diagnostic-engine--rule-library-dr01--dr10)
10. [Multi-Factor Priority Model & Mathematical Formulation](#10-multi-factor-priority-model--mathematical-formulation)
11. [Intervention Framework & Transformation Roadmaps (90-Day & 12-Month)](#11-intervention-framework--transformation-roadmaps-90-day--12-month)
12. [Report Output Schema & Contract (18 Sections)](#12-report-output-schema--contract-18-sections)
13. [Formal Release Gates (G01 – G09) & Change Governance](#13-formal-release-gates-g01--g09--change-governance)
14. [Verification Test Harness & Deterministic Scenarios](#14-verification-test-harness--deterministic-scenarios)
15. [Next-Generation Engineering & Implementation Blueprint](#15-next-generation-engineering--implementation-blueprint)

---

## 1. Executive Summary & Core Architectural Principles

The **Industry Integration Readiness Assessment (IIRA)** is a comprehensive, evidence-grounded framework designed to evaluate, diagnose, and accelerate how higher education institutions integrate with industry, employers, technology ecosystems, and commercial partners. The documents under `docs/doc8` represent the audited, canonical V3.0 specification which supersedes previous ad-hoc or purely self-reported assessment models.

### Core Principles That MUST Govern All Next-Generation Development:

1. **Claim ≠ Evidence (EVP-01 Rule)**:  
   Every institution-entered score, count, percentage, or response is strictly a **CLAIM** until verified, reconciled, and proven by traceable evidence artifacts. The system must store declared values in separate fields (`institutionDeclaredValue`) from reconciled, scoreable values (`reconciledVerifiedValue`).

2. **Evidence Gates (Hard Stops)**:  
   No performance score or maturity advancement may be awarded based on unsupported self-claims. If an institution claims Level 3 or 4 maturity but fails mandatory proof points, the score is gated or held. Missing evidence is flagged as an **evidence remediation task**, never silently converted to zero (which implies evidenced absence) nor imputed.

3. **Tripartite Metric Structure**:  
   Each capability is evaluated across three distinct, weighted components:  
   - **Mechanism (45%)**: Institutional policies, formal structures, advisory governance, dedicated roles, and systematic processes.  
   - **Implementation (30%)**: Operational execution, student/faculty participation coverage, activity depth, and ongoing delivery.  
   - **Outcome (25%)**: Realized institutional, learner, and partner impact, commercialization, baseline tracking, and verified results.  
   *Approved Outcome N/A Rule*: When an outcome is formally approved as structurally not applicable to an institution's mission, the formula renormalizes to **60% Mechanism + 40% Implementation**. Missing outcome data is **NEVER** treated as N/A.

4. **Deterministic Diagnostics**:  
   Diagnostics are driven by deterministic rules (DR01–DR10) and a 5-axis investigation framework (Scope, Mechanism, Implementation, Outcome, Evidence) rather than unconstrained LLM hallucinations.

5. **Strict Change Control & Governance**:  
   Overrides, manual adjustments, and threshold changes require documented rationale, approver identification, timestamping, and pre/post audit tracking.

---

## 2. Comprehensive Source Inventory of Workbooks in `docs/doc8`

The `docs/doc8/iira` directory contains 8 specialized Microsoft Excel workbooks that collectively form the canonical V3 specification:

| Workbook Filename | Size | Sheets | Canonical Role in Architecture |
| :--- | :--- | :--- | :--- |
| `IIRA_FINAL_SPECIFICATION_CANDIDATE_V3 (1).xlsx` | 97.7 KB | 21 | **Master Candidate Specification**: Unified synthesis of all P0 packages, metric controls, maturity rubrics, diagnostics, priority models, roadmaps, and release gates. |
| `Industry_Integration_Readiness_Assessment_IIRA_V2_5_AUDITED (1).xlsx` | 85.8 KB | 33 | **Audited Baseline Specification (V2.5)**: Complete historical baseline with 11 dimensions, 55 capabilities, 65 questions, 15 core evidence packs, protocols, and audit trails. |
| `IIRA_P0-2_Canonical_Metric_Control_FINAL (1).xlsx` | 17.6 KB | 2 | **P0-2 Metric Control**: Definitive operational definitions, units, numerators, denominators, inclusion/exclusion rules, and discrepancy rules for all 55 metrics. |
| `IIRA_P0-4_Maturity_Required_Maturity_FINAL (1).xlsx` | 20.7 KB | 3 | **P0-4 Maturity & Contexts**: Metric-level maturity anchors (M0–M4) and the 8 institutional context overlays defining Required Maturity. |
| `IIRA_P0-5_Scoring_Evidence_Rules_FINAL (1).xlsx` | 20.0 KB | 4 | **P0-5 Scoring & Rubrics**: Component rubrics (Mechanism, Implementation, Outcome), scoring formulas, deterministic scoring test cases, and metric evidence mapping. |
| `IIRA_P0-6_Evidence_25_Packs_FINAL (1).xlsx` | 29.7 KB | 4 | **P0-6 Evidence Architecture**: The expanded 25 Evidence Packs (EP01–EP25), mandatory proof points, extraction targets, and complete metric/question coverage. |
| `IIRA_P0-7_Diagnostics_Prioritisation_Roadmap_Report_FINAL (1).xlsx` | 44.8 KB | 13 | **P0-7 Diagnostic & Transformation Engine**: Diagnostic investigations, 10 reusable diagnostic rules, 5-factor priority formula, 55 intervention menus, 90-day & 12-month roadmaps, and 18-section report schema. |
| `IIRA_FINAL_QA_Release_Gates (1).xlsx` | 8.2 KB | 3 | **Final QA & Release Governance**: Structural verification checklist, acceptance audit summary, and the 9 Hard Release Gates (G01–G09). |

---

## 3. Dimension & Capability Hierarchy (11 Dimensions, 55 Capabilities)

IIRA is structured into **11 equal-weighted Dimensions** (9.090909% each = 100.0% total). Each dimension comprises exactly **5 Capabilities** (55 capabilities total).

| Dimension ID | Dimension Name | Normalized Weight | What It Measures |
| :--- | :--- | :---: | :--- |
| **D1** | Industry Intelligence & Foresight | 9.0909% | Understanding present industry conditions, emerging sectors, technologies, roles and future signals. |
| **D2** | Industry Strategy & Future Engagement | 9.0909% | Identifying priority current/future industries and maintaining a deliberate engagement roadmap. |
| **D3** | Industry Ecosystem & Relationship Depth | 9.0909% | Building meaningful relationships across employers, startups, SMEs, technology firms, public organisations and other ecosystem players. |
| **D4** | Industry-Integrated Education | 9.0909% | Integrating industry input, expertise and real-world problems into programmes and learning. |
| **D5** | Work-Integrated Learning & Student Exposure | 9.0909% | Providing meaningful student exposure to workplaces, projects, internships and work-based learning. |
| **D6** | Faculty–Industry Integration | 9.0909% | Keeping faculty connected to current professional practice, technologies and industry problems. |
| **D7** | Research, Knowledge & Technology Exchange | 9.0909% | Creating two-way movement of knowledge, expertise, research and technology between institution and industry. |
| **D8** | Industry-Funded Innovation & Venture Collaboration | 9.0909% | Enabling industry to fund, co-develop, pilot, adopt or commercialise university technologies, startups and solutions. |
| **D9** | Industry Outcomes & Strategic Value | 9.0909% | Measuring value created for students, institution, industry and the wider ecosystem. |
| **D10** | Institutional Adaptation & Continuous Renewal | 9.0909% | Turning industry intelligence and feedback into institutional change and continuous renewal. |
| **D11** | International & Future Industry Positioning | 9.0909% | Building substantive cross-border industry relationships and actively positioning for future industries, emerging companies and strategic opportunities. |

### Capability Breakdown by Dimension

#### Dimension D1: Industry Intelligence & Foresight
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D1-C1` | `MET-D1-C1` | **Industry Landscape Awareness** | Understanding industries relevant to programmes, region and institutional mission. | `EP01, EP03` |
| `D1-C2` | `MET-D1-C2` | **Emerging Sector Tracking** | Identifying sectors that are growing, transforming or becoming strategically important. | `EP01` |
| `D1-C3` | `MET-D1-C3` | **Technology & AI Signals** | Tracking technology and digital changes relevant to disciplines and sectors. | `EP01` |
| `D1-C4` | `MET-D1-C4` | **Future Skill & Role Intelligence** | Identifying emerging roles and changing skill requirements. | `EP01` |
| `D1-C5` | `MET-D1-C5` | **Industry Intelligence Sources** | Using employers, startups, alumni, associations, market data, research and other sources. | `EP01` |

#### Dimension D10: Institutional Adaptation & Continuous Renewal
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D10-C1` | `MET-D10-C1` | **Industry Feedback** | Regular collection and use of partner feedback. | `EP14` |
| `D10-C2` | `MET-D10-C2` | **Change Detection** | Identification of changes in technology, business models, skills and employment. | `EP01, EP14` |
| `D10-C3` | `MET-D10-C3` | **Institutional Response** | Changes to programmes, faculty development, research and student activities. | `EP14, EP05, EP08` |
| `D10-C4` | `MET-D10-C4` | **Response Speed** | Ability to respond within a reasonable timeframe. | `EP14` |
| `D10-C5` | `MET-D10-C5` | **Continuous Renewal** | Regular refresh of industry strategy and engagement priorities. | `EP02, EP14` |

#### Dimension D11: International & Future Industry Positioning
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D11-C1` | `MET-D11-C1` | **International Industry Relationships** | Substantive cross-border industry relationships beyond MoUs or conference attendance. | `EP15` |
| `D11-C2` | `MET-D11-C2` | **Future Industry Positioning** | Identification of future industries and business models relevant to institutional mission. | `EP01, EP02` |
| `D11-C3` | `MET-D11-C3` | **Emerging Company Pipeline** | Targeting relevant startups, scale-ups and emerging companies in priority sectors. | `EP02` |
| `D11-C4` | `MET-D11-C4` | **Cross-Border Innovation & R&D** | International joint R&D, pilots, technology exchange or industry problem-solving. | `EP15, EP08, EP12` |
| `D11-C5` | `MET-D11-C5` | **Global Opportunity Conversion** | Converting international/future targets into active partnerships, adoption, investment or measurable outcomes. | `EP02, EP12, EP13, EP15` |

#### Dimension D2: Industry Strategy & Future Engagement
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D2-C1` | `MET-D2-C1` | **Current Industry Priorities** | Identifying the industries the institution needs to engage with today. | `EP02` |
| `D2-C2` | `MET-D2-C2` | **Future Industry Priorities** | Identifying sectors likely to become important over the next 3–5 years. | `EP01, EP02` |
| `D2-C3` | `MET-D2-C3` | **Emerging Startup & Company Mapping** | Identifying relevant startups, scale-ups and emerging companies. | `EP02` |
| `D2-C4` | `MET-D2-C4` | **Industry Engagement Roadmap** | Maintaining a practical roadmap for developing priority relationships. | `EP02` |
| `D2-C5` | `MET-D2-C5` | **Ownership & Review** | Assigning ownership, targets and review mechanisms for industry engagement. | `EP02` |

#### Dimension D3: Industry Ecosystem & Relationship Depth
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D3-C1` | `MET-D3-C1` | **Industry Network** | Breadth of relevant organisations with active relationships. | `EP03` |
| `D3-C2` | `MET-D3-C2` | **Relationship Depth** | Depth of engagement beyond symbolic or inactive partnerships. | `EP03` |
| `D3-C3` | `MET-D3-C3` | **Strategic Industry Partners** | Long-term relationships with organisations important to institutional priorities. | `EP03, EP04` |
| `D3-C4` | `MET-D3-C4` | **Relationship Diversity** | Coverage across employers, startups, SMEs, technology firms, public bodies, associations and other relevant players. | `EP03` |
| `D3-C5` | `MET-D3-C5` | **Partnership Continuity** | Ability to sustain and renew productive relationships. | `EP15, EP03` |

#### Dimension D4: Industry-Integrated Education
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D4-C1` | `MET-D4-C1` | **Industry Input to Curriculum** | Industry contribution to programme and curriculum review. | `EP05, EP04` |
| `D4-C2` | `MET-D4-C2` | **Industry Participation in Teaching** | Industry experts contributing to teaching, mentoring or academic activities. | `EP05` |
| `D4-C3` | `MET-D4-C3` | **Real Industry Problems in Learning** | Use of authentic industry problems, cases and challenges. | `EP05` |
| `D4-C4` | `MET-D4-C4` | **Industry-Relevant Projects** | Student projects connected to real industry needs. | `EP05` |
| `D4-C5` | `MET-D4-C5` | **Curriculum Responsiveness** | Speed and quality of academic response to changing industry requirements. | `EP05, EP14` |

#### Dimension D5: Work-Integrated Learning & Student Exposure
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D5-C1` | `MET-D5-C1` | **Internship Access** | Availability of relevant work-based opportunities. | `EP06` |
| `D5-C2` | `MET-D5-C2` | **Internship Quality** | Quality, relevance, supervision and learning value of internships. | `EP06` |
| `D5-C3` | `MET-D5-C3` | **Apprenticeships / Work-Based Learning** | Availability of deeper work-based learning models. | `EP06` |
| `D5-C4` | `MET-D5-C4` | **Industry Projects** | Student participation in real industry projects. | `EP06` |
| `D5-C5` | `MET-D5-C5` | **Student Industry Exposure** | Broader exposure to workplaces, professionals, technologies and practices. | `EP06, EP14` |

#### Dimension D6: Faculty–Industry Integration
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D6-C1` | `MET-D6-C1` | **Faculty Industry Exposure** | Direct exposure of faculty to current industry environments. | `EP07` |
| `D6-C2` | `MET-D6-C2` | **Faculty Professional Engagement** | Faculty participation in professional practice, associations or industry activities. | `EP07` |
| `D6-C3` | `MET-D6-C3` | **Industry Experts in Academic Activities** | Industry professionals contributing to faculty and academic development. | `EP07, EP14` |
| `D6-C4` | `MET-D6-C4` | **Faculty Industry Projects** | Faculty participation in consultancy, applied projects or industry R&D. | `EP07, EP08, EP09` |
| `D6-C5` | `MET-D6-C5` | **Faculty Capability Renewal** | Faculty development based on changing industry and technology requirements. | `EP07, EP14` |

#### Dimension D7: Research, Knowledge & Technology Exchange
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D7-C1` | `MET-D7-C1` | **Industry-Sponsored Research** | Research funded or supported by industry. | `EP08` |
| `D7-C2` | `MET-D7-C2` | **Industry Problem-Based Research** | Research addressing real industry problems. | `EP08` |
| `D7-C3` | `MET-D7-C3` | **Consultancy & Expert Services** | Institutional expertise provided to industry. | `EP09` |
| `D7-C4` | `MET-D7-C4` | **Technology / Knowledge Transfer** | Movement of university knowledge or technology into industry. | `EP10, EP12` |
| `D7-C5` | `MET-D7-C5` | **Joint Research & Development** | Joint R&D activity between institution and industry. | `EP08` |

#### Dimension D8: Industry-Funded Innovation & Venture Collaboration
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D8-C1` | `MET-D8-C1` | **Industry-Funded Innovation** | Industry funding for university technology, product or service development. | `EP08, EP11` |
| `D8-C2` | `MET-D8-C2` | **Industry-Supported Startups** | Industry investment, sponsorship, mentoring or infrastructure for university/student ventures. | `EP11` |
| `D8-C3` | `MET-D8-C3` | **Industry Pilot & Validation** | Industry testing or validating university-developed solutions. | `EP12` |
| `D8-C4` | `MET-D8-C4` | **Technology Adoption & Deployment** | Industry adoption or operational deployment of university-developed solutions. | `EP12` |
| `D8-C5` | `MET-D8-C5` | **Strategic Commercialisation** | Licensing, investment, commercialisation, acquisition, integration or strategic adoption. | `EP10, EP11, EP12` |

#### Dimension D9: Industry Outcomes & Strategic Value
| Capability ID | Metric ID | Capability / Metric Name | Source Definition | Mapped Evidence Packs |
| :--- | :--- | :--- | :--- | :--- |
| `D9-C1` | `MET-D9-C1` | **Student Outcomes** | Internships, projects, recruitment, exposure and related outcomes. | `EP06, EP13` |
| `D9-C2` | `MET-D9-C2` | **Research Outcomes** | Research funding, publications, patents, solutions and other outputs. | `EP08, EP10, EP13` |
| `D9-C3` | `MET-D9-C3` | **Innovation Outcomes** | Prototypes, pilots, startups, deployments and technology outcomes. | `EP11, EP12, EP13` |
| `D9-C4` | `MET-D9-C4` | **Institutional Value** | Revenue, infrastructure, expertise, networks, reputation and capability gains. | `EP13` |
| `D9-C5` | `MET-D9-C5` | **Industry Value** | Measurable value created for industry partners. | `EP13, EP14` |

---

## 4. Canonical Metric Control Master (55 Metrics)

Every metric in the IIRA specification is an operational construct with defined units, numerators, denominators, inclusion rules, and discrepancy gates.

```
Canonical Formula:
Metric Score = (Mechanism_Score × 0.45) + (Implementation_Score × 0.30) + (Outcome_Score × 0.25)
Approved Outcome N/A Formula:
Metric Score = (Mechanism_Score × 0.60) + (Implementation_Score × 0.40)
```

| Metric ID | Measurement Unit | Numerator | Denominator | Reporting Period | Discrepancy Gate Rule |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `MET-D1-C1` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying industry landscape awareness instances meeting the inclusion rule in the reporting period | All eligible industry landscape awareness instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D1-C2` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying emerging sector tracking instances meeting the inclusion rule in the reporting period | All eligible emerging sector tracking instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D1-C3` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying technology & ai signals instances meeting the inclusion rule in the reporting period | All eligible technology & ai signals instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D1-C4` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying future skill & role intelligence instances meeting the inclusion rule in the reporting period | All eligible future skill & role intelligence instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D1-C5` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying industry intelligence sources instances meeting the inclusion rule in the reporting period | All eligible industry intelligence sources instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D2-C1` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying current industry priorities instances meeting the inclusion rule in the reporting period | All eligible current industry priorities instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D2-C2` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying future industry priorities instances meeting the inclusion rule in the reporting period | All eligible future industry priorities instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D2-C3` | Solution, pilot, venture or deployment instance | Number of solutions/ventures reaching each explicitly defined stage, with stage transitions reported separately | All solutions/ventures entering the relevant stage or cohort | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D2-C4` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying industry engagement roadmap instances meeting the inclusion rule in the reporting period | All eligible industry engagement roadmap instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D2-C5` | IP asset or transfer transaction | Number of IP assets at each verified stage (disclosure, filed, granted, licensed, transferred, used) reported separately | All eligible disclosed/managed IP assets for the defined cohort/period; do not use one denominator across non-comparable stages | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D3-C1` | Canonical distinct organisation; classify active/dormant and relationship type | Number of canonical distinct organisations meeting the active/substantive relationship rule during the reporting period | All canonical distinct organisations in the declared partner portfolio eligible for this metric at period end | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D3-C2` | Canonical distinct organisation; classify active/dormant and relationship type | Number of canonical distinct organisations meeting the active/substantive relationship rule during the reporting period | All canonical distinct organisations in the declared partner portfolio eligible for this metric at period end | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D3-C3` | Canonical distinct organisation; classify active/dormant and relationship type | Number of canonical distinct organisations meeting the active/substantive relationship rule during the reporting period | All canonical distinct organisations in the declared partner portfolio eligible for this metric at period end | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D3-C4` | Canonical distinct organisation; classify active/dormant and relationship type | Number of canonical distinct organisations meeting the active/substantive relationship rule during the reporting period | All canonical distinct organisations in the declared partner portfolio eligible for this metric at period end | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D3-C5` | Canonical distinct organisation; classify active/dormant and relationship type | Number of canonical distinct organisations meeting the active/substantive relationship rule during the reporting period | All canonical distinct organisations in the declared partner portfolio eligible for this metric at period end | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D4-C1` | Programme/course offering in the reporting period | Number of eligible programme/course offerings with traceable industry input and an approved or delivered curriculum/learning change | All programme/course offerings in the declared scope and reporting period | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D4-C2` | IP asset or transfer transaction | Number of IP assets at each verified stage (disclosure, filed, granted, licensed, transferred, used) reported separately | All eligible disclosed/managed IP assets for the defined cohort/period; do not use one denominator across non-comparable stages | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D4-C3` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying real industry problems in learning instances meeting the inclusion rule in the reporting period | All eligible real industry problems in learning instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D4-C4` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying industry-relevant projects instances meeting the inclusion rule in the reporting period | All eligible industry-relevant projects instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D4-C5` | Programme/course offering in the reporting period | Number of eligible programme/course offerings with traceable industry input and an approved or delivered curriculum/learning change | All programme/course offerings in the declared scope and reporting period | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D5-C1` | Eligible student or student-placement instance; report both where relevant | Number of eligible students completing a qualifying work-based learning activity meeting duration, supervision and evaluation rules | All students eligible for the activity in the defined cohort/period | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D5-C2` | Eligible student or student-placement instance; report both where relevant | Number of eligible students completing a qualifying work-based learning activity meeting duration, supervision and evaluation rules | All students eligible for the activity in the defined cohort/period | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D5-C3` | Eligible student or student-placement instance; report both where relevant | Number of eligible students completing a qualifying work-based learning activity meeting duration, supervision and evaluation rules | All students eligible for the activity in the defined cohort/period | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D5-C4` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying industry projects instances meeting the inclusion rule in the reporting period | All eligible industry projects instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D5-C5` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying student industry exposure instances meeting the inclusion rule in the reporting period | All eligible student industry exposure instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D6-C1` | Eligible faculty member and engagement instance | Number of eligible faculty with at least one verified substantive industry engagement and/or number of verified engagement instances | All faculty eligible under the declared scope; state whether metric is person-rate or activity-rate | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D6-C2` | Eligible faculty member and engagement instance | Number of eligible faculty with at least one verified substantive industry engagement and/or number of verified engagement instances | All faculty eligible under the declared scope; state whether metric is person-rate or activity-rate | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D6-C3` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying industry experts in academic activities instances meeting the inclusion rule in the reporting period | All eligible industry experts in academic activities instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D6-C4` | Eligible faculty member and engagement instance | Number of eligible faculty with at least one verified substantive industry engagement and/or number of verified engagement instances | All faculty eligible under the declared scope; state whether metric is person-rate or activity-rate | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D6-C5` | Eligible faculty member and engagement instance | Number of eligible faculty with at least one verified substantive industry engagement and/or number of verified engagement instances | All faculty eligible under the declared scope; state whether metric is person-rate or activity-rate | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D7-C1` | Project/contract; financial amounts tracked separately | Number/value of qualifying industry-funded or contracted projects reaching the defined status | All eligible projects/proposals/contracts in scope; financial rates use separately defined proposed/contracted/invoiced/received denominators | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D7-C2` | Project/contract; financial amounts tracked separately | Number/value of qualifying industry-funded or contracted projects reaching the defined status | All eligible projects/proposals/contracts in scope; financial rates use separately defined proposed/contracted/invoiced/received denominators | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D7-C3` | Project/contract; financial amounts tracked separately | Number/value of qualifying industry-funded or contracted projects reaching the defined status | All eligible projects/proposals/contracts in scope; financial rates use separately defined proposed/contracted/invoiced/received denominators | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D7-C4` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying technology / knowledge transfer instances meeting the inclusion rule in the reporting period | All eligible technology / knowledge transfer instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D7-C5` | Project/contract; financial amounts tracked separately | Number/value of qualifying industry-funded or contracted projects reaching the defined status | All eligible projects/proposals/contracts in scope; financial rates use separately defined proposed/contracted/invoiced/received denominators | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D8-C1` | Project/contract; financial amounts tracked separately | Number/value of qualifying industry-funded or contracted projects reaching the defined status | All eligible projects/proposals/contracts in scope; financial rates use separately defined proposed/contracted/invoiced/received denominators | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D8-C2` | Solution, pilot, venture or deployment instance | Number of solutions/ventures reaching each explicitly defined stage, with stage transitions reported separately | All solutions/ventures entering the relevant stage or cohort | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D8-C3` | Solution, pilot, venture or deployment instance | Number of solutions/ventures reaching each explicitly defined stage, with stage transitions reported separately | All solutions/ventures entering the relevant stage or cohort | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D8-C4` | Solution, pilot, venture or deployment instance | Number of solutions/ventures reaching each explicitly defined stage, with stage transitions reported separately | All solutions/ventures entering the relevant stage or cohort | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D8-C5` | Solution, pilot, venture or deployment instance | Number of solutions/ventures reaching each explicitly defined stage, with stage transitions reported separately | All solutions/ventures entering the relevant stage or cohort | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D9-C1` | Outcome indicator with numerator, denominator and period | Number/value meeting the metric's defined outcome threshold in the declared cohort/period | All eligible cases in the same cohort/period; report missing follow-up and response rate | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D9-C2` | Project/contract; financial amounts tracked separately | Number/value of qualifying industry-funded or contracted projects reaching the defined status | All eligible projects/proposals/contracts in scope; financial rates use separately defined proposed/contracted/invoiced/received denominators | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D9-C3` | Solution, pilot, venture or deployment instance | Number of solutions/ventures reaching each explicitly defined stage, with stage transitions reported separately | All solutions/ventures entering the relevant stage or cohort | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D9-C4` | Outcome indicator with numerator, denominator and period | Number/value meeting the metric's defined outcome threshold in the declared cohort/period | All eligible cases in the same cohort/period; report missing follow-up and response rate | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D9-C5` | Outcome indicator with numerator, denominator and period | Number/value meeting the metric's defined outcome threshold in the declared cohort/period | All eligible cases in the same cohort/period; report missing follow-up and response rate | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D10-C1` | Feedback item/case or partner response cycle | Number of actionable feedback cases with documented decision and closed action within target period | All actionable feedback cases received in the declared period | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D10-C2` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying change detection instances meeting the inclusion rule in the reporting period | All eligible change detection instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D10-C3` | Feedback item/case or partner response cycle | Number of actionable feedback cases with documented decision and closed action within target period | All actionable feedback cases received in the declared period | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D10-C4` | Feedback item/case or partner response cycle | Number of actionable feedback cases with documented decision and closed action within target period | All actionable feedback cases received in the declared period | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D10-C5` | Feedback item/case or partner response cycle | Number of actionable feedback cases with documented decision and closed action within target period | All actionable feedback cases received in the declared period | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D11-C1` | Canonical distinct organisation; classify active/dormant and relationship type | Number of canonical distinct organisations meeting the active/substantive relationship rule during the reporting period | All canonical distinct organisations in the declared partner portfolio eligible for this metric at period end | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D11-C2` | Eligible instance/population defined by metric; count and rate reported together where possible | Number of qualifying future industry positioning instances meeting the inclusion rule in the reporting period | All eligible future industry positioning instances/population in the declared scope and period, with exclusions recorded | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D11-C3` | IP asset or transfer transaction | Number of IP assets at each verified stage (disclosure, filed, granted, licensed, transferred, used) reported separately | All eligible disclosed/managed IP assets for the defined cohort/period; do not use one denominator across non-comparable stages | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D11-C4` | Project/contract; financial amounts tracked separately | Number/value of qualifying industry-funded or contracted projects reaching the defined status | All eligible projects/proposals/contracts in scope; financial rates use separately defined proposed/contracted/invoiced/received denominators | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |
| `MET-D11-C5` | International partner/activity/participant, declared separately | Number of international relationships with substantive dated activity and/or completed joint outcomes | All international partners/activities/participants eligible under the defined scope | Academic year or rolling 12 months; explicitly declare period; use cohort-specific period for outcomes. | Material mismatch in identity, status, period, denominator, count or amount => hold affected metric pending clarification/adjudication. |

### Metric Scoreability Rules
- **All Components Required**: If outcome is applicable, evidence must exist for Mechanism, Implementation, and Outcome before a final score is calculated.
- **Missing ≠ Zero**: Missing evidence or blank input marks the metric as `NOT SCOREABLE / PROVISIONAL`. A zero score (0.0) is awarded **ONLY** when lack of capability is explicitly evidenced and verified.
- **Discrepancy Gate (G05)**: If the institution-claimed value differs materially from evidence-extracted records (e.g. claimed 85 active partners vs 27 distinct verified partners), the metric is placed on `HOLD` pending user clarification.

---

## 5. 25 Evidence Packs Master (EP01 – EP25)

The IIRA evidence architecture expands from the original 15 core packs to **25 logical evidence packs**. These are logical proof specifications, **NOT** mandatory document upload counts. An institution can satisfy multiple packs through a single comprehensive source (e.g. an audited annual report), or submit targeted registers.

| Pack ID | Evidence Pack Name | Primary Purpose | Mandatory Proof Points | AI Extraction Targets | Weak Evidence / Rejection Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **EP01** | **Industry Intelligence & Foresight Pack** | Prove systematic monitoring of current and emerging industry change. | Source/date; sector or industry change; technology/market/workforce change; institutional implication; action/owner; review/update point. | Sources, dates, sectors, technologies, trends, implications, owners, review dates. | Generic policy; undated narrative; unsupported statement that industry is changing. |
| **EP02** | **Industry Strategy & Future Pipeline Pack** | Prove deliberate prioritisation of current and future industry targets. | Priority sectors; target organisations; rationale; desired relationship; owner; stage/status; next action; review date. | Priority sectors, organisation names, owner, stage, target relationship, dates, next actions. | Names-only list; generic strategy; old MoU list. |
| **EP03** | **Industry Relationship & Engagement Pack** | Prove active relationships rather than MoU volume. | Partner identity; relationship type; activity; date/period; participants; output/action; current status. | Distinct partners, activities, dates, status, outputs, relationship type, duplicates. | MoU alone; photos; generic testimonials; unsupported count. |
| **EP04** | **Industry Advisory & Committee Pack** | Prove meaningful external input into institutional decisions. | Committee/advisory body; external member/organisation; meeting date; agenda/input; decision/action; owner; follow-up. | External names/orgs, dates, agenda, recommendations, decisions, owners, follow-up. | Attendance sheet alone; undated minutes; constitution only. |
| **EP05** | **Curriculum & Academic Integration Pack** | Prove industry input is translated into curriculum or academic practice. | Programme/course; external input; recommendation; approved change; version/date; implementation. | Programme, course, partner/input, recommendation, approved change, date/version. | Generic syllabus; policy; MoU; unsupported alignment claim. |
| **EP06** | **Student Work-Based Learning Pack** | Prove structured student exposure to work and industry. | Programme/cohort; partner; activity; number/percentage; duration; learning structure; feedback/outcome; period. | Student counts, cohort, programme, partner, duration, activity, dates, outcome. | Photos; generic certificates; policy only. |
| **EP07** | **Faculty–Industry Engagement Pack** | Prove substantive faculty engagement with industry/professional practice. | Faculty/role; partner; engagement type; date/period; substantive activity; output/outcome. | Faculty names/roles, partners, activities, dates, outputs. | Guest lecture photo; generic list; unsupported count. |
| **EP08** | **Industry Research & Funding Pack** | Prove externally supported research and R&D. | Partner/funder; project/problem; university role; support/funding type; amount/value band; dates; output/status. | Partner, project, funding/support, value, dates, PI/team, outputs, status. | Press release; generic project list; self-created summary only. |
| **EP09** | **Consultancy & Knowledge Exchange Pack** | Prove industry-facing consultancy and knowledge exchange. | Partner; problem/scope; institution role; period; deliverable; value/support; outcome/status. | Client, scope, dates, deliverable, value, status, team. | Brochure; service catalogue; testimonial alone. |
| **EP10** | **Technology Transfer & IP Pack** | Prove movement of university knowledge/technology/IP toward external use. | Technology/IP; origin/owner; partner; transfer mechanism; agreement/date; use/deployment status; outcome/value. | IP/technology, owner, partner, agreement, date, licence/transfer, status. | Patent list alone; invention disclosure; generic brochure. |
| **EP11** | **Industry Innovation & Startup Funding Pack** | Prove industry support to university/student ventures and innovation. | Venture/technology; industry partner; support type; amount/value band; stage; institutional role; outcome/status. | Venture, partner, support, funding/value, stage, date, outcome. | Startup list; demo-day photos; generic incubation report. |
| **EP12** | **Pilot, Deployment & Commercialisation Pack** | Prove problem-to-solution-to-pilot-to-adoption chain. | Problem; university solution; partner; pilot period; pilot result; adoption/deployment decision; commercial/strategic next step. | Problem, solution, partner, pilot dates, result, deployment, adoption, licence/order, next step. | Prototype/demo; press release; pilot proposal. |
| **EP13** | **Industry Outcomes & Value Pack** | Prove measurable value delivered to institution and partners. | Outcome metric; baseline/comparison where relevant; result; period; beneficiary; source; partner confirmation where appropriate. | Metrics, baselines, results, periods, beneficiaries, sources. | Generic success statement; testimonial alone; activity count as outcome. |
| **EP14** | **Industry Feedback & Institutional Response Pack** | Prove external feedback changes institutional decisions/practice. | Feedback source; date; issue/signal; decision/action; owner; implementation evidence; review/follow-up. | Source, date, issue, recommendation, action, owner, implementation, follow-up. | Anonymous generic chart; policy without feedback linkage. |
| **EP15** | **International Industry Engagement Pack** | Prove substantive cross-border industry engagement where claimed. | International partner; country/region; relationship type; activity; date/period; outcome; strategic relevance. | Partner, country, activity, dates, project/outcome, strategic relevance. | International MoU/logo list; conference attendance alone. |
| **EP16** | **Industry Partner Data Quality & Deduplication** | Reliable master partner register and defensible counts. | Canonical name; aliases; parent/subsidiary; registration/location; relationship status; source; last verified date. | Names, aliases, identifiers, parent links, locations, duplicate candidates. | Unnormalised spreadsheets; names-only lists; duplicate rows. |
| **EP17** | **Partner Segmentation, Strategic Value & Relationship Health** | Quality segmentation, strategic relevance and health of relationships. | Segment; strategic fit; engagement frequency; reciprocal value; sponsor; health/status; next action. | Segments, scores, activity dates, value, owners, health status. | Subjective labels without criteria; dormant partners counted active. |
| **EP18** | **Industry Challenge & Problem Bank** | Structured capture and reuse of industry problems for learning/research/innovation. | Problem statement; originating partner; date; constraints; target users; permission; status; matched course/team. | Problems, sectors, partners, permissions, status, matches. | Generic case studies not linked to real partner needs. |
| **EP19** | **Workforce Demand, Skills & Role Validation** | Employer-validated workforce/skills signals and feedback loops. | Role/skill; sector; source employer; date; evidence; programme mapping; action/review. | Roles, skills, employers, dates, programme links, action. | Generic skill lists without source/date or programme implication. |
| **EP20** | **Joint Labs, Facilities & Shared Infrastructure** | Industry-linked labs, equipment, facilities and shared use with outcomes. | Facility; owner/operator; partner; investment/resource; access rules; utilisation; activities; outputs. | Facilities, assets, contributions, usage, partners, outputs. | Inauguration photos; MoU without operating data. |
| **EP21** | **Industry Events, Expert Sessions & Talent Access** | Events and expert access with evidence of depth, continuity and follow-through. | Event/session; date; speakers/organisations; participants; content; follow-up; resulting activity. | Events, experts, participants, dates, follow-up. | Photos/posters alone; attendance without content/follow-up. |
| **EP22** | **Student-to-Industry Outcomes & Employer Validation** | Employer-validated student outcomes beyond placement counts. | Cohort; partner/employer; outcome definition; time window; count/denominator; source; verification. | Cohorts, outcomes, employers, dates, denominators, verification. | Offers counted as joined; self-reported outcomes without caveat. |
| **EP23** | **International Mobility & Cross-Border Work-Based Learning** | Student/faculty mobility, international projects and work-based learning. | Participant; country/partner; activity; dates; learning objectives; completion; output; funding/status. | Countries, participants, activity types, dates, outputs. | Agreement or nomination counted as completed mobility. |
| **EP24** | **Governance, Risk, Ethics & Data Protection in Industry Work** | Controls for contracts, student safety, IP, conflicts, confidentiality and data sharing. | Policy/control; owner; risk assessment; contract clauses; consent; incident/exception; review date. | Controls, owners, clauses, incidents, reviews, exceptions. | Policy-only evidence where operational implementation is claimed. |
| **EP25** | **International Strategic Partnerships & Global Industry Positioning** | Long-horizon global industry positioning, international corporate pipelines and strategic value. | Target multinational/global ecosystem; rationale; sponsor; stage; joint agenda; activity/output; next milestone. | Global targets, pipeline stages, owners, milestones, outputs. | Logo pages; MoUs without activity; travel records without outputs. |

---

## 6. 65-Question Assessment Instrument & Evidence Mapping

The operational assessment questionnaire contains **65 smart questions** organized across the 11 dimensions. Each question specifies whether evidence is required, mapped packs, proof focus, and upload rule.

| Question ID | Dimension | Capability | Question Text | Evidence Flag | Mapped Packs | Proof & Reconciliation Focus | Upload Rule |
| :---: | :---: | :---: | :--- | :---: | :---: | :--- | :--- |
| **Q01** | `D1` | `D1-C1` | Which industry sectors and ecosystem areas are most relevant to your institution today? | **No** | `EP01` | Industry sector profile is contextual; evidence only if used to support a scored foresight claim. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q02** | `D1` | `D1-C1` | Which types of organisations matter most to those sectors for your institution? | **No** | `EP03` | Organisation-type mix; validate against distinct partner register only when an active-network claim is made. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q03** | `D1` | `D1-C2` | How does your institution identify sectors or business models that are changing or emerging? | **Yes** | `EP01` | Dated source + identified industry change + institutional implication/action. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q04** | `D1` | `D1-C3` | Which technologies or digital changes are you currently tracking because they may affect your priority sectors? | **No** | `EP01` | Technology/sector list must trace to dated intelligence source or monitoring record. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q05** | `D1` | `D1-C4` | Does the institution identify new roles or changing skills that may affect its programmes? | **Yes** | `EP01` | Future role/skill signal plus source, date and institutional implication. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q06** | `D1` | `D1-C5` | Which sources does the institution use to understand industry change? | **No** | `EP01` | Sources must be identifiable and dated; generic source lists do not prove systematic monitoring. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q07** | `D2` | `D2-C1` | Which industries are priority targets for deeper engagement over the next 12–24 months? | **No** | `EP02` | Priority sectors with rationale, owner and next action/review. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q08** | `D2` | `D2-C2` | Which sectors or industries do you expect to become strategically important in the next 3–5 years? | **No** | `EP01, EP02` | Future-sector rationale should link to intelligence and the future-industry pipeline. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q09** | `D2` | `D2-C3` | Does the institution actively identify relevant startups, scale-ups and emerging companies? | **Yes** | `EP02` | Named startup/scale-up targets, stage, owner and dated action. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q10** | `D2` | `D2-C4` | Do you have a roadmap for turning priority industry targets into actual relationships? | **Yes** | `EP02` | Roadmap with target, desired relationship, owner, stage, next action and review. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q11** | `D2` | `D2-C5` | Who owns the future-industry and priority-partner pipeline, and how often is it reviewed? | **Yes** | `EP02` | Named owner/team and dated review mechanism; verify against pipeline/review record. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q12** | `D3` | `D3-C1` | Which organisation types are represented in your active network? | **No** | `EP03` | Partner-type distribution must be derived from or reconcile to partner register. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q13** | `D3` | `D3-C1` | Approximately how many organisations currently have a genuinely active relationship with the institution? | **No** | `EP03` | Claimed active count compared with deduplicated, dated, substantive active records. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q14** | `D3` | `D3-C2` | For your major partners, which activities are actually active—not just covered by an MoU? | **No** | `EP03` | Major partner activity must have date, status, output/action; MoU alone insufficient. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q15** | `D3` | `D3-C3` | Can you identify a small number of strategic partners with relationships that extend across more than one activity? | **Yes** | `EP03, EP04` | Strategic partner example requires multiple substantive activities; link committee input where relevant. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q16** | `D3` | `D3-C4` | Do your relationships include an appropriate mix of corporations, SMEs, startups, public bodies, professional organisations, health/social organisations and other relevant players? | **No** | `EP03` | Diversity claim reconciles with partner-type classifications. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q17** | `D3` | `D3-C5` | Where relevant to your mission, does the institution maintain meaningful international or cross-border industry relationships? | **Yes** | `EP15, EP03` | International partners need substantive dated activity, not only MoUs. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q18** | `D4` | `D4-C1` | Do industry representatives provide input when relevant programmes or curricula are reviewed? | **Yes** | `EP05, EP04` | External input must link to curriculum review and resulting change/decision. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q19** | `D4` | `D4-C2` | How do industry professionals currently contribute to teaching, mentoring or academic activities? | **No** | `EP05` | Industry teaching/mentoring activity needs identifiable partner/person, date and activity record. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q20** | `D4` | `D4-C3` | Do students work on real problems or cases provided by industry or external organisations? | **Yes** | `EP05` | Real problem/project needs external source, programme/course and activity record. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q21** | `D4` | `D4-C4` | Approximately what proportion of relevant programmes include a meaningful external/industry project or challenge? | **No** | `EP05` | Programme numerator and denominator must reconcile to dated programme list and implemented projects. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q22** | `D4` | `D4-C5` | When industry requirements change, how does the institution decide whether a programme or course should change? | **Yes** | `EP05, EP14` | Industry signal → decision/change → implementation; link feedback/action evidence. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q23** | `D5` | `D5-C1` | Approximately what proportion of eligible students can access relevant internships or work-based learning? | **No** | `EP06` | Student numerator/eligible denominator, cohort, period and participation record must reconcile. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q24** | `D5` | `D5-C2` | How does the institution check whether internships are relevant and useful for learning? | **Yes** | `EP06` | Quality criteria plus feedback/supervision/learning evidence; certificates alone insufficient. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q25** | `D5` | `D5-C3` | Which deeper work-based learning models are available beyond short internships? | **No** | `EP06` | Work-based learning models must be evidenced as implemented activities, not policy only. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q26** | `D5` | `D5-C4` | Do students regularly work on real external projects, challenges or client problems? | **Yes** | `EP06` | Project participant count, partner, date, problem and output must be traceable. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q27** | `D5` | `D5-C5` | How are student and partner feedback from work-based learning used to improve the experience? | **Yes** | `EP06, EP14` | Feedback source, date, action and evidence of improvement. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q28** | `D6` | `D6-C1` | How do faculty members gain current exposure to industry practice and technology? | **No** | `EP07` | Faculty exposure activity must be substantive and dated; one-off attendance not equivalent. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q29** | `D6` | `D6-C2` | Approximately how many faculty members had meaningful industry/professional engagement in the last 12 months? | **No** | `EP07` | Deduplicate faculty and reconcile to roster and meaningful dated engagements in last 12 months. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q30** | `D6` | `D6-C3` | Do industry professionals contribute to faculty development, and do faculty share expertise back with industry? | **Yes** | `EP07, EP14` | External contribution and reciprocal knowledge sharing; evidence of actual activities. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q31** | `D6` | `D6-C4` | How much active consultancy, applied research or industry project work is currently undertaken by faculty/institution? | **Yes** | `EP07, EP08, EP09` | Consultancy/project count and value reconcile to contracts, work orders or project register. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q32** | `D6` | `D6-C5` | Does faculty development change when industry technologies, methods or skill requirements change? | **Yes** | `EP07, EP14` | Industry change signal linked to faculty-development decision and implementation. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q33** | `D7` | `D7-C1` | How much active research funding or direct research support currently comes from industry or external organisations? | **Yes** | `EP08` | Funding/support amount, currency, period and project status reconcile to contracts/awards/official records. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q34** | `D7` | `D7-C2` | How often does industry bring real problems that become university research or R&D projects? | **Yes** | `EP08` | Industry problem linked to research/R&D project, partner, dates and output/status. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q35** | `D7` | `D7-C3` | How much active consultancy or expert-service work is undertaken for external organisations? | **Yes** | `EP09` | Client, scope, period, deliverable and value reconcile to consultancy records. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q36** | `D7` | `D7-C4` | Has the institution transferred knowledge, IP, technology or solutions into external use? | **Yes** | `EP10, EP12` | Transfer mechanism and actual external use/adoption; patent alone does not prove transfer. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q37** | `D7` | `D7-C5` | Does the institution co-develop R&D, laboratories, facilities or research infrastructure with external partners? | **Yes** | `EP08` | Joint R&D/lab claim needs partner, role, period, support/contribution and current status. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q38** | `D8` | `D8-C1` | Does industry fund the development of technologies, products or services within or with the institution? | **Yes** | `EP08, EP11` | Industry funding/support for technology/product needs identifiable partner, project, value/support and status. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q39** | `D8` | `D8-C2` | Does industry fund, mentor, sponsor, provide customers for, or otherwise support university/student startups? | **Yes** | `EP11` | Venture, partner, support type, stage and date; sponsorship/mentoring distinct from investment. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q40** | `D8` | `D8-C3` | Are university-developed technologies, products or services tested or piloted by external organisations? | **Yes** | `EP12` | Pilot partner, problem, solution, period, test/result and next step. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q41** | `D8` | `D8-C4` | Have externally developed solutions from the institution or its ventures been adopted or deployed in real operations? | **Yes** | `EP12` | Actual deployment/use/acceptance required; pilot or prototype alone is insufficient. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q42** | `D8` | `D8-C5` | Have any collaborations progressed to licensing, investment, commercialisation, acquisition, subsidiary creation or strategic integration? | **Yes** | `EP10, EP11, EP12` | Separate licensing, investment, commercialisation, acquisition and strategic integration states; require relevant agreement/operational evidence. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q43** | `D9` | `D9-C1` | What student outcomes from industry engagement does the institution actually measure? | **No** | `EP06, EP13` | Student outcome metric, period, denominator/source; distinguish exposure activity from outcome. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q44** | `D9` | `D9-C2` | What research or knowledge outcomes from industry collaboration does the institution actually measure? | **No** | `EP08, EP10, EP13` | Research/knowledge outcome linked to project, period, output and traceable source. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q45** | `D9` | `D9-C3` | What innovation, startup, pilot or technology outcomes does the institution actually measure? | **No** | `EP11, EP12, EP13` | Innovation outcome stage and evidence; distinguish prototype, pilot, startup, deployment and commercialisation. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q46** | `D9` | `D9-C4` | What value does the institution receive from its most important industry relationships? | **Yes** | `EP13` | Institutional value needs metric/beneficiary/period/source; link to originating relationship/project. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q47** | `D9` | `D9-C5` | How does the institution know that its major external partners are receiving value from the relationship? | **Yes** | `EP13, EP14` | Partner value requires partner feedback or operational corroboration and identifiable period/source. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q48** | `D10` | `D10-C1` | How regularly does the institution collect structured feedback from industry and other external partners? | **Yes** | `EP14` | Feedback source, date, scope, response and follow-up; collection alone does not prove adaptation. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q49** | `D10` | `D10-C2` | How does the institution identify important changes in industry, technology, business models or skills? | **Yes** | `EP01, EP14` | Change signal/source and the institutional response it triggered. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q50** | `D10` | `D10-C3` | Give one recent example where external/industry information led to an institutional decision or change. | **Yes** | `EP14, EP05, EP08` | End-to-end trace: external information → decision → implementation → review. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q51** | `D10` | `D10-C4` | When a major industry requirement changes, how quickly can the institution normally respond? | **No** | `EP14` | Response-time claim needs dated signal and dated decision/implementation events. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q52** | `D10` | `D10-C5` | How often are industry priorities, target organisations and engagement plans formally refreshed? | **Yes** | `EP02, EP14` | Dated review/version history and evidence that priorities were refreshed. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q53** | `CROSS` | `CROSS` | Which relationships currently provide the greatest strategic value: talent, curriculum, research, innovation, funding, technology, market access or other? | **Yes** | `EP03, EP13` | Strategic value claims link to identifiable relationship and outcome evidence. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q54** | `CROSS` | `CROSS` | Where is the institution most dependent on a small number of industry partners or individual relationships? | **No** | `EP03` | Concentration/dependence analysis based on deduplicated partner portfolio and defined period. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q55** | `CROSS` | `CROSS` | For your top future-industry targets, what kind of relationship do you want to build first? | **No** | `EP02` | Future target, desired relationship, rationale, owner, next action and milestone. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q56** | `CROSS` | `CROSS` | What is the biggest barrier preventing the institution from connecting with priority future industries or startups? | **No** | `EP02` | Barrier should be linked to pipeline/status or review evidence where claimed as a systemic issue. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q57** | `CROSS` | `CROSS` | Can one representative example demonstrate how an industry relationship moved from contact to active collaboration to measurable value? | **Yes** | `EP03, EP08, EP12, EP13` | One end-to-end case should trace contact → activity → output/outcome; linked evidence IDs and dates. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q58** | `CROSS` | `CROSS` | Does the institution review inactive or low-value industry relationships and decide whether to renew, redesign or close them? | **Yes** | `EP03, EP14` | Inactive/low-value review requires status, decision and renewal/redesign/closure action. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q59** | `CROSS` | `CROSS` | Which international industry or ecosystem connections would be strategically useful but are currently missing? | **No** | `EP15, EP02` | Missing international connections are future targets, not current partnerships; owner/action required for scored maturity. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q60** | `CROSS` | `CROSS` | What is one major change in industry that your institution believes should influence its priorities over the next 2–3 years? | **Yes** | `EP01, EP02` | Major industry change needs source/date and link to next 2–3 year priority/action. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q61** | `D11` | `D11-C1` | Which international industry organisations currently have substantive, dated activity with your institution? | **Yes** | `EP15` | Named international organisation, country, substantive activity, dates and outcome/status. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q62** | `D11` | `D11-C2` | Which future industries or business models should become priorities for your institution over the next 3–5 years, and why? | **Yes** | `EP01, EP02` | Future industry rationale supported by intelligence and translated into priority/action. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q63** | `D11` | `D11-C3` | How does the institution identify and pursue relevant startups, scale-ups and emerging companies in priority sectors? | **Yes** | `EP02` | Named emerging-company targets, stage, owner, action and dated pipeline updates. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q64** | `D11` | `D11-C4` | What international joint research, pilot, technology exchange or industry problem-solving activity has taken place in the last 3 years? | **Yes** | `EP15, EP08, EP12` | Cross-border activity linked to project/partner, dates, role, output/status. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |
| **Q65** | `D11` | `D11-C5` | Which future or international industry targets have progressed to an active relationship, pilot, adoption, investment or other measurable outcome? | **Yes** | `EP02, EP12, EP13, EP15` | Trace target through stages; only achieved relationship/pilot/adoption/outcome counts at its actual evidenced stage. | Context-only answers do not trigger uploads; scored claims require their mapped proof points. |

---

## 7. Institutional Context Overlays & Required Maturity Framework (8 Contexts)

Institutions vary in mission, scale, and strategic focus. Rather than applying a naive one-size-fits-all target, IIRA uses **8 Context Overlays** to establish the `Required Maturity` for each metric and calibrate expectations.

| Context Code | Institutional Context | Definition | Required Maturity Target Rule | Denominator & Adjustment Rule | Governance & Approval Control |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `CTX-TEACH` | **Teaching-led institution** | Primary institutional mission is teaching/learner capability; no material research-commercialisation mandate. | M3: curriculum integration, work-based learning, employer feedback, student outcomes; M2 for international and IP transfer unless strategic mandate exists. | Use programme/student denominators; do not penalise non-mission research/IP volumes. | Institution head + quality lead approve once per assessment cycle. |
| `CTX-RESEARCH` | **Research-intensive institution** | Applied research, doctoral research, sponsored research and translation are explicit mission priorities. | M3 minimum for industry-funded research and partner value; M3–M4 for transfer/deployment where strategic; M2 for low-priority work-based mobility if justified. | Require separation of proposed/awarded/contracted/received funding and stage-gated IP/deployment evidence. | Research lead + industry engagement lead approve. |
| `CTX-INNOVATION` | **Technology transfer / innovation-led institution** | Startup, IP, applied innovation, licensing or commercialisation is an explicit strategic mandate. | M3 minimum for innovation pipeline, IP status integrity, pilot/deployment and partner value; M4 where targets and repeatable commercial outcomes are mandated. | Use stage-specific cohorts; require acceptance/transaction evidence for deployment/commercialisation claims. | Innovation/IP lead + leadership approve. |
| `CTX-REGIONAL` | **Regional and SME ecosystem institution** | Regional employers, SMEs and local economic development are central to institutional mission. | M3 for regional partner relationships, curriculum relevance, work-based learning and feedback; M2 for global engagement absent explicit strategy. | Prioritise verified regional employer participation and value; do not benchmark raw volumes against large institutions. | Leadership + regional industry lead approve. |
| `CTX-GLOBAL` | **Global positioning institution** | Approved global industry engagement or internationalisation strategy with resources and targets. | M3 for active international engagement and global pipeline conversion; M2–M3 for cross-border mobility according to mission and cohort. | MoUs, logos and visits are not active outcome; require substantive activity/output and next milestone. | International office + leadership approve. |
| `CTX-SMALL` | **Small/new or resource-constrained institution** | Small scale, young ecosystem or limited institutional resources materially affect feasible volumes. | M2 minimum for emerging capabilities; M3 for safety, legal, data and mission-critical capabilities; targets expressed as quality/coverage rather than raw volume. | No raw-count penalty without denominators/context; set staged targets and review annually. | Leadership + quality lead approve. |
| `CTX-MULTI` | **Multi-disciplinary / multi-campus institution** | Institution has materially different programmes, campuses or sector ecosystems. | M3 for core capabilities across priority campuses/programmes; report distribution and variance, not only institution-wide average. | Stratify coverage by campus/discipline/partner sector; avoid aggregate scores masking weak units. | Institution quality lead + campus owners approve. |
| `CTX-RISK` | **High-risk operational overlay** | Student safety, regulated data, IP, research integrity, confidentiality or contract risk is material. | M3 operational controls minimum for applicable risk areas; higher where law, contract or sector standard requires. | Critical unresolved risk overrides composite score and triggers containment/hold independent of average maturity. | Risk/legal owner + authorised leadership approve. |

---

## 8. Scoring Protocol, Component Rubrics & Evidence Gating

### Maturity Levels (M0 to M4)
Scores map to 5 discrete maturity levels, subject to mandatory evidence gating:

| Maturity Level | Level Name | Score Range | Operational Meaning | Evidence Gating Requirement |
| :---: | :--- | :---: | :--- | :--- |
| **M0** | Absent | 0.00 – 12.49 | No systematic capability or process exists. | Absence verified or claim completely unsupported. |
| **M1** | Initial / Ad-Hoc | 12.50 – 37.49 | Informal, sporadic, isolated, or reactive activities. | Basic proof of informal activity exists. |
| **M2** | Developing | 37.50 – 62.49 | Emerging processes, partial institutional coverage, initial structures. | Structured mechanism and pilot implementation records verified. |
| **M3** | Established | 62.50 – 87.49 | Systematic institutional process, repeatable operations, documented outcomes across cohorts. | Verified policy, dedicated roles, wide implementation coverage, and baseline outcome metrics. |
| **M4** | Optimised | 87.50 – 100.00 | Sector-leading, benchmarked, continuous renewal, closed-loop feedback, validated ecosystem value. | Closed-loop feedback, multi-year trend validation, external partner corroborated value. |

### Evidence Confidence Score
Every score-bearing evaluation computes an **Evidence Confidence Score (0.0 to 1.0)** independently from the performance score. Confidence is evaluated across 6 dimensions:
1. **Traceability (0.20)**: Clear reference to document ID, page, row, or section.
2. **Source Quality (0.20)**: Official institutional registry, signed contract, third-party audit vs informal email/presentation.
3. **Recency (0.15)**: Aligned with declared reporting period (rolling 12 months or recent academic year).
4. **Corroboration (0.15)**: Multi-source validation (e.g. employer feedback corroborated by internship log).
5. **Consistency (0.15)**: Cross-evidence alignment without entity resolution or count discrepancies.
6. **Completeness (0.15)**: Mandatory proof points present (e.g. date, owner, numerator, denominator).

---

## 9. Diagnostic Engine & Rule Library (DR01 – DR10)

The IIRA Diagnostic Engine inspects scores, claims, and evidence to identify root causes and assign targeted interventions.

| Rule ID | Diagnostic Pattern | Trigger Condition | Investigation Protocol | Intervention Selection | Completion Evidence Requirement | Guardrail |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DR01** | **Mechanism deficit** | `Mechanism <50 or maturity M0–M1 with verified absence of standard/owner` | Check policy/standard, decision rights, owner, resources, cadence, escalation and approval. | Owner/standard/resource design only if absent; do not prescribe training if governance is missing. | Evidence of approved process, owner assignment, resources, calendar and first review. | If data missing, ask for proof; do not infer absence. |
| **DR02** | **Implementation deficit** | `Mechanism >=50 and implementation <50, or declared scope coverage < target` | Stratify coverage by programme/campus/sector; sample activity; inspect adoption, capacity, handoffs and exceptions. | Bounded pilot, workflow redesign, training, capacity allocation or partner coordination based on verified bottleneck. | Before/after coverage, exception log, user/partner feedback, implementation sample. | If mechanism is not defined, diagnose DR01 first. |
| **DR03** | **Outcome deficit** | `Mechanism and implementation >=50 but outcome <50 or no valid outcome baseline where outcome applies` | Check outcome definition, denominator, period, baseline, attribution, partner validation and lag time. | Define outcome KPI/baseline, establish data capture, or redesign intervention if valid outcome is poor. | KPI definition, baseline, time-series result, partner/user validation and limitations. | Do not label lack of measurement as poor outcome; distinguish outcome unknown from outcome low. |
| **DR04** | **Evidence insufficiency** | `Required proof point absent, source not traceable, stale or contradictory` | Trace claim to document/page/row, identity, period, owner/status, denominator and corroboration; sample source records. | Request exact missing proof; quarantine unsupported claim; keep score unscorable if required proof absent. | Evidence index and reviewer disposition. | Missing evidence does not prove non-performance. |
| **DR05** | **Claim-evidence discrepancy** | `Claim differs from canonical distinct record or source values beyond approved tolerance` | Reconcile aliases, parent/subsidiary rules, duplicate rows, dates, currency, status, cancellations and scope. | Clarification workflow; preserve original claim; adjudicate; revise only with logged approval. | Claim/extracted/canonical values, variance, clarification, reviewer decision and timestamp. | Affected metric HOLD; if discrepancy can change overall conclusion, report HOLD. |
| **DR06** | **Relationship-quality deficit** | `High nominal partner/MoU count but low active relationship coverage, depth or output` | Classify active/dormant; require dated substantive activity and output; inspect portfolio concentration and reciprocity. | Canonicalise partner register; segment strategic/active/dormant; create account plans for priority partners. | Canonical IDs, dated activity, output, next action and partner validation. | MoU alone does not count as active relationship. |
| **DR07** | **Stage inflation** | `Claimed stage exceeds evidence: pilot presented as deployment or deployment as commercialisation` | Check test protocol/results, acceptance, actual usage, scope, transaction/licence/revenue and repeat use. | Reclassify stage; establish stage-gate proof and only progress when criteria pass. | Stage-specific test/acceptance/use/transaction evidence. | Do not score later stage based on earlier-stage evidence. |
| **DR08** | **Outcome overclaim** | `Impact claim lacks baseline, denominator, period, source or attribution limits` | Validate data provenance, denominator, cohort, period, counterfactual/attribution and independent partner input. | Re-report as output/early signal or build outcome measurement; correct causal wording. | Reproducible metric, source, partner validation and limitations. | No unsupported causal attribution. |
| **DR09** | **Feedback loop failure** | `Feedback collected but no traceable decision/action/closure` | Trace source→issue→owner→decision→action→closure/retest; inspect response time and recurrence. | Implement closed-loop issue register and leadership review; prioritise recurring/high-severity issues. | Feedback item, action owner, due date, closure proof, retest. | Survey count alone is not responsiveness. |
| **DR10** | **Critical control/risk deficit** | `Safety, legal, IP, confidentiality, student protection or data control failed or unverified in high-risk activity` | Assess risk severity/exposure, applicable obligations, executed clauses, controls in operation, incidents and residual risk. | Contain exposure/escalate immediately; implement controls; do not wait for roadmap cycle. | Risk assessment, operational control sample, incident/exception log and closure validation. | Critical risk overrides aggregate score and can force HOLD. |

### The 5-Axis Diagnostic Framework
For every evaluated metric, the system conducts a 5-axis root cause investigation:
1. **Scope Check**: Is the capability boundary clearly demarcated, or are activities conflated?
2. **Mechanism Check**: Does a formal, resourced governance structure or process exist?
3. **Implementation Check**: Is the capability deployed across all eligible cohorts/programmes, or confined to isolated pockets?
4. **Outcome Check**: Are results tracked against baselines, and has value been corroborated by external partners?
5. **Evidence Check**: Are all mandatory proof points verified, or are claims vulnerable to audit challenge?

---

## 10. Multi-Factor Priority Model & Mathematical Formulation

To convert diagnostic findings into an actionable transformation plan, IIRA uses a calibrated **5-Factor Priority Algorithm**:

```
Priority Score (0–100) = (0.30 × Maturity_Gap) + (0.25 × Strategic_Impact) + (0.20 × Urgency) + (0.15 × Risk_Severity) + (0.10 × Feasibility)
```

### Parameter Definitions & Normalization:
- **Maturity Gap (0–100)**: `25 × max(0, Required_Maturity - Current_Maturity)`  
  - Gap of 0 levels = 0.0  
  - Gap of 1 level  = 25.0  
  - Gap of 2 levels = 50.0  
  - Gap of 3 levels = 75.0  
  - Gap of 4 levels = 100.0  
- **Strategic Impact (0–100)**: Normalized from 1–5 scale (`(Impact - 1) × 25`). Assesses alignment with institutional mission and revenue/reputation.
- **Urgency (0–100)**: Normalized from 1–5 scale (`(Urgency - 1) × 25`). Assesses stakeholder pressure, regulatory deadlines, or ecosystem shifts.
- **Risk Severity (0–100)**: Normalized from 1–5 scale (`(Risk - 1) × 25`). Assesses student safety, legal liability, data governance, and contract risk.
- **Feasibility (0–100)**: Assessed via 5-point discrete rubric:  
  - `0`: Blocked by external/systemic factors.  
  - `25`: Major unresourced dependencies exist.  
  - `50`: Feasible with substantial reallocations.  
  - `75`: Feasible with identified owner and standard resources.  
  - `100`: Fully resourced, ready to execute immediately.  

### Priority Bands & Execution Dispositions:
| Band | Priority Score Range | Action Horizon | Operational Mandate |
| :--- | :---: | :--- | :--- |
| **P1 Critical** | 80.00 – 100.00 | Immediate / First Wave | Immediate risk containment, executive sponsorship, mandatory first 90 days. |
| **P2 High** | 65.00 – 79.99 | First 90-Day Portfolio | Core transformation focus, large gap + high impact, resourced workstream. |
| **P3 Medium** | 40.00 – 64.99 | Next Wave (Months 4–12) | Secondary priority, sequence after foundational mechanisms are built. |
| **P4 Maintain / Monitor** | 0.00 – 39.99 | Continuous Monitoring | Maturity meets or exceeds required target; sustain evidence and monitor. |

### Critical Overrides:
1. **Critical Risk Override**: If Risk Severity = 5 (Safety, Legal, Data, Ethics), the action is automatically escalated to **P1 Critical**, bypassing composite score weighting.
2. **Evidence Remediation Override**: If Evidence Confidence is low (<0.60) or material discrepancies exist, the item is routed to an **Evidence Remediation Queue** rather than falsely assuming low institutional performance.

---

## 11. Intervention Framework & Transformation Roadmaps (90-Day & 12-Month)

IIRA maps diagnostic root causes to structured transformation interventions structured across 5 time horizons:
- **Days 0–30**: Immediate containment, data deduplication, register creation, and audit.
- **Days 31–60**: Formal governance mechanisms, approval of standard operating procedures, and owner assignment.
- **Days 61–90**: Pilot implementation in 2–3 priority programmes or units; establishing baseline metrics.
- **Months 4–6**: Institutional scaling, multi-department deployment, and integration into academic/operational calendars.
- **Months 7–12**: Outcome evaluation, partner-corroborated value reviews, and closed-loop continuous renewal.

### 90-Day Execution Logic (Phases 1–3)
| Phase | Timeframe | Focus & Execution Rules | Exit Gate |
| :---: | :---: | :--- | :--- |
| **Phase** | Rule_ID | Selection_and_Execution_Rule | **Gate** |
| **Precondition** | RL01 | Only scoreable metrics enter performance-gap ranking; unscorable metrics enter evidence/diagnostic queue. | **Hard gate** |
| **Critical risk** | RL02 | Any critical safety/legal/IP/data/student-protection risk triggers immediate containment/escalation independent of score. | **Override** |
| **Action selection** | RL03 | Select P1 first, then P2; limit concurrent actions to institution-approved capacity; bundle shared root causes when evidence supports it. | **Portfolio selection** |
| **90-day phase 1** | RL04 | Days 0–30: baseline, metric investigation, root-cause status, owner, target, pilot charter, dependencies and risk controls. | **Must produce accepted baseline** |
| **90-day phase 2** | RL05 | Days 31–60: bounded pilot for selected intervention; record coverage, exceptions, cost/resource, partner/user feedback and early outcome signals. | **Pilot acceptance criteria set before start** |
| **90-day phase 3** | RL06 | Days 61–90: independent evidence sample; compare with baseline/target; decide scale/redesign/stop/defer; update score only on new verified evidence. | **Decision gate** |

### 12-Month Transformation Roadmap Logic (Phases 1–4)
| Phase | Timeframe | Focus & Execution Rules | Exit Gate |
| :---: | :--- | :--- | :--- |
| **Phase** | Rule_ID | Selection_and_Execution_Rule | **Gate** |
| **12-month months 1–3** | RL07 | Stabilise approved process and complete pilot; resolve evidence and governance prerequisites. | **No expansion before gate** |
| **12-month months 4–6** | RL08 | Expand only successful pilots; stage scope by capacity and partner readiness; review coverage and quality. | **Expansion gate** |
| **12-month months 7–9** | RL09 | Measure outcome trend against baseline and target; collect partner validation; document attribution limits. | **Outcome gate** |
| **12-month months 10–12** | RL10 | Institutionalise effective practice in annual plan/budget/governance or retire/redesign ineffective action; reset targets. | **Annual review** |
| **Quarterly reprioritisation** | RL11 | Recalculate gaps, risks, urgency, feasibility and dependencies quarterly; completed actions do not automatically improve scores. | **Reprioritise** |
| **Report rendering** | RL12 | Show only selected actions; show excluded high-priority actions with reason (dependency/capacity) and unscorable metrics separately. | **Transparency** |

---

## 12. Report Output Schema & Contract (18 Sections)

Any client-facing, downloadable, or dashboard report generated by the IIRA platform **MUST** comply with the 18-section schema contract:

| Section ID | Section Title | Requiredness | Report Placement | Validation Rule & Constraints |
| :---: | :--- | :---: | :--- | :--- |
| **R01** | **Assessment and context** | `Mandatory` | Metadata | Required fields validated; missing context flagged. |
| **R02** | **Release decision** | `Mandatory` | Before scores | HOLD on material unresolved discrepancy affecting interpretation; critical risk separately flagged. |
| **R03** | **Executive summary** | `Mandatory` | Executive summary | Never merge confidence and performance; explain score exclusions. |
| **R04** | **Dimension scorecard** | `Mandatory` | Overview | Aggregate only scoreable metrics; disclose weighting and coverage. |
| **R05** | **Metric scorecard** | `Mandatory` | Detailed findings | Reproducible calculations; blank/NA/unscorable distinct. |
| **R06** | **Evidence confidence** | `Mandatory` | Evidence | Confidence separate from performance. |
| **R07** | **Claim reconciliation** | `Conditional` | Evidence audit | Preserve audit trail; no silent overwrite. |
| **R08** | **Root-cause findings** | `Conditional` | Diagnostics | No confirmed cause without direct evidence and corroboration. |
| **R09** | **Risk and dependencies** | `Mandatory` | Risk section | Critical risk not averaged away. |
| **R10** | **Priority portfolio** | `Mandatory` | Transformation plan | Only select justified actions; evidence actions separate. |
| **R11** | **90-day plan** | `Mandatory` | Transformation plan | No all-metric checklist; include stop/redesign/scale gates. |
| **R12** | **12-month roadmap** | `Mandatory` | Transformation roadmap | Scale only after pilot evidence; re-prioritise quarterly. |
| **R13** | **Required maturity and target** | `Mandatory` | Target setting | No unapproved maturity override. |
| **R14** | **Outcome and value** | `Where applicable` | Outcome section | Distinguish output, outcome and impact. |
| **R15** | **Methodology and limitations** | `Mandatory` | Appendix | Explicitly list unscorable metrics. |
| **R16** | **Evidence index** | `Mandatory` | Appendix | Access-control sensitive evidence. |
| **R17** | **Adjudication and changes** | `Conditional` | Appendix | No silent overrides. |
| **R18** | **Reassessment and learning** | `Mandatory` | Closing | Task completion alone does not raise score. |

---

## 13. Formal Release Gates (G01 – G09) & Change Governance

The platform must enforce **9 hard system gates** before assessment results, diagnostic findings, or institutional reports can be finalized or published:

| Gate ID | Gate Name | Pass Condition (System Assertion) | Failure Disposition (Hold / Block) |
| :---: | :--- | :--- | :--- |
| **G01** | **Metric definition** | Unit, numerator, denominator, period, inclusion/exclusion and outcome eligibility approved | **Do not freeze affected metric** |
| **G02** | **Scoring configuration** | Component anchors and metric scoring rules approved | **Do not calculate final score** |
| **G03** | **Evidence coverage** | Mandatory proof points and traceability defined for every score-bearing metric | **Mark unscorable or hold** |
| **G04** | **Maturity** | Current anchors and required maturity context applied | **No final maturity result** |
| **G05** | **Discrepancy** | No unresolved material discrepancy affecting interpretation | **Hold affected metric/report** |
| **G06** | **Diagnostic** | Root cause has evidence references and classification | **Report hypothesis/unresolved if not confirmed** |
| **G07** | **Roadmap** | Action selected by priority, root cause, capacity and dependency | **Do not add generic action** |
| **G08** | **Report** | Coverage, exclusions, confidence, risks and methodology disclosed | **Do not release final report** |
| **G09** | **Change control** | Every override has rationale, approver, date and before/after values | **Reject silent override** |

---

## 14. Verification Test Harness & Deterministic Scenarios

To guarantee algorithmic correctness, the following test fixtures and deterministic assertions must be coded into unit and acceptance tests:

### A. Deterministic Scoring Test Cases
| Case | Mechanism (45%) | Implementation (30%) | Outcome (25%) | Outcome NA Approved? | Expected Score | Expected Disposition |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Standard** | 80 | 70 | 60 | No | **72** | `72.0` |
| **Approved outcome NA** | 80 | 70 |  | Yes | **76** | `76.0` |
| **Missing implementation** | 80 |  | 60 | No | **** | `NOT SCOREABLE` |
| **Outcome missing but applicable** | 80 | 70 |  | No | **** | `NOT SCOREABLE; not NA` |
| **Material discrepancy** | 80 | 70 | 60 | No | **** | `HOLD` |
| **Evidence-backed absence** | 0 | 0 | 0 | No | **0** | `0.0 if absence verified` |
| **Blank response** |  |  |  | No | **** | `MISSING, not zero` |

### B. Diagnostic & Investigation Test Cases
| Test ID | Scenario Description | Expected Diagnostic Rule | Investigation Focus | Expected System Action | Validation Status |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **T01** | 85 claimed active partners, 27 canonical active after dedup | `DR05 + DR06` | Check alias, parent/subsidiary, period, activity and source; ask clarification | **HOLD affected metric; reconcile before score release** | Deterministic expected behavior specified; live extraction not tested |
| **T02** | MoU exists but no substantive activity | `DR06` | Check dated activity/output/status | **Do not count as active relationship** | Specified |
| **T03** | Pilot reported as deployment without acceptance or actual use | `DR07` | Check acceptance, use log, scope and contract if commercialisation claimed | **Reclassify to pilot; no deployment score** | Specified |
| **T04** | High implementation but outcome is unknown because no baseline | `DR03` | Distinguish unknown outcome from low outcome; establish baseline | **Outcome measurement action; metric unscorable if outcome required** | Specified |
| **T05** | Policy exists but student safety control is not operational | `DR10` | Inspect operational control and exposure | **Immediate containment/escalation; critical override** | Specified |
| **T06** | Evidence file uploaded but source period and denominator absent | `DR04` | Request exact missing proof points | **Evidence remediation; not scoreable if mandatory proof absent** | Specified |
| **T07** | Survey responses collected, actions not closed | `DR09` | Trace feedback→decision→owner→action→closure | **Closed-loop issue register** | Specified |

### C. Priority Model Test Cases
| Scenario | Normalised Inputs | Calculation | Expected Band or Disposition | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **Gap 3 levels; impact 5; urgency 5; risk 2; feasibility 4** | `Gap=75; impact=100; urgency=100; risk=50; feasibility=100` | 30%×75+25%×100+20%×100+15%×50+10%×100 = 82.0 | **P1 Critical / first wave** | High gap and impact; validate capacity, assign accountable sponsor. |
| **Gap 1 level; impact 3; urgency 2; risk 1; feasibility 4** | `Gap=25; impact=60; urgency=40; risk=25; feasibility=100` | 7.5+15+8+3.75+10 = 44.25 | **P3 Medium** | Meaningful but not urgent; sequence after critical work. |
| **No performance gap; evidence confidence low** | `Performance gap=0; evidence action separately scored` | Do not calculate a misleading performance priority; create evidence-remediation task. | **Evidence workstream** | Missing evidence is not evidence of low performance. |
| **Any gap; critical student-safety/legal/data risk** | `Risk override` | Priority formula cannot downgrade critical risk. | **P1 Critical / immediate containment** | Risk overrides composite score. |

### D. Roadmap Selection Tests
| Scenario | Expected Behaviour | Status |
| :--- | :--- | :--- |
| **Critical risk despite high score** | Immediate risk action overrides score and normal prioritisation | `PASS — rule specified` |
| **Low confidence but no proven performance gap** | Evidence remediation queue; do not infer low performance | `PASS — rule specified` |
| **Below-target score, high impact and feasible intervention** | Select within first-wave capacity using priority bands | `PASS — rule specified` |
| **Below-target score but intervention depends on unresolved data** | Evidence/diagnostic prerequisite first | `PASS — rule specified` |
| **Pilot fails its acceptance criteria** | Redesign, stop or defer; no automatic scale | `PASS — rule specified` |
| **Metric meets target and no risk** | Maintain/monitor; no transformation project by default | `PASS — rule specified` |
| **Several P1/P2 actions exceed capacity** | Select highest risk/impact dependencies first; show deferred actions and rationale | `PASS — rule specified` |

### E. Synthetic Institutional Scenarios (Cross-Context Validation)
| Scenario ID | Institutional Profile | Target Metric | Current Maturity | Required Maturity | Component Scores (M / I / O) | Confidence | Priority Disposition | Selected Transformation Action |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **SYN-A** | Teaching-led regional university | `MET-D4-C1` (Curriculum integration) | M1 | M3 | 55 / 50 / 40 | 0.72 | **P2/P1 depending risk overlay** | Pilot in 2 priority programmes; establish baseline and employer validation. |
| **SYN-A** | Teaching-led regional university | `MET-D5-C1` (Work-based learning) | M2 | M3 | 70 / 65 / 60 | 0.86 | **P2 High** | Pilot quality-standard and cohort tracking; measure completion/evaluation. |
| **SYN-A** | Teaching-led regional university | `MET-D11-C1` (International engagement) | M2 | M2 | 55 / 45 / 30 | 0.45 | **Evidence remediation** | Request source/period/output; do not treat weak evidence as proven low performance. |
| **SYN-B** | Research-intensive university | `MET-D7-C1` (Industry-funded research) | M2 | M3 | 65 / 60 / 35 | 0.75 | **P1/P2** | Reconcile contracted vs received amounts; create sponsor outcome review. |
| **SYN-B** | Research-intensive university | `MET-D9-C1` (Industry outcomes/value) | M1 | M3 | 50 / 45 / 20 | 0.55 | **P1 High** | Baseline and denominator first; outcome measurement pilot; hold claims with discrepancy. |
| **SYN-C** | Innovation-focused institution | `MET-D8-C1` (Pilot/deployment/commercialisation) | M3 | M3 | 80 / 75 / 65 | 0.9 | **P1 Critical risk override** | Contain risk immediately; no average score can suppress control action. |

---

## 15. Next-Generation Engineering & Implementation Blueprint

This section details the concrete technical architecture to be implemented in `arui-backend` and frontend applications (`university-insights-main` / `arui-frontend`).

### 1. TypeScript Domain Models (`src/types/iira.ts`)

```typescript
export type MaturityLevel = 'M0' | 'M1' | 'M2' | 'M3' | 'M4';
export type PriorityBand = 'P1_CRITICAL' | 'P2_HIGH' | 'P3_MEDIUM' | 'P4_MAINTAIN';
export type ContextCode = 
  | 'CTX-TEACH'
  | 'CTX-RESEARCH'
  | 'CTX-INNOVATION'
  | 'CTX-REGIONAL'
  | 'CTX-GLOBAL'
  | 'CTX-SMALL'
  | 'CTX-MULTI'
  | 'CTX-RISK';

export interface IIRAMetricDefinition {
  metricId: string;              // e.g. 'MET-D1-C1'
  capabilityId: string;          // e.g. 'D1-C1'
  dimensionId: string;           // e.g. 'D1'
  dimensionName: string;
  metricName: string;
  measurementUnit: string;
  numeratorDefinition: string;
  denominatorDefinition: string;
  reportingPeriod: string;
  outcomeApplicable: boolean;
  mappedPacks: string[];         // e.g. ['EP01', 'EP03']
  rubric: {
    mechanismAnchors: Record<MaturityLevel, string>;
    implementationAnchors: Record<MaturityLevel, string>;
    outcomeAnchors: Record<MaturityLevel, string>;
  };
}

export interface IIRAClaimRecord {
  claimId: string;
  institutionId: string;
  metricId: string;
  declaredValue: number | string;
  declaredPeriod: string;
  evidenceFileIds: string[];
  status: 'PENDING' | 'RECONCILED' | 'DISCREPANCY_HOLD' | 'REJECTED';
  aiExtractedValue?: number | string;
  variance?: number;
  reconciledVerifiedValue?: number | string;
}

export interface IIRAEvaluationScore {
  metricId: string;
  mechanismScore: number;        // 0–100
  implementationScore: number;   // 0–100
  outcomeScore?: number;         // 0–100
  outcomeNAApproved: boolean;
  compositeScore: number;        // 0–100
  currentMaturity: MaturityLevel;
  requiredMaturity: MaturityLevel;
  maturityGap: number;           // 0, 1, 2, 3, 4
  evidenceConfidence: number;    // 0.0–1.0
  scoreableStatus: 'SCOREABLE' | 'HOLD_DISCREPANCY' | 'PROVISIONAL_EVIDENCE';
  activeDiagnosticRules: string[]; // e.g. ['DR02', 'DR06']
  priorityScore: number;         // 0–100
  priorityBand: PriorityBand;
}
```

### 2. Scoring Calculation Engine (`src/modules/iira/scoringEngine.ts`)

```typescript
export function calculateMetricScore(input: {
  mechanism: number | null;
  implementation: number | null;
  outcome: number | null;
  outcomeNAApproved: boolean;
  hasDiscrepancy: boolean;
}): { score: number | null; status: string } {
  if (input.hasDiscrepancy) {
    return { score: null, status: 'HOLD_DISCREPANCY' };
  }
  if (input.mechanism === null || input.implementation === null) {
    return { score: null, status: 'NOT_SCOREABLE_MISSING_COMPONENT' };
  }
  if (input.outcomeNAApproved) {
    const score = (0.60 * input.mechanism) + (0.40 * input.implementation);
    return { score: Math.round(score * 100) / 100, status: 'SCOREABLE' };
  }
  if (input.outcome === null) {
    return { score: null, status: 'NOT_SCOREABLE_MISSING_OUTCOME' };
  }
  const score = (0.45 * input.mechanism) + (0.30 * input.implementation) + (0.25 * input.outcome);
  return { score: Math.round(score * 100) / 100, status: 'SCOREABLE' };
}

export function scoreToMaturity(score: number): MaturityLevel {
  if (score < 12.5) return 'M0';
  if (score < 37.5) return 'M1';
  if (score < 62.5) return 'M2';
  if (score < 87.5) return 'M3';
  return 'M4';
}
```

### 3. Priority & Transformation Calculation (`src/modules/iira/priorityEngine.ts`)

```typescript
export function calculatePriorityScore(params: {
  currentMaturity: number;   // 0–4
  requiredMaturity: number;  // 0–4
  impact1to5: number;        // 1–5
  urgency1to5: number;       // 1–5
  risk1to5: number;          // 1–5
  feasibilityRubric: number; // 0, 25, 50, 75, 100
  confidence: number;        // 0.0–1.0
}): { priorityScore: number; band: PriorityBand; overrideApplied?: string } {
  // Critical Risk Override
  if (params.risk1to5 === 5) {
    return { priorityScore: 100, band: 'P1_CRITICAL', overrideApplied: 'CRITICAL_RISK_OVERRIDE' };
  }
  // Evidence Remediation Override
  if (params.confidence < 0.60) {
    return { priorityScore: 0, band: 'P4_MAINTAIN', overrideApplied: 'EVIDENCE_REMEDIATION_OVERRIDE' };
  }

  const gapScore = 25 * Math.max(0, params.requiredMaturity - params.currentMaturity);
  const impactNorm = (params.impact1to5 - 1) * 25;
  const urgencyNorm = (params.urgency1to5 - 1) * 25;
  const riskNorm = (params.risk1to5 - 1) * 25;
  const feasibilityNorm = params.feasibilityRubric;

  const score = (0.30 * gapScore) + (0.25 * impactNorm) + (0.20 * urgencyNorm) + (0.15 * riskNorm) + (0.10 * feasibilityNorm);
  const rounded = Math.round(score * 100) / 100;

  let band: PriorityBand = 'P4_MAINTAIN';
  if (rounded >= 80) band = 'P1_CRITICAL';
  else if (rounded >= 65) band = 'P2_HIGH';
  else if (rounded >= 40) band = 'P3_MEDIUM';

  return { priorityScore: rounded, band };
}
```

### 4. Required Backend API Endpoints (`/api/v1/iira/*`)

| HTTP Method | Endpoint Path | Description | Access Control |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/iira/framework/dimensions` | Retrieve 11 dimensions, capabilities, weights | Public / Authenticated |
| `GET` | `/api/v1/iira/framework/metrics` | Retrieve 55 canonical metrics with rubrics | Authenticated |
| `GET` | `/api/v1/iira/framework/evidence-packs` | Retrieve 25 Evidence Pack definitions | Authenticated |
| `GET` | `/api/v1/iira/framework/contexts` | Retrieve 8 Institutional Context definitions | Authenticated |
| `POST` | `/api/v1/iira/assessments` | Initialize assessment for an institution | Institution Admin |
| `POST` | `/api/v1/iira/assessments/:id/claims` | Submit responses / claims with evidence uploads | Respondent |
| `POST` | `/api/v1/iira/assessments/:id/reconcile` | Trigger AI extraction & reconciliation against packs | System / Reviewer |
| `GET` | `/api/v1/iira/assessments/:id/diagnostics` | Execute DR01–DR10 rules & 5-axis checks | Reviewer / Admin |
| `GET` | `/api/v1/iira/assessments/:id/priority-portfolio` | Compute 5-factor priority portfolio & bands | Reviewer / Admin |
| `GET` | `/api/v1/iira/assessments/:id/roadmaps` | Generate 90-day & 12-month transformation plans | Reviewer / Admin |
| `GET` | `/api/v1/iira/assessments/:id/report` | Render 18-section report following schema R01–R18 | Verified Release Gate |
| `POST` | `/api/v1/iira/assessments/:id/gates/verify` | Verify Release Gates G01–G09 before report release | Lead Auditor |

---

## Summary & Immediate Development Next Steps

1. **Data Seed Generation**: Ingest the 55 canonical metrics, 25 evidence packs, 10 diagnostic rules, and 8 context overlays into the database migrations (`arui-backend/prisma/` or TypeORM entities).
2. **Core Calculation Engine**: Implement `scoringEngine.ts`, `diagnosticEngine.ts`, and `priorityEngine.ts` matching the deterministic test cases in Section 14.
3. **Evidence Extraction Pipeline**: Wire the 25 Evidence Pack schemas into the OCR and entity-resolution workers, enforcing the `EVP-01` rule (Claims must not directly score without verified evidence).
4. **Gate Enforcers**: Implement middleware or domain services verifying Gates G01 to G09 prior to assessment finalization.

*End of Specification. All development must strictly adhere to this document.*