import PDFDocument from 'pdfkit';

// Clean ARUI Palette Constants
export const ARUI_PALETTE = {
  NAVY_COVER: '#0b1f3a',       // Deep navy
  NAVY_HEADER: '#112240',      // Running header
  NAVY_TEXT: '#0f172a',        // Slate-900 heading text
  CHARCOAL: '#334155',         // Slate-700 body text
  MUTED: '#64748b',            // Slate-500 secondary text
  MUTED_LIGHT: '#94a3b8',      // Slate-400
  LIGHT_BG: '#f8fafc',         // Slate-50 card/box background
  BORDER: '#e2e8f0',           // Slate-200 border lines
  BORDER_DARK: '#cbd5e1',      // Slate-300 table grid lines
  TEAL: '#0f766e',             // Teal-700 accent
  TEAL_LIGHT: '#f0fdfa',       // Light teal tint
  TEAL_BORDER: '#99f6e4',      // Teal border
  AMBER: '#d97706',            // Amber/Gold
  AMBER_LIGHT: '#fef3c7',      // Light amber tint
  AMBER_BORDER: '#fde68a',     // Amber border
  BLUE: '#1d4ed8',             // Blue accent
  BLUE_LIGHT: '#eff6ff',       // Light blue tint
  EMERALD: '#15803d',          // Green/Emerald
  EMERALD_LIGHT: '#f0fdf4',    // Light emerald tint
  ROSE: '#be123c',             // Red/Rose priority
  ROSE_LIGHT: '#fff1f2',       // Light rose tint
  WHITE: '#ffffff',
};

export interface AruiReportMeta {
  productCode: 'arui';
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

export class AruiVectorReportBuilder {
  doc: PDFKit.PDFDocument;
  meta: AruiReportMeta;
  currentPageNum: number = 1;
  totalPages: number;

  constructor(meta: AruiReportMeta, totalPages: number = 10) {
    this.meta = meta;
    this.totalPages = totalPages;
    this.doc = new PDFDocument({
      size: 'A4',
      margin: 0,
      autoFirstPage: false,
      bufferPages: true,
      info: {
        Title: `${meta.productName} — ${meta.institutionName}`,
        Author: 'MIRA Institutional Intelligence & Higher Education Advisory',
        Subject: meta.productSubtitle,
      },
    });
  }

  drawHeaderFooter(pageNum: number) {
    if (pageNum === 1) return; // Cover page has no header/footer

    const d = this.doc;
    const w = d.page.width;
    const h = d.page.height;

    // Running Header Dark Navy Banner
    d.rect(0, 0, w, 28).fill(ARUI_PALETTE.NAVY_HEADER);

    // Left Title
    d.fillColor(ARUI_PALETTE.WHITE)
      .fontSize(7)
      .font('Helvetica-Bold')
      .text(
        `ARUI · ${this.meta.productSubtitle.toUpperCase()} · ${this.meta.institutionName.toUpperCase()}`,
        40,
        9,
        { lineBreak: false }
      );

    // Right Badge
    const badgeW = 140;
    const badgeX = w - 40 - badgeW;
    d.roundedRect(badgeX, 5, badgeW, 18, 3).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.WHITE)
      .fontSize(6)
      .font('Helvetica-Bold')
      .text(this.meta.coverageLabel, badgeX, 10.5, {
        width: badgeW,
        align: 'center',
        lineBreak: false,
      });

    // Running Footer
    const footerY = h - 26;
    d.rect(0, footerY, w, 26).fill(ARUI_PALETTE.LIGHT_BG);
    d.rect(0, footerY, w, 0.5).fill(ARUI_PALETTE.BORDER);

    // Footer Left: Confidential Notice
    d.fillColor(ARUI_PALETTE.MUTED)
      .fontSize(6.5)
      .font('Helvetica')
      .text(
        'CONFIDENTIAL & PROPRIETARY · ARUI 11-DOMAIN METHODOLOGY · NOT A PUBLIC RANKING',
        40,
        footerY + 9,
        { lineBreak: false }
      );

