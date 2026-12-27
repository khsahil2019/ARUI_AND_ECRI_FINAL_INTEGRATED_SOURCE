import PDFDocument from 'pdfkit';

// Clean ARUI Palette Constants matching institutional publication grade
export const ARUI_PALETTE = {
  NAVY_COVER: '#0b1f3a',       // Deep navy cover
  NAVY_HEADER: '#112240',      // Running header dark navy
  NAVY_TEXT: '#0f172a',        // Slate-900 heading text
  CHARCOAL: '#334155',         // Slate-700 body text
  MUTED: '#64748b',            // Slate-500 secondary text
  MUTED_LIGHT: '#94a3b8',      // Slate-400 light labels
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
  badgeColor?: string;
  isPartial?: boolean;
}

export class AruiVectorReportBuilder {
  doc: PDFKit.PDFDocument;
  meta: AruiReportMeta;
  currentPageNum: number = 1;
  totalPages: number = 20;
  readonly margin: number = 44;
  readonly contentWidth: number = 507;
  readonly bottomLimit: number = 776;
  cursorY: number = 58;

  constructor(meta: AruiReportMeta, totalPages: number = 20) {
    this.meta = meta;
    this.totalPages = totalPages;
    this.doc = new PDFDocument({
      size: 'A4',
      margin: 0,
      autoFirstPage: false,
      bufferPages: true,
      info: {
        Title: `${meta.productName} — ${meta.institutionName}`,
        Author: 'ARII Institutional Intelligence & Advisory',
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

    // Bold dark black decorative page border on all interior pages
    d.roundedRect(16, 16, w - 32, h - 32, 4).lineWidth(1.0).stroke('#0f172a');

    // 1. Top Running Header Dark Navy Banner
    d.roundedRect(18, 18, w - 36, 22, 3).fill(ARUI_PALETTE.NAVY_HEADER);

    // Right Badges (rendered first with bounded positions)
    const badge2Text = (this.meta.sampleBadgeLabel || 'LIVE ASSESSMENT').toUpperCase();
    const badge2Bg =
      this.meta.badgeColor ||
      (/SYNTHETIC SAMPLE|DEMONSTRATION/i.test(badge2Text)
        ? ARUI_PALETTE.AMBER
        : /WITHHELD|PROVISIONAL|CONDITIONAL|FAIL/i.test(badge2Text)
          ? ARUI_PALETTE.AMBER
          : ARUI_PALETTE.BLUE);
    const badge2W = 120;
    const badge2X = w - 24 - badge2W;
    d.roundedRect(badge2X, 21.5, badge2W, 15, 2).fill(badge2Bg);
    d.fillColor(ARUI_PALETTE.WHITE)
      .fontSize(5.2)
      .font('Helvetica-Bold')
      .text(badge2Text, badge2X + 3, 26.2, { width: badge2W - 6, align: 'center', lineBreak: false, ellipsis: true });

    const badge1W = 152;
    const badge1X = badge2X - 6 - badge1W;
    d.roundedRect(badge1X, 21.5, badge1W, 15, 2).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.WHITE)
      .fontSize(5.2)
      .font('Helvetica-Bold')
      .text(this.meta.coverageLabel.toUpperCase(), badge1X + 3, 26.2, { width: badge1W - 6, align: 'center', lineBreak: false, ellipsis: true });

    // Left Title - strictly bounded before badge1X so it never collides
    const maxTitleW = badge1X - 36;
    d.fillColor(ARUI_PALETTE.WHITE)
      .fontSize(6.5)
      .font('Helvetica-Bold')
      .text(
        `ARII · ${this.meta.productSubtitle.toUpperCase()}`,
        26,
        25.8,
        { width: maxTitleW, lineBreak: false, ellipsis: true }
      );

    // 2. Bottom Running Footer (left text strictly bounded so it never touches Page X of Y)
    const footerY = 804;
    d.rect(32, footerY - 6, w - 64, 0.5).fill(ARUI_PALETTE.BORDER);

    d.fillColor(ARUI_PALETTE.MUTED)
      .fontSize(6.5)
      .font('Helvetica')
      .text(
        `${this.meta.reportId} · ${this.meta.methodologyVersion} · ${this.meta.institutionName} · Confidential`,
        32,
        footerY,
        { width: w - 150, lineBreak: false, ellipsis: true }
      );

    d.fillColor(ARUI_PALETTE.MUTED)
      .fontSize(6.5)
      .font('Helvetica-Bold')
      .text(`Page ${pageNum} of ${this.totalPages}`, w - 110, footerY, { width: 78, align: 'right', lineBreak: false });
  }

  // Draw Premium Dark Navy Cover Page (Page 1) with dynamic vertical flow
  drawCoverPage(reportTitle?: string, reportSubtitle?: string) {
    this.doc.addPage();
    const d = this.doc;
    const w = d.page.width;
    const h = d.page.height;
    const x = this.margin;
    const cw = w - this.margin * 2;

    // Full Bleed Dark Navy Cover Background
    d.rect(0, 0, w, h).fill(ARUI_PALETTE.NAVY_COVER);

    // Top Dot Indicators & Coverage Line (11 domains)
    const dotY = 104;
    for (let i = 0; i < 11; i++) {
      d.circle(x + 4 + i * 9, dotY, 2.5).fill(ARUI_PALETTE.TEAL);
    }

    d.fillColor(ARUI_PALETTE.MUTED_LIGHT)
      .fontSize(7.5)
      .font('Helvetica-Bold')
      .text(this.meta.coverageLabel.toUpperCase(), x + 114, dotY - 3.5, { width: cw - 114, lineBreak: false, ellipsis: true });

    // Eyebrow
    d.fillColor('#94a3b8')
      .fontSize(9)
      .font('Helvetica-Bold')
      .text('ARII · INSTITUTIONAL AI RESILIENCE INDEX', x, 148, { width: cw });

    // Large Elegant Serif Title (measured height so subtitle never collides)
    const titleText = reportTitle || 'ARII Institutional\nAssessment Report';
    d.font('Times-Bold').fontSize(30);
    const titleY = 172;
    const titleH = d.heightOfString(titleText, { width: cw, lineGap: 5 });
    d.fillColor(ARUI_PALETTE.WHITE).text(titleText, x, titleY, { width: cw, lineGap: 5 });

    // Italic Subtitle dynamically placed below title
    const subText = reportSubtitle || 'Institutional AI Resilience & Future-Readiness Assessment · Comprehensive position based on the 11-domain framework';
    const subY = titleY + titleH + 16;
    d.font('Times-Italic').fontSize(11);
    const subH = d.heightOfString(subText, { width: cw, lineGap: 3 });
    d.fillColor('#cbd5e1').text(subText, x, subY, { width: cw, lineGap: 3 });

    // PREPARED FOR Section dynamically anchored with safe breathing room
    const prepLabelY = Math.max(365, subY + subH + 36);
    d.fillColor('#94a3b8')
      .fontSize(7.5)
      .font('Helvetica-Bold')
      .text('PREPARED FOR', x, prepLabelY);

    const instNameY = prepLabelY + 16;
    d.font('Times-Bold').fontSize(22);
    const instH = d.heightOfString(this.meta.institutionName, { width: cw, lineGap: 3 });
    d.fillColor(ARUI_PALETTE.WHITE).text(this.meta.institutionName, x, instNameY, { width: cw, lineGap: 3 });

    const instMetaY = instNameY + instH + 8;
    d.font('Helvetica').fontSize(9.5);
    const instMetaH = d.heightOfString(this.meta.institutionMeta, { width: cw, lineGap: 2 });
    d.fillColor('#cbd5e1').text(this.meta.institutionMeta, x, instMetaY, { width: cw, lineGap: 2 });

    // Badges dynamically placed below institution metadata
    const badgeY = instMetaY + instMetaH + 20;
    const b1Text = this.meta.coverageLabel.toUpperCase();
    const b2Text = (this.meta.sampleBadgeLabel || 'LIVE ASSESSMENT').toUpperCase();
    const b2Color =
      this.meta.badgeColor ||
      (/SYNTHETIC SAMPLE|DEMONSTRATION|WITHHELD|PROVISIONAL/i.test(b2Text)
        ? ARUI_PALETTE.AMBER
        : ARUI_PALETTE.BLUE);

    d.roundedRect(x, badgeY, 225, 24, 4).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.WHITE)
      .fontSize(7.5)
      .font('Helvetica-Bold')
      .text(b1Text, x + 6, badgeY + 7.5, { width: 213, align: 'center', lineBreak: false, ellipsis: true });

    d.roundedRect(x + 235, badgeY, 185, 24, 4).fill(b2Color);
    d.fillColor(ARUI_PALETTE.WHITE)
      .fontSize(7.5)
      .font('Helvetica-Bold')
      .text(b2Text, x + 241, badgeY + 7.5, { width: 173, align: 'center', lineBreak: false, ellipsis: true });

    // Bottom Metadata Grid in 2 rows of 4 columns
    const metaY = Math.max(678, badgeY + 46);
    d.rect(x, metaY - 14, cw, 0.5).fill('#334155');

    const colW = cw / 4;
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
      const cx = x + i * colW;
      d.fillColor('#94a3b8').fontSize(6.5).font('Helvetica-Bold').text(item.label, cx, metaY, { width: colW - 10 });
      d.fillColor(ARUI_PALETTE.WHITE).fontSize(7.2).font('Helvetica').text(item.val, cx, metaY + 11, { width: colW - 10, lineGap: 1.5 });
    });

