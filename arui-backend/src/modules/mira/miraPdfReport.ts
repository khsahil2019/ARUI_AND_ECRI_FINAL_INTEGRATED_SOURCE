import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import type { MiraPublicProfilePayload } from './miraPublicProfile.js';

export interface MiraReportPdfData extends MiraPublicProfilePayload {
  reportCode: string;
  generatedAt: string;
  exceptionCount: number;
  unavailableCount: number;
  engineBreakdowns: Array<{
    engineCode: string;
    engineName: string;
    overallScore: number | null;
    assessedDomainsCount: number;
    evidenceConfidence: string;
    dimensions: Array<{
      code: string;
      name: string;
      score: number | null;
      assessedMetricsCount: number;
      totalMetricsCount: number;
    }>;
  }>;
  disclosedGaps: string[];
}

function drawHorizontalBarChart(
  doc: PDFKit.PDFDocument,
  title: string,
  items: Array<{ label: string; value: number }>,
  x: number,
  y: number,
  width: number
): number {
  doc.font('Helvetica-Bold').fontSize(10.5).fillColor('#0f172a').text(title, x, y);
  let curY = y + 18;
  const labelW = 210;
  const barMaxW = Math.max(120, width - labelW - 55);

  for (const item of items) {
    if (curY > doc.page.height - 85) {
      doc.addPage();
      curY = 58;
    }
    const clamped = Math.max(0, Math.min(100, item.value));
    const fillW = (clamped / 100) * barMaxW;

    doc.font('Helvetica').fontSize(8.5).fillColor('#334155').text(item.label.slice(0, 44), x, curY + 2, {
      width: labelW - 8,
      ellipsis: true,
    });

    doc.save();
    doc.roundedRect(x + labelW, curY + 1, barMaxW, 11, 3).fill('#e2e8f0');
    doc.roundedRect(x + labelW, curY + 1, Math.max(3, fillW), 11, 3).fill(clamped >= 70 ? '#0f4c5c' : clamped >= 45 ? '#2b6cb0' : '#b45309');
    doc.restore();

    doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#0f172a').text(`${clamped.toFixed(1)}%`, x + labelW + barMaxW + 8, curY + 2, {
      width: 45,
      align: 'right',
    });
    curY += 19;
  }
  return curY + 8;
}