    // Footer Right: Page X of Y
    d.fillColor(ARUI_PALETTE.NAVY_TEXT)
      .fontSize(7)
      .font('Helvetica-Bold')
      .text(
        `PAGE ${pageNum} OF ${this.totalPages}`,
        w - 120,
        footerY + 9,
        { width: 80, align: 'right' }
      );
  }

  drawCoverPage(reportTitle?: string, reportSubtitle?: string) {
    this.doc.addPage();
    const d = this.doc;
    const w = d.page.width;
    const h = d.page.height;

    // Full bleed dark navy background
    d.rect(0, 0, w, h).fill(ARUI_PALETTE.NAVY_COVER);

    // Subtle decorative accents
    d.rect(0, 0, 8, h).fill(ARUI_PALETTE.TEAL);
    d.rect(w - 140, 0, 140, 8).fill(ARUI_PALETTE.TEAL);

    // Top Category / Framework Pill
    d.roundedRect(45, 60, 260, 22, 4).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.WHITE)
      .fontSize(8)
      .font('Helvetica-Bold')
      .text('MIRA · AI-RESILIENT UNIVERSITY INDEX', 45, 67, {
        width: 260,
        align: 'center',
      });

    // Main Cover Title
    const titleText = reportTitle || this.meta.productSubtitle;
    d.fillColor(ARUI_PALETTE.WHITE)
      .fontSize(26)
      .font('Times-Bold')
      .text(titleText, 45, 110, { width: 500, lineGap: 4 });

    // Golden Accent Line
    d.rect(45, 185, 90, 3).fill(ARUI_PALETTE.AMBER);

    // Institution Name
    d.fillColor(ARUI_PALETTE.WHITE)
      .fontSize(22)
      .font('Helvetica-Bold')
      .text(this.meta.institutionName, 45, 210, { width: 500 });

    d.fillColor(ARUI_PALETTE.MUTED_LIGHT)
      .fontSize(9.5)
      .font('Helvetica')
      .text(this.meta.institutionMeta, 45, 242, { width: 500, lineGap: 3 });

    // Big Score Callout Panel
    d.roundedRect(45, 300, 505, 140, 8).fill('#132742');
    d.roundedRect(45, 300, 505, 140, 8).stroke(ARUI_PALETTE.TEAL);

    if (this.meta.overallScore !== null && this.meta.overallScore !== undefined) {
      d.fillColor(ARUI_PALETTE.WHITE)
        .fontSize(52)
        .font('Helvetica-Bold')
        .text(this.meta.overallScore.toFixed(1), 75, 325);

      d.fillColor(ARUI_PALETTE.MUTED_LIGHT)
        .fontSize(16)
        .font('Helvetica')
        .text('/ 100', 200, 355);

      d.fillColor(ARUI_PALETTE.TEAL_BORDER)
        .fontSize(13)
        .font('Helvetica-Bold')
        .text(this.meta.overallLevel, 75, 395);
    } else {
      d.fillColor(ARUI_PALETTE.AMBER)
        .fontSize(34)
        .font('Helvetica-Bold')
        .text('OVERALL SCORE WITHHELD', 75, 340);

      d.fillColor(ARUI_PALETTE.MUTED_LIGHT)
        .fontSize(10.5)
        .font('Helvetica')
        .text('Partial Assessment (<11 Domains Evaluated) · Domain Baselines Available', 75, 385);
    }

    // Right side highlights in Score Box
    d.rect(340, 315, 1, 110).fill('#243b5e');
    d.fillColor(ARUI_PALETTE.WHITE).fontSize(8.5).font('Helvetica-Bold').text('CANONICAL REGISTRY', 355, 325);
    d.fillColor(ARUI_PALETTE.MUTED_LIGHT).fontSize(8).font('Helvetica').text('11 Domains · 143 Metrics', 355, 340);

    d.fillColor(ARUI_PALETTE.WHITE).fontSize(8.5).font('Helvetica-Bold').text('INTELLIGENCE ENGINE', 355, 365);
    d.fillColor(ARUI_PALETTE.MUTED_LIGHT).fontSize(8).font('Helvetica').text('Evidence Extraction & Reconciliation', 355, 380);

