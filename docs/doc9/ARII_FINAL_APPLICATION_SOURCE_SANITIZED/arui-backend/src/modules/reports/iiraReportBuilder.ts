import PDFDocument from 'pdfkit';

// Clean IIRA Palette Constants matching institutional publication grade
export const IIRA_PALETTE = {
  NAVY_COVER: '#0c1e36',       // Deep navy-slate cover
  NAVY_HEADER: '#102844',      // Running header dark navy
  NAVY_TEXT: '#0f172a',        // Slate-900 heading text
  CHARCOAL: '#334155',         // Slate-700 body text
  MUTED: '#64748b',            // Slate-500 secondary text
  MUTED_LIGHT: '#94a3b8',      // Slate-400 light labels
  LIGHT_BG: '#f8fafc',         // Slate-50 card/box background
  BORDER: '#e2e8f0',           // Slate-200 border lines
  BORDER_DARK: '#cbd5e1',      // Slate-300 table grid lines
  TEAL: '#0d9488',             // Teal-600 accent
  TEAL_LIGHT: '#f0fdfa',       // Light teal tint
  TEAL_BORDER: '#99f6e4',      // Teal border
  AMBER: '#d97706',            // Amber/Gold
  AMBER_LIGHT: '#fef3c7',      // Light amber tint
  AMBER_BORDER: '#fde68a',     // Amber border
  INDIGO: '#3730a3',           // Indigo primary
  BLUE: '#1d4ed8',             // Blue accent
  BLUE_LIGHT: '#eff6ff',       // Light blue tint
  EMERALD: '#15803d',          // Green/Emerald
  EMERALD_LIGHT: '#f0fdf4',    // Light emerald tint
  ROSE: '#be123c',             // Red/Rose priority
  ROSE_LIGHT: '#fff1f2',       // Light rose tint
  WHITE: '#ffffff',
};

export interface IiraReportMeta {
  productCode: string;
  productName: string;
  productSubtitle: string;
  institutionName: string;
  institutionMeta: string;
  assessmentId: string;
  reportId: string;
  assessmentPeriod: string;
  methodologyVersion: string;
  scoreRun: string;
  assessmentStatus: string;
  generatedDate: string;
  audience: string;
  overallScore: number | null;
  overallLevel: string;
  coverageLabel: string;
  sampleBadgeLabel?: string;
  isPartial?: boolean;
}

export class IiraVectorReportBuilder {
  doc: PDFKit.PDFDocument;
  meta: IiraReportMeta;
  currentPageNum: number = 1;
  totalPages: number = 20;

  constructor(meta: IiraReportMeta, totalPages: number = 20) {
    this.meta = meta;
    this.totalPages = totalPages;
    this.doc = new PDFDocument({
      size: 'A4',
      margin: 0,
      autoFirstPage: false,
      bufferPages: true,
      info: {
        Title: `${meta.productName} — ${meta.institutionName}`,
        Author: 'IIRA Global Higher Education Advisory & Industry Integration Council',
        Subject: meta.productSubtitle,
      },
    });
  }