    const metaY2 = metaY + 40;
    row2.forEach((item, i) => {
      const cx = x + i * colW;
      d.fillColor('#94a3b8').fontSize(6.5).font('Helvetica-Bold').text(item.label, cx, metaY2, { width: colW - 10 });
      d.fillColor(ARUI_PALETTE.WHITE).fontSize(7.2).font('Helvetica').text(item.val, cx, metaY2 + 11, { width: colW - 10, lineGap: 1.5 });
    });

    // Confidentiality Notice at Bottom
    d.fillColor('#94a3b8')
      .fontSize(6.5)
      .font('Helvetica')
      .text(
        'Confidential — prepared for the institution\'s leadership. Not a statutory certification or league ranking.\nEvidence-bounded assessment methodology · Assessment fees never influence score, verification or recognition.',
        x,
        782,
        { width: cw, align: 'center', lineGap: 2 }
      );
  }

  newPage(): number {
    this.doc.addPage();
    this.currentPageNum += 1;
    this.cursorY = 54;
    return this.cursorY;
  }

  ensureSpace(neededHeight: number, onNewPage?: () => void): boolean {
    if (this.cursorY + neededHeight > this.bottomLimit) {
      this.newPage();
      if (onNewPage) onNewPage();
      return true;
    }
    return false;
  }

  startSectionPage(label: string, title: string, subtitle?: string): number {
    this.newPage();
    this.cursorY = this.drawSectionTracker(label, title, subtitle, 50);
    return this.cursorY;
  }

  // Draw Standard Section Top Header with exact height calculation
  drawSectionTracker(label: string, title: string, subtitle?: string, y: number = 50): number {
    const d = this.doc;
    const x = this.margin;
    const cw = this.contentWidth;
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(7.5).font('Helvetica-Bold').text(label.toUpperCase(), x, y, { width: cw });
    d.font('Times-Bold').fontSize(16.5);
    const titleH = d.heightOfString(title, { width: cw, lineGap: 2 });
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).text(title, x, y + 13, { width: cw, lineGap: 2 });
    let curY = y + 13 + titleH + 6;
    if (subtitle) {
      d.font('Helvetica').fontSize(8.8);
      const subH = d.heightOfString(subtitle, { width: cw, lineGap: 2.5 });
      d.fillColor(ARUI_PALETTE.CHARCOAL).text(subtitle, x, curY, { width: cw, lineGap: 2.5 });
      curY += subH + 8;
    }
    d.rect(x, curY, cw, 0.8).fill(ARUI_PALETTE.BORDER_DARK);
    curY += 10;
    this.cursorY = curY;
    return curY;
  }

  drawSubheading(title: string, rightBadge?: string): number {
    this.ensureSpace(34);
    const d = this.doc;
    const x = this.margin;
    const y = this.cursorY;
    d.fillColor(ARUI_PALETTE.NAVY_TEXT)
      .fontSize(10.5)
      .font('Helvetica-Bold')
      .text(title, x, y, { width: rightBadge ? this.contentWidth - 110 : this.contentWidth });
    if (rightBadge) {
      d.fillColor(ARUI_PALETTE.TEAL)
        .fontSize(7.5)
        .font('Helvetica-Bold')
        .text(rightBadge.toUpperCase(), x + this.contentWidth - 105, y + 2, { width: 105, align: 'right', lineBreak: false });
    }
    this.cursorY = y + 16;
    return this.cursorY;
  }

  drawParagraph(
    text: string,
    opts?: { fontSize?: number; color?: string; bold?: boolean; italic?: boolean; gapAfter?: number; width?: number }
  ): number {
    const d = this.doc;
    const fs = opts?.fontSize ?? 8.8;
    const fontName = opts?.bold ? 'Helvetica-Bold' : opts?.italic ? 'Helvetica-Oblique' : 'Helvetica';
    const w = opts?.width ?? this.contentWidth;
    d.font(fontName).fontSize(fs);
    const textH = d.heightOfString(text, { width: w, lineGap: 2.8 });
    this.ensureSpace(textH + 6);
    d.fillColor(opts?.color ?? ARUI_PALETTE.CHARCOAL)
      .font(fontName)
      .fontSize(fs)
      .text(text, this.margin, this.cursorY, { width: w, lineGap: 2.8 });
    this.cursorY += textH + (opts?.gapAfter ?? 8);
    return this.cursorY;
  }

  drawBulletList(items: string[], opts?: { fontSize?: number; bulletColor?: string; gapAfter?: number }): number {
    const d = this.doc;
    const fs = opts?.fontSize ?? 8.5;
    const bulletColor = opts?.bulletColor ?? ARUI_PALETTE.TEAL;
    const textW = this.contentWidth - 14;
    for (const item of items) {
      d.font('Helvetica').fontSize(fs);
      const itemH = d.heightOfString(item, { width: textW, lineGap: 2.4 });
      this.ensureSpace(itemH + 6);
      d.circle(this.margin + 4, this.cursorY + 4.5, 2).fill(bulletColor);
      d.fillColor(ARUI_PALETTE.CHARCOAL)
        .font('Helvetica')
        .fontSize(fs)
        .text(item, this.margin + 12, this.cursorY, { width: textW, lineGap: 2.4 });
      this.cursorY += itemH + 5;
    }
    this.cursorY += opts?.gapAfter ?? 4;
    return this.cursorY;
  }

  // Draw KPI Metric Boxes Row (dynamically sized to prevent clipping)
  drawKpiRow(y: number, boxes: { label: string; value: string; sub: string }[]): number {
    const d = this.doc;
    const gap = 8;
    const w = (this.contentWidth - (boxes.length - 1) * gap) / boxes.length;
    const innerW = w - 16;

    // Measure max height across all cards
    let maxValH = 18;
    let maxSubH = 12;
    boxes.forEach((b) => {
      d.font('Times-Bold').fontSize(b.value.length > 14 ? 11.5 : 14);
      maxValH = Math.max(maxValH, d.heightOfString(b.value, { width: innerW }));
      d.font('Helvetica').fontSize(6.8);
      maxSubH = Math.max(maxSubH, d.heightOfString(b.sub, { width: innerW, lineGap: 1.4 }));
    });
    const cardH = Math.max(54, 24 + maxValH + maxSubH + 6);
    if (y > 60 && y + cardH > this.bottomLimit) {
      y = this.newPage();
    }

    boxes.forEach((b, i) => {
      const x = this.margin + i * (w + gap);
      d.roundedRect(x, y, w, cardH, 4).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
      d.rect(x, y + 6, 2.5, cardH - 12).fill(ARUI_PALETTE.TEAL);
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.4).font('Helvetica-Bold').text(b.label.toUpperCase(), x + 9, y + 7, { width: innerW - 2, lineBreak: false, ellipsis: true });
      const valFs = b.value.length >= 11 ? 9.6 : b.value.length >= 8 ? 11.5 : 14;
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(valFs).font('Times-Bold').text(b.value, x + 9, y + 18, { width: innerW - 2, lineBreak: false, ellipsis: true });
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.8).font('Helvetica').text(b.sub, x + 9, y + 34, { width: innerW - 2, lineGap: 1.4 });
    });
    this.cursorY = y + cardH + 10;
    return this.cursorY;
  }

  // Draw Callout Box with Accent Bar (dynamically sized to wrapped text)
  drawCallout(y: number, title: string, text: string, type: 'teal' | 'amber' | 'neutral' | 'blue' = 'teal'): number {
    const d = this.doc;
    const bgColor = type === 'teal' ? ARUI_PALETTE.TEAL_LIGHT : type === 'amber' ? ARUI_PALETTE.AMBER_LIGHT : type === 'blue' ? ARUI_PALETTE.BLUE_LIGHT : ARUI_PALETTE.LIGHT_BG;
    const borderColor = type === 'teal' ? ARUI_PALETTE.TEAL_BORDER : type === 'amber' ? ARUI_PALETTE.AMBER_BORDER : type === 'blue' ? '#bfdbfe' : ARUI_PALETTE.BORDER;
    const barColor = type === 'teal' ? ARUI_PALETTE.TEAL : type === 'amber' ? ARUI_PALETTE.AMBER : type === 'blue' ? ARUI_PALETTE.BLUE : ARUI_PALETTE.MUTED;

    const textW = this.contentWidth - 22;
    d.font('Helvetica').fontSize(8);
    const bodyH = d.heightOfString(text, { width: textW, lineGap: 2 });
    const titleH = title ? (d.font('Helvetica-Bold').fontSize(8).heightOfString(title, { width: textW }) + 4) : 0;
    const boxH = Math.max(36, 16 + titleH + bodyH);
    if (y > 60 && y + boxH > this.bottomLimit) {
      y = this.newPage();
    }

    d.roundedRect(this.margin, y, this.contentWidth, boxH, 4).fillAndStroke(bgColor, borderColor);
    d.rect(this.margin, y, 3.5, boxH).fill(barColor);

    if (title) {
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8).font('Helvetica-Bold').text(title, this.margin + 12, y + 8, { width: textW });
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(8).font('Helvetica').text(text, this.margin + 12, y + 8 + titleH, { width: textW, lineGap: 2 });
    } else {
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(8).font('Helvetica').text(text, this.margin + 12, y + 9, { width: textW, lineGap: 2 });
    }
    this.cursorY = y + boxH + 10;
    return this.cursorY;
  }

  // Draw Large Score Block Card
  drawScoreCard(y: number, score: number, label: string, sub: string) {
    return this.drawScoreOrWithheldCardAt(y, score, label, sub, false);
  }

  drawScoreOrWithheldCard(score: number | null, label: string, sub: string, isWithheld: boolean): number {
    return this.drawScoreOrWithheldCardAt(this.cursorY, score, label, sub, isWithheld);
  }

  private drawScoreOrWithheldCardAt(y: number, score: number | null, label: string, sub: string, isWithheld: boolean): number {
    const d = this.doc;
    const x = this.margin;
    const cw = this.contentWidth;
    const rightX = x + 135;
    const rightW = cw - 147;
    d.font('Helvetica').fontSize(8);
    const subH = d.heightOfString(sub, { width: rightW, lineGap: 2 });
    const boxH = Math.max(62, 30 + subH + 8);
    if (y > 60 && y + boxH > this.bottomLimit) {
      y = this.newPage();
    }

    const accent = isWithheld || score === null ? ARUI_PALETTE.AMBER : ARUI_PALETTE.TEAL;
    const bg = isWithheld || score === null ? ARUI_PALETTE.AMBER_LIGHT : ARUI_PALETTE.LIGHT_BG;
    const border = isWithheld || score === null ? ARUI_PALETTE.AMBER_BORDER : ARUI_PALETTE.BORDER;

    d.roundedRect(x, y, cw, boxH, 4).fillAndStroke(bg, border);
    d.rect(x, y, 4, boxH).fill(accent);

    if (isWithheld || score === null) {
      d.fillColor(ARUI_PALETTE.AMBER).fontSize(15).font('Times-Bold').text('WITHHELD', x + 14, y + 16, { width: 112 });
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(7.2).font('Helvetica').text('Pending release gates', x + 14, y + 36, { width: 112 });
    } else {
      d.fillColor(ARUI_PALETTE.TEAL).fontSize(23).font('Times-Bold').text(`${score.toFixed(1)}`, x + 14, y + 14, { width: 70 });
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(9.5).font('Helvetica').text('/ 100', x + 82, y + 23, { width: 42 });
    }

    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(10.5).font('Helvetica-Bold').text(label, rightX, y + 11, { width: rightW });
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(8).font('Helvetica').text(sub, rightX, y + 27, { width: rightW, lineGap: 2 });
    this.cursorY = y + boxH + 10;
    return this.cursorY;
  }

  drawTable(
    columns: Array<{ header: string; width: number; align?: 'left' | 'center' | 'right' }>,
    rows: Array<Array<{ text: string; bold?: boolean; color?: string }>>,
    opts?: { fontSize?: number; padY?: number }
  ): number {
    const d = this.doc;
    const x0 = this.margin;
    const totalW = columns.reduce((s, c) => s + c.width, 0);
    const fs = opts?.fontSize ?? 7.4;
    const padY = opts?.padY ?? 5;
    const headerH = 20;

    const drawHeader = () => {
      const y = this.cursorY;
      d.rect(x0, y, totalW, headerH).fill(ARUI_PALETTE.NAVY_HEADER);
      let cx = x0;
      columns.forEach((col) => {
        d.fillColor(ARUI_PALETTE.WHITE)
          .font('Helvetica-Bold')
          .fontSize(6.8)
          .text(col.header.toUpperCase(), cx + 5, y + 6.5, {
            width: Math.max(8, col.width - 10),
            align: col.align ?? 'left',
            lineBreak: false,
            ellipsis: true,
          });
        cx += col.width;
      });
      this.cursorY = y + headerH;
    };

    this.ensureSpace(headerH + 22);
    drawHeader();

    rows.forEach((row, rIdx) => {
      let maxCellH = 10;
      columns.forEach((col, cIdx) => {
        const cell = row[cIdx] ?? { text: '—' };
        d.font(cell.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(fs);
        const h = d.heightOfString(cell.text || '—', {
          width: Math.max(8, col.width - 10),
          lineGap: 1.4,
        });
        if (h > maxCellH) maxCellH = h;
      });
      const rowH = Math.max(18, maxCellH + padY * 2);

      if (this.cursorY + rowH > this.bottomLimit) {
        this.newPage();
        drawHeader();
      }

      const ry = this.cursorY;
      d.rect(x0, ry, totalW, rowH)
        .fillAndStroke(rIdx % 2 === 0 ? ARUI_PALETTE.WHITE : ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);

      let cx = x0;
      columns.forEach((col, cIdx) => {
        const cell = row[cIdx] ?? { text: '—' };
        d.fillColor(cell.color ?? ARUI_PALETTE.CHARCOAL)
          .font(cell.bold ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(fs)
          .text(cell.text || '—', cx + 5, ry + padY, {
            width: Math.max(8, col.width - 10),
            align: col.align ?? 'left',
            lineGap: 1.4,
          });
        cx += col.width;
      });
      this.cursorY = ry + rowH;
    });

    this.cursorY += 10;
    return this.cursorY;
  }

  drawKeyValueGrid(rows: Array<{ label: string; value: string }>, columns: number = 2): number {
    const d = this.doc;
    const gap = 8;
    const colW = (this.contentWidth - (columns - 1) * gap) / columns;
    for (let i = 0; i < rows.length; i += columns) {
      const slice = rows.slice(i, i + columns);
      let rowH = 30;
      slice.forEach((item) => {
        d.font('Helvetica').fontSize(8.2);
        const h = d.heightOfString(item.value || 'Not provided', { width: colW - 14, lineGap: 1.5 });
        rowH = Math.max(rowH, 20 + h);
      });
      this.ensureSpace(rowH + 5);
      const ry = this.cursorY;
      slice.forEach((item, idx) => {
        const bx = this.margin + idx * (colW + gap);
        d.roundedRect(bx, ry, colW, rowH, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
        d.fillColor(ARUI_PALETTE.MUTED).font('Helvetica-Bold').fontSize(6.4).text(item.label.toUpperCase(), bx + 7, ry + 5, { width: colW - 14, lineBreak: false, ellipsis: true });
        d.fillColor(ARUI_PALETTE.NAVY_TEXT).font('Helvetica').fontSize(8.2).text(item.value || 'Not provided', bx + 7, ry + 15, { width: colW - 14, lineGap: 1.5 });
      });
      this.cursorY = ry + rowH + 6;
    }
    this.cursorY += 4;
    return this.cursorY;
  }

  drawDomainBarRow(
    code: string,
    name: string,
    score: number | null,
    curM: number | null,
    reqM: number | null,
    confidence: string
  ): number {
    const rowH = 22;
    this.ensureSpace(rowH + 3);
    const d = this.doc;
    const x = this.margin;
    const y = this.cursorY;
    const cw = this.contentWidth;

    d.roundedRect(x, y, cw, rowH, 3).fillAndStroke(ARUI_PALETTE.WHITE, ARUI_PALETTE.BORDER);
    d.fillColor(ARUI_PALETTE.TEAL).font('Helvetica-Bold').fontSize(7.6).text(code, x + 7, y + 7, { width: 26, lineBreak: false });
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).font('Helvetica-Bold').fontSize(7.6).text(name, x + 34, y + 7, { width: 168, lineBreak: false, ellipsis: true });

    const pct = score !== null ? Math.max(0, Math.min(100, score)) : 0;
    const barCol =
      score === null ? ARUI_PALETTE.MUTED_LIGHT : score >= 75 ? ARUI_PALETTE.EMERALD : score >= 55 ? ARUI_PALETTE.TEAL : ARUI_PALETTE.AMBER;
    this.drawBar(x + 206, y + 7, 122, pct, barCol);

    const scoreTxt = score !== null ? `${score.toFixed(1)}%` : 'N/A';
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).font('Helvetica-Bold').fontSize(7.8).text(scoreTxt, x + 332, y + 7, { width: 40, align: 'right', lineBreak: false });
    const matTxt = `L${curM ?? '-'} / T${reqM ?? '-'}`;
    d.fillColor(ARUI_PALETTE.CHARCOAL).font('Helvetica').fontSize(7.2).text(matTxt, x + 375, y + 7, { width: 48, align: 'center', lineBreak: false });
    d.fillColor(ARUI_PALETTE.MUTED).font('Helvetica-Bold').fontSize(6.2).text(confidence.toUpperCase(), x + 425, y + 7.5, { width: 76, align: 'right', lineBreak: false, ellipsis: true });

    this.cursorY = y + rowH + 3;
    return this.cursorY;
  }

  // Draw Dimension Results Page (Matching Single Page Architecture)
  drawDimensionResultPage(pageNum: number, dData: {
    sectionNum: string;
    code: string;
    name: string;
    currentMaturity: number;
    currentLabel: string;
    requiredMaturity: number;
    requiredLabel: string;
    distance: number;
    score: number;
    scoreStatus: string;
    evidenceConfidence: number;
    evidenceCoverage: string;
    metricsSummary: string;
    capabilities: { name: string; score: number; status: string; evidence: string }[];
    strengths: { finding: string; text: string; domain: string; evidence: string }[];
    gaps: { finding: string; text: string; domain: string; evidence: string }[];
    claimsAwaiting?: { claim: string; evidenceNeeded: string }[];
    institutionalData: { ref: string; item: string; value: string; state: string }[];
    assessorObservation: string;
  }) {
    this.doc.addPage();
    const d = this.doc;
    let y = 46;

    // 1. Top Section Tracker & Dimension Title
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(7).font('Helvetica-Bold').text(`${dData.sectionNum} · DOMAIN RESULT`, 40, y);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(15).font('Times-Bold').text(`${dData.code} — ${dData.name}`, 40, y + 12);
    y += 34;

    // 2. 5 KPI Summary Boxes in a Horizontal Row
    const boxW = (515 - 4 * 6) / 5;
    const distStr = dData.distance === 0 ? '0' : dData.distance > 0 ? `+${dData.distance}` : `${dData.distance}`;
    const boxes = [
      { label: 'CURRENT MATURITY', val: `${dData.currentMaturity}`, sub: dData.currentLabel },
      { label: 'REQUIRED MATURITY', val: `${dData.requiredMaturity}`, sub: `${dData.requiredLabel} ·\ncontext-derived` },
      { label: 'DISTANCE', val: distStr, sub: 'required − current ·\ndiagnostic' },
      { label: 'DOMAIN SCORE', val: `${dData.score.toFixed(1)}`, sub: dData.scoreStatus },
      { label: 'CONFIDENCE', val: `${dData.evidenceConfidence}%`, sub: `coverage ${dData.evidenceCoverage}` },
    ];

    boxes.forEach((b, i) => {
      const bx = 40 + i * (boxW + 6);
      d.roundedRect(bx, y, boxW, 48, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(5.5).font('Helvetica-Bold').text(b.label, bx + 5, y + 5, { width: boxW - 10 });
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(14).font('Times-Bold').text(b.val, bx + 5, y + 15, { width: boxW - 10 });
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(6).font('Helvetica').text(b.sub, bx + 5, y + 30, { width: boxW - 10 });
    });
    y += 54;

    // 3. Metrics summary line
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica-Oblique').text(dData.metricsSummary, 40, y, { width: 515 });
    y += 12;

    // 4. Capability positions Table
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Helvetica-Bold').text('Capability positions & canonical metrics', 40, y);
    y += 10;

    d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text('CAPABILITY', 45, y + 3);
    d.text('SCORE', 240, y + 3);
    d.text('STATUS', 370, y + 3);
    d.text('EVIDENCE', 460, y + 3);
    y += 14;

    dData.capabilities.forEach((c) => {
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica').text(c.name, 45, y + 2, { width: 190 });

      const barW = 80;
      d.rect(240, y + 3, barW, 4).fill(ARUI_PALETTE.BORDER);
      const fillW = Math.max(0, Math.min(barW, (c.score / 100) * barW));
      d.rect(240, y + 3, fillW, 4).fill(c.score >= 70 ? ARUI_PALETTE.TEAL : ARUI_PALETTE.AMBER);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6).font('Helvetica').text(`${c.score} / 100`, 240, y + 9);

      d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text(c.status, 370, y + 3);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica-Bold').text(c.evidence, 465, y + 3);

      d.rect(40, y + 16, 515, 0.4).fill(ARUI_PALETTE.BORDER);
      y += 18;
    });
    y += 4;

    // 5. Strengths Table
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Helvetica-Bold').text('Strategic strengths', 40, y);
    y += 10;
    d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text('FINDING', 45, y + 3);
    d.text('DOMAINS', 380, y + 3);
    d.text('EVIDENCE', 450, y + 3);
    y += 14;

    dData.strengths.slice(0, 2).forEach((s) => {
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(s.finding, 45, y + 2, { width: 320 });
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(s.text, 45, y + 10, { width: 320 });
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(s.domain, 380, y + 3);
      d.fillColor(ARUI_PALETTE.EMERALD).fontSize(7).font('Helvetica-Bold').text(s.evidence, 450, y + 3);
      d.rect(40, y + 20, 515, 0.4).fill(ARUI_PALETTE.BORDER);
      y += 22;
    });
    y += 4;

    // 6. Gaps Table
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Helvetica-Bold').text('Identified gaps & priority risks', 40, y);
    y += 10;
    d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text('FINDING', 45, y + 3);
    d.text('DOMAINS', 380, y + 3);
    d.text('EVIDENCE', 450, y + 3);
    y += 14;

    dData.gaps.slice(0, 2).forEach((g) => {
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(g.finding, 45, y + 2, { width: 320 });
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(g.text, 45, y + 10, { width: 320 });
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(g.domain, 380, y + 3);
      d.fillColor(ARUI_PALETTE.AMBER).fontSize(7).font('Helvetica-Bold').text(g.evidence, 450, y + 3);
      d.rect(40, y + 20, 515, 0.4).fill(ARUI_PALETTE.BORDER);
      y += 22;
    });
    y += 4;

    // 7. Institutional Data Table
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Helvetica-Bold').text('Institutional data supplied', 40, y);
    y += 10;
    d.rect(40, y, 515, 12).fill(ARUI_PALETTE.LIGHT_BG);
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(6).font('Helvetica-Bold').text('REF', 45, y + 3);
    d.text('ITEM', 110, y + 3);
    d.text('VALUE', 380, y + 3);
    d.text('STATE', 450, y + 3);
    y += 14;

    dData.institutionalData.forEach((row) => {
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.5).font('Helvetica').text(row.ref, 45, y + 2);
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica').text(row.item, 110, y + 2, { width: 260 });
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7).font('Helvetica-Bold').text(row.value, 380, y + 2);
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(row.state, 450, y + 2);
      d.rect(40, y + 12, 515, 0.4).fill(ARUI_PALETTE.BORDER);
      y += 14;
    });
    y += 6;

    // 8. Assessor Observation
    // 8. Assessor Observation
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Helvetica-Bold').text('Assessor observation & qualitative finding', 40, y);
    y += 10;
    d.roundedRect(40, y, 515, 36, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 36).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(7).font('Helvetica').text(dData.assessorObservation, 48, y + 6, { width: 495, lineGap: 1.5 });
    y += 42;

    // 9. Upstream Enablers & Cross-Domain Dependencies
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(8.5).font('Helvetica-Bold').text('Cross-domain linkages & operational dependencies', 40, y);
    y += 10;
    const depW = (515 - 8) / 2;
    d.roundedRect(40, y, depW, 46, 3).fillAndStroke(ARUI_PALETTE.TEAL_LIGHT, ARUI_PALETTE.TEAL_BORDER);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text('UPSTREAM CATALYSTS & DATA FEEDS', 46, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(
      `Relies on executive AI strategy (D01), campus compute sovereignty (D05), and algorithmic governance (D02) to maintain institutional resilience.`,
      46, y + 15, { width: depW - 12, lineGap: 1.2 }
    );

    d.roundedRect(40 + depW + 8, y, depW, 46, 3).fillAndStroke(ARUI_PALETTE.AMBER_LIGHT, ARUI_PALETTE.AMBER_BORDER);
    d.fillColor(ARUI_PALETTE.AMBER).fontSize(6.5).font('Helvetica-Bold').text('DOWNSTREAM OUTCOME MULTIPLIERS', 40 + depW + 14, y + 5);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(
      `Directly dictates graduate workforce resilience (D08), curriculum agility, research impact (D04), and long-term institutional survivability (D11).`,
      40 + depW + 14, y + 15, { width: depW - 12, lineGap: 1.2 }
    );
    y += 52;

    // 10. 24-Month Transformation Target & Resource Allocation
    d.roundedRect(40, y, 515, 52, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 52).fill(ARUI_PALETTE.NAVY_COVER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('24-MONTH TRANSFORMATION TARGET & GOVERNANCE MILESTONES', 48, y + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
      `Strategic Horizon Target: Advance ${dData.code} from Level ${dData.currentMaturity} to Level ${Math.min(5, dData.currentMaturity + 1)} within 18 months.\n` +
      `Capital & Operational Allocation: Earmark sovereign compute credits, formalize academic AI literacy modules across all 14 faculties, and automate model compliance auditing in campus repositories.\n` +
      `Governance Oversight: Quarterly progress audits submitted to the Pro Vice-Chancellor (Digital Innovation) and reported biannually to Academic Council.`,
      48, y + 18, { width: 495, lineGap: 1.5 }
    );
  }

  // Draw Standard Sample Closing Page (Comprehensive Full-Page Assurance Dossier)
  drawSampleClosingPage(version: string = 'ARII v4.0') {
    this.doc.addPage();
    const d = this.doc;
    let y = 46;
    y = this.drawSectionTracker(
      'SAMPLE DOCUMENT NOTICE & METHODOLOGICAL GOVERNANCE',
      'End of Illustrative Institutional Report',
      'Important notice regarding the scope, data provenance, and illustrative nature of this demonstration report.',
      y
    );

    // 1. Executive Notice Box
    d.roundedRect(40, y, 515, 115, 4).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 4, 115).fill(ARUI_PALETTE.TEAL);

    let cy = y + 12;
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(11).font('Times-Bold').text('END OF ILLUSTRATIVE DEMONSTRATION DOSSIER', 56, cy);
    cy += 16;

    d.fillColor(ARUI_PALETTE.CHARCOAL)
      .fontSize(7.5)
      .font('Helvetica')
      .text(
        'This report demonstrates the structure, analytical depth and presentation of an ARII institutional assessment.\n\n' +
        'The institution, scores, evidence and findings shown are synthetic and illustrative.\n\n' +
        'A complete institutional report is generated from the institution\'s own assessment responses, evidence record, AI-assisted evidence analysis and verified score run. Because standard ARII evaluation does not require an assessor, do not imply mandatory human assessor approval.',
        56,
        cy,
        { width: 480, lineGap: 2 }
      );
    cy += 58;

    d.rect(56, cy, 480, 0.5).fill(ARUI_PALETTE.BORDER);
    cy += 7;

    d.fillColor(ARUI_PALETTE.TEAL).fontSize(8).font('Helvetica-Bold').text(`${version} · Institutional AI Resilience Index (ARII)`, 56, cy);
    d.fillColor(ARUI_PALETTE.MUTED).fontSize(7).font('Helvetica-Oblique').text('Illustrative Demonstration Only · Synthetic Assessment Data Model', 310, cy, { width: 226, align: 'right' });

    y += 125;

    // 2. 3-Column Methodological Architecture Grid
    const colW = (515 - 2 * 8) / 3;
    const pillars = [
      {
        title: 'DETERMINISTIC EVALUATION',
        sub: 'Scoring algorithms execute fixed deterministic rubric calculations across all 143 canonical metrics with zero commercial distortion.',
      },
      {
        title: 'EVIDENCE-BOUNDED CLAIMS',
        sub: 'Every capability score is bounded by audited evidence levels (E0–E4). No capability is credited without corroborated documentation.',
      },
      {
        title: 'LONGITUDINAL BENCHMARKING',
        sub: 'Designed for multi-cycle institutional benchmarking, strategic board governance, and measurable AI transformation tracking.',
      },
    ];

    pillars.forEach((p, pi) => {
      const px = 40 + pi * (colW + 8);
      d.roundedRect(px, y, colW, 72, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
      d.rect(px, y, colW, 3).fill(ARUI_PALETTE.NAVY_COVER);
      d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.8).font('Helvetica-Bold').text(p.title, px + 8, y + 8, { width: colW - 16 });
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(p.sub, px + 8, y + 20, { width: colW - 16, lineGap: 1.5 });
    });
    y += 80;

    // 3. Non-Ranking & Ethical Assurance Panel
    d.roundedRect(40, y, 515, 52, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 52).fill(ARUI_PALETTE.AMBER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('INDEPENDENT METHODOLOGICAL ASSURANCE & NON-RANKING COMMITMENT', 52, y + 6);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.5).font('Helvetica').text(
      'ARII is an institutional diagnostic capability system, not a commercial ranking or marketing league table. Assessments are strictly confidential to institutional leadership. No institutional data is shared, compared across non-consenting peers, or commercialized. Assessment fees never influence score, rank, verification or recognition.',
      52, y + 18, { width: 490, lineGap: 1.5 }
    );
    y += 60;

    // 4. Institutional Audit Provenance & Verification Stamp
    d.roundedRect(40, y, 515, 82, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 82).fill(ARUI_PALETTE.TEAL);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('TECHNICAL AUDIT PROVENANCE & RECORD VERIFICATION', 52, y + 6);

    const auditRows = [
      ['Metric Registry Version', 'ARII Canonical 143-Metric Taxonomy v4.0'],
      ['Scoring Engine Runtime', 'Deterministic Vector Engine · TypeScript Engine v2.1'],
      ['Corroboration Confidence', '89.0% (High · E3+ Audited Trails across all 11 Domains)'],
      ['Cryptographic Audit Hash', 'SHA256:f12a87c10b284e3bc59a1e80931cb9234e7239ba2e64ef0283a21dc4901f409'],
      ['Target Audience', 'Vice-Chancellor, Executive Board and Academic Council'],
      ['Demonstration Scope', 'Metropolitan Apex University · 2026 Academic Baseline (Synthetic Demonstration)'],
    ];

    let ay = y + 18;
    auditRows.forEach(([lbl, val]) => {
      d.fillColor(ARUI_PALETTE.MUTED).fontSize(6.2).font('Helvetica-Bold').text(lbl, 52, ay, { width: 150 });
      d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(6.2).font('Helvetica').text(val, 205, ay, { width: 340 });
      ay += 10;
    });
    y += 90;

    // 5. Assessor Governance & Institutional Attestation Seal
    d.roundedRect(40, y, 515, 78, 3).fillAndStroke(ARUI_PALETTE.LIGHT_BG, ARUI_PALETTE.BORDER);
    d.rect(40, y, 3, 78).fill(ARUI_PALETTE.NAVY_COVER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(7.5).font('Times-Bold').text('INSTITUTIONAL GOVERNANCE RATIFICATION & VERIFICATION SEAL', 52, y + 6);

    const sealW = (515 - 28) / 2;
    // Seal Column 1: Institutional Executive Sign-Off
    d.roundedRect(52, y + 18, sealW, 52, 2).fillAndStroke(ARUI_PALETTE.WHITE, ARUI_PALETTE.BORDER);
    d.fillColor(ARUI_PALETTE.NAVY_TEXT).fontSize(6.5).font('Helvetica-Bold').text('EXECUTIVE GOVERNING COUNCIL ATTESTATION', 58, y + 22);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(
      'Formally received and ratified by the Office of the Vice-Chancellor and Academic Council as the authoritative 2026 Institutional AI Resilience Baseline. Earmarked transformation priorities are committed into capital allocations.',
      58, y + 32, { width: sealW - 12, lineGap: 1.2 }
    );

    // Seal Column 2: Methodology Council Certification
    const seal2X = 52 + sealW + 8;
    d.roundedRect(seal2X, y + 18, sealW, 52, 2).fillAndStroke(ARUI_PALETTE.WHITE, ARUI_PALETTE.TEAL_BORDER);
    d.fillColor(ARUI_PALETTE.TEAL).fontSize(6.5).font('Helvetica-Bold').text('METHODOLOGY AUDIT & CRYPTOGRAPHIC SEAL', seal2X + 6, y + 22);
    d.fillColor(ARUI_PALETTE.CHARCOAL).fontSize(5.8).font('Helvetica').text(
      'Executed strictly under deterministic ARII v4.0 rules. Zero commercial sponsorship distortion. Artifacts independently corroborated under E3+ standards. Cryptographic chain verified.',
      seal2X + 6, y + 32, { width: sealW - 12, lineGap: 1.2 }
    );
  }

  drawBar(x: number, y: number, width: number, pct: number, fillCol: string = ARUI_PALETTE.TEAL) {
    const d = this.doc;
    d.roundedRect(x, y, width, 8, 4).fill(ARUI_PALETTE.BORDER);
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