    d.fillColor(ARUI_PALETTE.WHITE).fontSize(8.5).font('Helvetica-Bold').text('METHODOLOGY VERSION', 355, 405);
    d.fillColor(ARUI_PALETTE.MUTED_LIGHT).fontSize(8).font('Helvetica').text(this.meta.methodologyVersion, 355, 420);

    // Metadata Footer Block on Cover
    const metaY = h - 140;
    d.rect(45, metaY, 505, 0.5).fill('#243b5e');

    const metaItems = [
      ['Assessment ID', this.meta.assessmentId],
      ['Report ID', this.meta.reportId],
      ['Score Run', this.meta.scoreRun],
      ['Generated Date', this.meta.generatedDate],
      ['Target Audience', this.meta.audience],
      ['Evaluation Mode', 'Institutional Self-Assessment & Verified Evidence'],
    ];

    metaItems.forEach(([k, v], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const colX = col === 0 ? 45 : 300;
      const itemY = metaY + 16 + row * 24;

      d.fillColor(ARUI_PALETTE.MUTED_LIGHT).fontSize(7.5).font('Helvetica').text(k, colX, itemY);
      d.fillColor(ARUI_PALETTE.WHITE).fontSize(8).font('Helvetica-Bold').text(v, colX + 95, itemY, { width: 155 });
    });
  }

  drawSectionTracker(sectionNum: string, title: string, subtitle?: string, startY: number = 46): number {
    const d = this.doc;
    d.fillColor(ARUI_PALETTE.TEAL)
      .fontSize(7.5)
      .font('Helvetica-Bold')
      .text(sectionNum.toUpperCase(), 40, startY);

    d.fillColor(ARUI_PALETTE.NAVY_TEXT)
      .fontSize(15)
      .font('Times-Bold')
      .text(title, 40, startY + 12);

    let nextY = startY + 34;
    if (subtitle) {
      d.fillColor(ARUI_PALETTE.CHARCOAL)
        .fontSize(8.5)
        .font('Helvetica')
        .text(subtitle, 40, nextY, { width: 515, lineGap: 2.5 });
      nextY += 24;
    }

    d.rect(40, nextY, 515, 0.5).fill(ARUI_PALETTE.BORDER);
    return nextY + 12;
  }

  drawCallout(y: number, title: string, body: string, tone: 'teal' | 'amber' | 'blue' = 'teal'): number {
    const d = this.doc;
    const bg = tone === 'teal' ? ARUI_PALETTE.TEAL_LIGHT : tone === 'amber' ? ARUI_PALETTE.AMBER_LIGHT : ARUI_PALETTE.BLUE_LIGHT;
    const border = tone === 'teal' ? ARUI_PALETTE.TEAL : tone === 'amber' ? ARUI_PALETTE.AMBER : ARUI_PALETTE.BLUE;
    const textCol = tone === 'teal' ? '#115e59' : tone === 'amber' ? '#92400e' : '#1e40af';

    d.roundedRect(40, y, 515, 52, 6).fill(bg);
    d.rect(40, y, 4, 52).fill(border);

    if (title) {
      d.fillColor(textCol).fontSize(8.5).font('Helvetica-Bold').text(title, 55, y + 8);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7.5).font('Helvetica').text(body, 55, y + 22, { width: 485, lineGap: 2 });
    } else {
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(8).font('Helvetica').text(body, 55, y + 16, { width: 485, lineGap: 2 });
    }
    return y + 62;
  }

  drawBar(x: number, y: number, width: number, pct: number, fillCol: string = ARUI_PALETTE.TEAL) {
    const d = this.doc;
    d.roundedRect(x, y, width, 8, 4).fill(ARUI_PALETTE.BORDER);
    const fillWidth = Math.max(0, Math.min(width, (width * pct) / 100));
    if (fillWidth > 0) {
      d.roundedRect(x, y, fillWidth, 8, 4).fill(fillCol);
    }
  }

  finalize() {
    // Stamp headers and footers across all buffered pages
    const range = this.doc.bufferedPageRange();
    this.totalPages = range.count;
    for (let i = 0; i < range.count; i++) {
      this.doc.switchToPage(i);
      this.drawHeaderFooter(i + 1);
    }
    this.doc.end();
  }
}