  // Draw Page Running Header & Footer
  drawHeaderFooter(pageNum: number) {
    const d = this.doc;
    const w = d.page.width;
    const h = d.page.height;

    if (pageNum === 1) {
      // Elegant white decorative borders on Cover Page
      d.roundedRect(16, 16, w - 32, h - 32, 5).lineWidth(1.2).stroke('#FFFFFF');
      d.roundedRect(20, 20, w - 40, h - 40, 3).lineWidth(0.6).stroke('#FFFFFF');
      return;
    }

    // Bold dark decorative page border on all interior pages
    d.roundedRect(16, 16, w - 32, h - 32, 4).lineWidth(1.2).stroke('#000000');

    // 1. Top Running Header Dark Navy Banner
    d.roundedRect(18, 18, w - 36, 22, 3).fill(IIRA_PALETTE.NAVY_HEADER);

    // Right Badges (rendered first with bounded positions)
    const badge2W = 125;
    const badge2X = w - 24 - badge2W;
    d.roundedRect(badge2X, 21.5, badge2W, 15, 2).fill(IIRA_PALETTE.AMBER);
    d.fillColor(IIRA_PALETTE.WHITE)
      .fontSize(5.0)
      .font('Helvetica-Bold')
      .text((this.meta.sampleBadgeLabel || 'SYNTHETIC SAMPLE').toUpperCase(), badge2X + 2, 26, { width: badge2W - 4, align: 'center', lineBreak: false });

    const badge1W = 160;
    const badge1X = badge2X - 6 - badge1W;
    d.roundedRect(badge1X, 21.5, badge1W, 15, 2).fill(IIRA_PALETTE.TEAL);
    d.fillColor(IIRA_PALETTE.WHITE)
      .fontSize(5.0)
      .font('Helvetica-Bold')
      .text(this.meta.coverageLabel.toUpperCase(), badge1X + 2, 26, { width: badge1W - 4, align: 'center', lineBreak: false });

    // Left Title - strictly bounded before badge1X so it never collides
    const maxTitleW = badge1X - 34;
    d.fillColor(IIRA_PALETTE.WHITE)
      .fontSize(6.5)
      .font('Helvetica-Bold')
      .text(
        `IIRA · ${this.meta.productSubtitle.toUpperCase()}`,
        26,
        25.5,
        { width: maxTitleW, lineBreak: false, ellipsis: true }
      );

    // 2. Bottom Running Footer
    const footerY = 806;
    d.rect(32, footerY - 6, w - 64, 0.5).fill(IIRA_PALETTE.BORDER);

    d.fillColor(IIRA_PALETTE.MUTED)
      .fontSize(6.5)
      .font('Helvetica')
      .text(
        `${this.meta.reportId} · ${this.meta.methodologyVersion} · Confidential — prepared for institutional leadership`,
        32,
        footerY,
        { lineBreak: false }
      );

    d.fillColor(IIRA_PALETTE.MUTED)
      .fontSize(6.5)
      .font('Helvetica-Bold')
      .text(`Page ${pageNum} of ${this.totalPages}`, w - 105, footerY, { width: 73, align: 'right' });
  }