export async function generateMiraComprehensivePdf(data: MiraReportPdfData, outPath: string): Promise<{ pageCount: number }> {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 58, bottom: 54, left: 48, right: 48 },
      bufferPages: true,
      info: {
        Title: `${data.institution.name} — MIRA Institutional Assessment Report`,
        Author: 'MIRA Institutional Intelligence Platform',
        Subject: `Cycle ${data.cycle.cycleCode} Comprehensive Multi-Engine Report`,
      },
    });

    const stream = fs.createWriteStream(outPath);
    doc.pipe(stream);

    const pageW = doc.page.width - 96;
    const ensureSpace = (needed: number) => {
      if (doc.y + needed > doc.page.height - 64) doc.addPage();
    };

    // Cover Page
    doc.rect(0, 0, doc.page.width, 130).fill('#0f172a');
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#5eead4').text('MIRA INSTITUTIONAL ASSESSMENT & TRANSFORMATION PLATFORM', 48, 38);
    doc.font('Helvetica-Bold').fontSize(22).fillColor('#ffffff').text('Comprehensive Multi-Engine Assessment Report', 48, 60, { width: pageW });
    doc.font('Helvetica').fontSize(10).fillColor('#cbd5e1').text(`Report Code: ${data.reportCode} · Generated ${new Date(data.generatedAt).toUTCString()}`, 48, 96);

    doc.y = 160;
    doc.font('Helvetica-Bold').fontSize(18).fillColor('#0f172a').text(data.institution.name);
    doc.moveDown(0.3);
    doc.font('Helvetica').fontSize(10.5).fillColor('#475569').text(
      `Institution ID: ${data.institution.institutionCode}  |  Type: ${data.institution.institutionType}  |  Location: ${data.institution.location}`
    );
    doc.text(`Cycle: ${data.cycle.cycleCode} (${data.cycle.quarterStage.replace(/_/g, ' ')})  |  Snapshot Hash: ${data.cycle.snapshotHash.slice(0, 18)}`);

    doc.moveDown(1.2);
    // KPI summary strip
    const kpiBoxW = (pageW - 24) / 4;
    const kpis = [
      { label: 'Composite Score', val: data.overallSummary.averageScore !== null ? `${data.overallSummary.averageScore.toFixed(1)}/100` : 'Recorded' },
      { label: 'Provisioned Engines', val: `${data.engineCards.length}` },
      { label: 'Response Completion', val: `${data.overallSummary.responseCompletionPct.toFixed(0)}%` },
      { label: 'Verified Evidence', val: `${data.overallSummary.evidenceCoveragePct.toFixed(0)}%` },
    ];
    const kpiY = doc.y;
    kpis.forEach((k, idx) => {
      const bx = 48 + idx * (kpiBoxW + 8);
      doc.roundedRect(bx, kpiY, kpiBoxW, 54, 6).fillAndStroke('#f8fafc', '#cbd5e1');
      doc.font('Helvetica').fontSize(8).fillColor('#64748b').text(k.label.toUpperCase(), bx + 10, kpiY + 10, { width: kpiBoxW - 20 });
      doc.font('Helvetica-Bold').fontSize(14).fillColor('#0f172a').text(k.val, bx + 10, kpiY + 26, { width: kpiBoxW - 20 });
    });
    doc.y = kpiY + 72;

    // Executive Summary & Distinction of Completion vs Evidence Coverage vs Assessed Score
    doc.font('Helvetica-Bold').fontSize(13).fillColor('#0f4c5c').text('1. Executive Summary & Integrity Posture');
    doc.moveDown(0.35);
    doc.font('Helvetica').fontSize(10).fillColor('#1e293b').text(
      `This report presents the verified assessment results for ${data.institution.name} across ${data.engineCards.length} MIRA engine(s). ` +
      `Response completion (${data.overallSummary.responseCompletionPct.toFixed(0)}%) is reported separately from verified documentary evidence coverage (${data.overallSummary.evidenceCoveragePct.toFixed(0)}%) and assessed performance. ` +
      `Items marked "Declared Not Available" (${data.unavailableCount}) completed departmental responsibility tracking without contributing artificial evidence credit. ` +
      `Automated extraction surfaced ${data.exceptionCount} exception flag(s) requiring verification attention.`,
      { width: pageW, align: 'left' }
    );

    // Selected Engine Overview Table
    doc.moveDown(0.9);
    doc.font('Helvetica-Bold').fontSize(13).fillColor('#0f4c5c').text('2. Selected-Engine Overview');
    doc.moveDown(0.4);
    for (const card of data.engineCards) {
      ensureSpace(64);
      const cy = doc.y;
      doc.roundedRect(48, cy, pageW, 56, 5).fillAndStroke('#ffffff', '#e2e8f0');
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#0f172a').text(`${card.engineCode} — ${card.engineName}`, 60, cy + 10, { width: pageW - 140 });
      doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f4c5c').text(
        card.score !== null ? `${card.score.toFixed(1)} / 100` : 'Unscored',
        48 + pageW - 110,
        cy + 10,
        { width: 98, align: 'right' }
      );
      doc.font('Helvetica').fontSize(9).fillColor('#475569').text(
        `Band: ${card.maturityBand} | Evidence: ${card.evidenceCoveragePct.toFixed(0)}% | Confidence: ${card.confidenceLabel} — ${card.meaning}`,
        60,
        cy + 28,
        { width: pageW - 24 }
      );
      doc.y = cy + 64;
    }

    // Engine-by-Engine Dimension Analysis & Chart
    for (const eb of data.engineBreakdowns) {
      doc.addPage();
      doc.font('Helvetica-Bold').fontSize(14).fillColor('#0f172a').text(`3. Engine Analysis: ${eb.engineCode} — ${eb.engineName}`);
      doc.moveDown(0.2);
      doc.font('Helvetica').fontSize(9.5).fillColor('#475569').text(
        `Overall Score: ${eb.overallScore !== null ? `${eb.overallScore.toFixed(1)} / 100` : 'Baseline pending'} | Assessed Dimensions: ${eb.assessedDomainsCount} | Evidence Confidence: ${eb.evidenceConfidence}`
      );
      doc.moveDown(0.6);

      const chartItems = eb.dimensions
        .filter((d) => d.score !== null)
        .map((d) => ({ label: `${d.code} ${d.name}`, value: Number(d.score) }));

      if (chartItems.length > 0) {
        doc.y = drawHorizontalBarChart(doc, `${eb.engineCode} Dimension Performance (% Maturity, 0–100)`, chartItems, 48, doc.y, pageW);
      } else {
        doc.font('Helvetica-Oblique').fontSize(9.5).fillColor('#64748b').text('No scored dimension chart emitted because underlying metric data is not yet complete.');
      }

      doc.moveDown(0.5);
      for (const dim of eb.dimensions) {
        ensureSpace(24);
        doc.font('Helvetica-Bold').fontSize(9).fillColor('#0f172a').text(
          `${dim.code}: ${dim.name} — ${dim.score !== null ? `${dim.score.toFixed(1)}/100` : 'Unscored'} (${dim.assessedMetricsCount}/${dim.totalMetricsCount} metrics)`,
          48,
          doc.y,
          { width: pageW }
        );
        doc.moveDown(0.25);
      }
    }

    // Strengths, Priorities, Limitations & Quarterly Timeline
    doc.addPage();
    doc.font('Helvetica-Bold').fontSize(13).fillColor('#0f4c5c').text('4. Strengths, Improvement Priorities & Quarterly Movement');
    doc.moveDown(0.4);

    doc.font('Helvetica-Bold').fontSize(11).fillColor('#0f172a').text('Evidence-Supported Strengths');
    doc.moveDown(0.2);
    for (const s of data.strengths.length ? data.strengths : [{ engine: 'MIRA', area: 'Structured cross-unit role ownership initiated', evidenceCount: 0 }]) {
      ensureSpace(18);
      doc.font('Helvetica').fontSize(9.5).fillColor('#334155').text(`• [${s.engine}] ${s.area} (${s.evidenceCount} evidence links)`);
    }

    doc.moveDown(0.7);
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#0f172a').text('Priority Improvement Roadmap');
    doc.moveDown(0.2);
    for (const p of data.improvementPriorities.length ? data.improvementPriorities : [{ engine: 'MIRA', priority: 'Close evidence gaps on remaining obligations', statusNote: 'Planned priority' }]) {
      ensureSpace(18);
      doc.font('Helvetica').fontSize(9.5).fillColor('#334155').text(`• [${p.engine}] ${p.priority} (${p.statusNote})`);
    }

    doc.moveDown(0.7);
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#0f172a').text('Quarterly Progress & Methodology Limitations');
    doc.moveDown(0.2);
    for (const q of data.quarterlyTimeline) {
      ensureSpace(18);
      doc.font('Helvetica').fontSize(9).fillColor('#334155').text(`• ${q.quarterStage} (${q.cycleCode}): ${q.averageScore !== null ? `${q.averageScore.toFixed(1)}/100` : 'Recorded'} — ${q.summary}`);
    }
    doc.moveDown(0.4);
    for (const lim of data.limitations) {
      ensureSpace(16);
      doc.font('Helvetica').fontSize(8.5).fillColor('#64748b').text(`Note: ${lim}`);
    }
    if (data.disclosedGaps.length > 0) {
      doc.moveDown(0.4);
      doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#9a3412').text('Institutional Closure Disclosures:');
      for (const g of data.disclosedGaps) {
        doc.font('Helvetica').fontSize(8.5).fillColor('#7c2d12').text(`• ${g}`);
      }
    }

    // Add consistent header & page footer across all buffered pages
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      if (i > 0) {
        doc.font('Helvetica').fontSize(8).fillColor('#64748b').text(
          `${data.institution.name} (${data.institution.institutionCode}) · ${data.cycle.cycleCode}`,
          48,
          24,
          { width: pageW / 2 }
        );
        doc.font('Helvetica').fontSize(8).fillColor('#64748b').text(
          `MIRA Report ${data.reportCode}`,
          48 + pageW / 2,
          24,
          { width: pageW / 2, align: 'right' }
        );
      }
      doc.font('Helvetica').fontSize(8).fillColor('#94a3b8').text(
        `Confidential Institutional Assessment · Page ${i + 1} of ${range.count}`,
        48,
        doc.page.height - 34,
        { width: pageW, align: 'center' }
      );
    }

    doc.end();
    stream.on('finish', () => resolve({ pageCount: range.count }));
    stream.on('error', reject);
  });
}