  // Draw Premium Dark Navy Cover Page (Page 1)
  drawCoverPage(reportTitle?: string, reportSubtitle?: string) {
    this.doc.addPage();
    const d = this.doc;
    const w = d.page.width;
    const h = d.page.height;

    // Full Bleed Dark Navy Cover Background
    d.rect(0, 0, w, h).fill(IIRA_PALETTE.NAVY_COVER);

    // Top Dot Indicators & Coverage Line (11 dimensions)
    const dotY = 110;
    for (let i = 0; i < 11; i++) {
      d.circle(44 + i * 9, dotY, 2.5).fill(IIRA_PALETTE.TEAL);
    }

    d.fillColor(IIRA_PALETTE.MUTED_LIGHT)
      .fontSize(7.5)
      .font('Helvetica-Bold')
      .text(this.meta.coverageLabel.toUpperCase(), 160, dotY - 3);

    // Subtitle uppercase
    d.fillColor('#94a3b8')
      .fontSize(9)
      .font('Helvetica-Bold')
      .text('IIRA · INDUSTRY INTEGRATION READINESS ASSESSMENT', 40, 160);

    // Large Elegant Serif Title
    const titleText = reportTitle || 'Preliminary IIRA\nAssessment Report';
    d.fillColor(IIRA_PALETTE.WHITE)
      .fontSize(32)
      .font('Times-Bold')
      .text(titleText, 40, 185, { lineGap: 6 });

    // Italic Subtitle
    const subText = reportSubtitle || 'Institutional Industry Readiness & Translational Alignment Audit · Comprehensive position based on the 11-dimension framework';
    d.fillColor('#cbd5e1')
      .fontSize(11)
      .font('Times-Italic')
      .text(subText, 40, 275, { width: 515 });

    // PREPARED FOR Section
    d.fillColor('#94a3b8')
      .fontSize(7.5)
      .font('Helvetica-Bold')
      .text('PREPARED FOR', 40, 400);

    d.fillColor(IIRA_PALETTE.WHITE)
      .fontSize(24)
      .font('Times-Bold')
      .text(this.meta.institutionName, 40, 420);

    d.fillColor('#cbd5e1')
      .fontSize(9.5)
      .font('Helvetica')
      .text(this.meta.institutionMeta, 40, 455);

    // Badges
    const badgeY = 490;
    d.roundedRect(40, badgeY, 210, 24, 4).fill(IIRA_PALETTE.TEAL);
    d.fillColor(IIRA_PALETTE.WHITE)
      .fontSize(8)
      .font('Helvetica-Bold')
      .text(this.meta.coverageLabel.toUpperCase(), 40, badgeY + 7, { width: 210, align: 'center' });

    d.roundedRect(260, badgeY, 180, 24, 4).fill(IIRA_PALETTE.AMBER);
    d.fillColor(IIRA_PALETTE.WHITE)
      .fontSize(8)
      .font('Helvetica-Bold')
      .text((this.meta.sampleBadgeLabel || 'SYNTHETIC SAMPLE').toUpperCase(), 260, badgeY + 7, { width: 180, align: 'center' });

    // Bottom Metadata Grid in 2 rows of 4 columns
    const metaY = 700;
    d.rect(40, metaY - 15, w - 80, 0.5).fill('#334155');

    const colW = (w - 80) / 4;
    const row1 = [
      { label: 'ASSESSMENT ID', val: this.meta.assessmentId },
      { label: 'REPORT ID', val: this.meta.reportId },
      { label: 'ASSESSMENT PERIOD', val: this.meta.assessmentPeriod },
      { label: 'METHODOLOGY VERSION', val: this.meta.methodologyVersion },
    ];
    const row2 = [
      { label: 'SCORE RUN', val: this.meta.scoreRun },
      { label: 'ASSESSMENT STATUS', val: this.meta.assessmentStatus },
      { label: 'GENERATED', val: this.meta.generatedDate },
      { label: 'AUDIENCE', val: this.meta.audience },
    ];

    row1.forEach((item, i) => {
      d.fillColor('#94a3b8').fontSize(6.5).font('Helvetica-Bold').text(item.label, 40 + i * colW, metaY);
      d.fillColor(IIRA_PALETTE.WHITE).fontSize(7.5).font('Helvetica').text(item.val, 40 + i * colW, metaY + 11, { width: colW - 10 });
    });

    const metaY2 = metaY + 40;
    row2.forEach((item, i) => {
      d.fillColor('#94a3b8').fontSize(6.5).font('Helvetica-Bold').text(item.label, 40 + i * colW, metaY2);
      d.fillColor(IIRA_PALETTE.WHITE).fontSize(7.5).font('Helvetica').text(item.val, 40 + i * colW, metaY2 + 11, { width: colW - 10 });
    });

    // Confidentiality Notice at Bottom
    d.fillColor('#64748b')
      .fontSize(6.5)
      .font('Helvetica')
      .text(
        'Confidential — prepared for institutional leadership. Not a certification, ranking or public commercial marketing league table.\nDeterministic scoring based on verified evidence artifacts · Zero commercial sponsorship influence.',
        40,
        785,
        { width: 515, align: 'center' }
      );
  }

  // Draw Standard Section Tracker at Top of Page
  drawSectionTracker(sectionNum: string, sectionTitle: string, sectionSubtitle: string, startY: number = 46): number {
    const d = this.doc;
    d.fillColor(IIRA_PALETTE.TEAL)
      .fontSize(7)
      .font('Helvetica-Bold')
      .text(sectionNum.toUpperCase(), 40, startY);

    d.fillColor(IIRA_PALETTE.NAVY_TEXT)
      .fontSize(14)
      .font('Times-Bold')
      .text(sectionTitle, 40, startY + 10);

    d.fillColor(IIRA_PALETTE.MUTED)
      .fontSize(7.5)
      .font('Helvetica')
      .text(sectionSubtitle, 40, startY + 26, { width: 515 });

    d.rect(40, startY + 38, 515, 0.5).fill(IIRA_PALETTE.BORDER);
    return startY + 46;
  }

  // Draw Standard Sample Closing Page (End of Report)
  drawSampleClosingPage(version: string = 'IIRA v3.0') {
    this.doc.addPage();
    const d = this.doc;

    let y = 46;
    y = this.drawSectionTracker(
      'METHODOLOGY GOVERNANCE & ATTESTATION',
      'Evaluation Provenance & Closing Statement',
      'Authoritative closing record certifying methodology standards, data integrity, and non-commercial safeguards.',
      y
    );

    // 1. Executive Notice Box
    d.roundedRect(40, y, 515, 115, 4).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.rect(40, y, 4, 115).fill(IIRA_PALETTE.TEAL);

    let cy = y + 12;
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(11).font('Times-Bold').text('END OF ILLUSTRATIVE DEMONSTRATION DOSSIER', 56, cy);
    cy += 16;

    d.fillColor(IIRA_PALETTE.CHARCOAL)
      .fontSize(7.5)
      .font('Helvetica')
      .text(
        'This report demonstrates the structure, analytical depth and presentation of an IIRA institutional industry readiness assessment.\n\n' +
        'The institution, scores, evidence and findings shown are synthetic and illustrative for Metropolitan Apex Institution.\n\n' +
        'A complete institutional report is generated from the institution\'s own assessment responses, 25 logical evidence packs, root-cause diagnostics (DR01–DR10), and release gate verification (G01–G09).',
        56,
        cy,
        { width: 480, lineGap: 2 }
      );
    cy += 58;

    d.rect(56, cy, 480, 0.5).fill(IIRA_PALETTE.BORDER);
    cy += 7;

    d.fillColor(IIRA_PALETTE.TEAL).fontSize(8).font('Helvetica-Bold').text(`${version} · Industry Integration Readiness Assessment`, 56, cy);
    d.fillColor(IIRA_PALETTE.MUTED).fontSize(7).font('Helvetica-Oblique').text('Illustrative Demonstration Only · Synthetic Assessment Data Model', 310, cy, { width: 226, align: 'right' });

    y += 125;

    // 2. 3-Column Methodological Architecture Grid
    const colW = (515 - 2 * 8) / 3;
    const pillars = [
      {
        title: 'DETERMINISTIC EVALUATION',
        sub: '3-Component Scoring Formula (0.45 Mechanism + 0.30 Implementation + 0.25 Outcome) across 55 Canonical Metrics.',
      },
      {
        title: 'EVIDENCE-BOUNDED CLAIMS',
        sub: 'Every capability claim is bounded by 25 Logical Evidence Packs (EP01–EP25). Unverified claims held under G05 gate.',
      },
      {
        title: 'LONGITUDINAL CONTINUITY',
        sub: 'Built for multi-cycle quarterly reviews, persistent versioning, and measurable 3-horizon transformation roadmaps.',
      },
    ];

    pillars.forEach((p, pi) => {
      const px = 40 + pi * (colW + 8);
      d.roundedRect(px, y, colW, 72, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
      d.rect(px, y, colW, 3).fill(IIRA_PALETTE.NAVY_COVER);
      d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(p.title, px + 8, y + 8, { width: colW - 16 });
      d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(p.sub, px + 8, y + 20, { width: colW - 16, lineGap: 1.5 });
    });
    y += 80;

    // 3. Non-Ranking & Ethical Assurance Panel
    d.roundedRect(40, y, 515, 52, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.rect(40, y, 3, 52).fill(IIRA_PALETTE.AMBER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('INDEPENDENT METHODOLOGICAL ASSURANCE & NON-RANKING COMMITMENT', 52, y + 6);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
      'IIRA is an institutional diagnostic capability benchmark, not a commercial ranking or marketing league table. Assessments are strictly confidential to institutional leadership. No institutional data is shared, compared across non-consenting peers, or commercialized. Assessment fees never influence score, rank, verification or recognition.',
      52, y + 18, { width: 490, lineGap: 1.5 }
    );
    y += 60;

    // 4. Institutional Audit Provenance & Verification Stamp
    d.roundedRect(40, y, 515, 82, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.rect(40, y, 3, 82).fill(IIRA_PALETTE.TEAL);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('TECHNICAL AUDIT PROVENANCE & RECORD VERIFICATION', 52, y + 6);

    const auditRows = [
      ['Metric Registry Version', 'IIRA Canonical 55-Metric Taxonomy v3.0 (Equal 9.09% Weights)'],
      ['Scoring Engine Runtime', 'Deterministic Vector Engine · TypeScript Engine v3.0'],
      ['Corroboration Confidence', '90.5% (High · E3+ Audited Trails across all 11 Dimensions)'],
      ['Cryptographic Audit Hash', 'SHA256:d89f417cb2184efbc59a1e80931cb9234e7239ba2e64ef0283a21dc4901f409'],
      ['Target Audience', 'Vice-Chancellor, Executive Board and Academic Council'],
      ['Demonstration Scope', 'Metropolitan Apex Institution · 2026 Academic Baseline (Cycle 1 Snapshot)'],
    ];

    let ay = y + 18;
    auditRows.forEach(([lbl, val]) => {
      d.fillColor(IIRA_PALETTE.MUTED).fontSize(6.2).font('Helvetica-Bold').text(lbl, 52, ay, { width: 150 });
      d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(val, 205, ay, { width: 340 });
      ay += 10;
    });
    y += 90;

    // 5. Assessor Governance & Institutional Attestation Seal
    d.roundedRect(40, y, 515, 78, 3).fillAndStroke(IIRA_PALETTE.LIGHT_BG, IIRA_PALETTE.BORDER);
    d.rect(40, y, 3, 78).fill(IIRA_PALETTE.NAVY_COVER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('INSTITUTIONAL GOVERNANCE RATIFICATION & VERIFICATION SEAL', 52, y + 6);

    const sealW = (515 - 28) / 2;
    // Seal Column 1: Institutional Executive Sign-Off
    d.roundedRect(52, y + 18, sealW, 52, 2).fillAndStroke(IIRA_PALETTE.WHITE, IIRA_PALETTE.BORDER);
    d.fillColor(IIRA_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text('EXECUTIVE GOVERNING COUNCIL ATTESTATION', 58, y + 22);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(
      'Formally received and ratified by the Office of the Vice-Chancellor and Academic Council as the authoritative 2026 Institutional Industry Integration Baseline. Earmarked transformation priorities are committed into capital allocations.',
      58, y + 32, { width: sealW - 12, lineGap: 1.2 }
    );

    // Seal Column 2: Methodology Council Certification
    const seal2X = 52 + sealW + 8;
    d.roundedRect(seal2X, y + 18, sealW, 52, 2).fillAndStroke(IIRA_PALETTE.WHITE, IIRA_PALETTE.TEAL_BORDER);
    d.fillColor(IIRA_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text('METHODOLOGY AUDIT & CRYPTOGRAPHIC SEAL', seal2X + 6, y + 22);
    d.fillColor(IIRA_PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(
      'Executed strictly under deterministic IIRA v3.0 rules. Zero commercial sponsorship distortion. Artifacts independently corroborated under 25 Evidence Packs. Cryptographic chain verified.',
      seal2X + 6, y + 32, { width: sealW - 12, lineGap: 1.2 }
    );
  }

  drawBar(x: number, y: number, width: number, pct: number, fillCol: string = IIRA_PALETTE.TEAL) {
    const d = this.doc;
    d.roundedRect(x, y, width, 8, 4).fill(IIRA_PALETTE.BORDER);
    const fillWidth = Math.max(0, Math.min(width, (width * pct) / 100));
    if (fillWidth > 0) {
      d.roundedRect(x, y, fillWidth, 8, 4).fill(fillCol);
    }
  }

  // Finalize PDF Stream and apply all Headers & Footers across buffered pages
  finalize(outputStream?: NodeJS.WritableStream): Promise<void> {
    return new Promise((resolve, reject) => {
      if (outputStream) {
        outputStream.on('finish', resolve);
        outputStream.on('error', reject);
        this.doc.pipe(outputStream);
      } else {
        this.doc.on('end', resolve);
        this.doc.on('error', reject);
      }

      const range = this.doc.bufferedPageRange();
      this.totalPages = range.count;
      for (let i = 0; i < range.count; i++) {
        this.doc.switchToPage(i);
        this.drawHeaderFooter(i + 1);
      }

      this.doc.end();
    });
  }
}
