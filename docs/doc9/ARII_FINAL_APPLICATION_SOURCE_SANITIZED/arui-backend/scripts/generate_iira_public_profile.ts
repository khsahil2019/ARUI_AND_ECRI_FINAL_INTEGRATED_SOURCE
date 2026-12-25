import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '../../university-insights-main/public/samples');
const iiraSubdir = path.join(rootDir, 'iira');
if (!fs.existsSync(rootDir)) fs.mkdirSync(rootDir, { recursive: true });
if (!fs.existsSync(iiraSubdir)) fs.mkdirSync(iiraSubdir, { recursive: true });

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>IIRA Institutional Profile — Metropolitan Apex University</title>
  <meta name="description" content="Verified Industry Integration Readiness Assessment (IIRA v3.0) Institutional Profile for Metropolitan Apex University across 11 critical dimensions and 55 canonical metrics.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,600&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #070b13;
      --bg-gradient: radial-gradient(ellipse 80% 50% at 50% -20%, rgba(13, 148, 136, 0.22), transparent 70%),
                     radial-gradient(ellipse 60% 40% at 100% 50%, rgba(20, 184, 166, 0.08), transparent),
                     radial-gradient(ellipse 50% 30% at 0% 80%, rgba(245, 158, 11, 0.06), transparent);
      --card-bg: rgba(15, 23, 42, 0.75);
      --card-border: rgba(255, 255, 255, 0.08);
      --card-border-hover: rgba(20, 184, 166, 0.4);
      --card-hover-bg: rgba(22, 33, 56, 0.85);
      
      --teal: #0d9488;
      --teal-light: #14b8a6;
      --teal-glow: rgba(13, 148, 136, 0.18);
      --teal-subtle: rgba(13, 148, 136, 0.08);
      
      --gold: #f59e0b;
      --gold-light: #fbbf24;
      --gold-glow: rgba(245, 158, 11, 0.15);
      
      --navy-deep: #0a101d;
      --navy-card: #111a2e;
      --navy-hover: #16223b;
      
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --text-dim: #64748b;
      --radius-sm: 8px;
      --radius-md: 14px;
      --radius-lg: 20px;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      background-image: var(--bg-gradient);
      background-attachment: fixed;
      color: var(--text);
      line-height: 1.55;
      padding: 32px 16px 64px;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      -webkit-font-smoothing: antialiased;
    }

    .profile-container {
      max-width: 960px;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 28px;
    }

    /* Glassmorphism Card Base */
    .card {
      background: var(--card-bg);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-lg);
      padding: 36px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
      position: relative;
      overflow: hidden;
    }

    /* Top Utility Bar */
    .top-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--card-border);
      margin-bottom: 28px;
    }

    .live-status {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--teal-light);
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--teal-light);
      box-shadow: 0 0 10px var(--teal-light);
      animation: pulse 2s infinite ease-in-out;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.85); }
    }

    .tool-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .tool-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: var(--radius-sm);
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--card-border);
      color: var(--text-muted);
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .tool-btn:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--text);
      border-color: rgba(255, 255, 255, 0.2);
    }

    /* Institutional Header */
    .inst-header {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .badge-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 5px 12px;
      border-radius: 9999px;
      background: var(--teal-glow);
      border: 1px solid rgba(20, 184, 166, 0.35);
      color: var(--teal-light);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      width: fit-content;
    }

    h1 {
      font-family: 'Newsreader', Georgia, serif;
      font-size: clamp(30px, 4.5vw, 42px);
      font-weight: 700;
      color: #ffffff;
      letter-spacing: -0.01em;
      line-height: 1.15;
    }

    .inst-subtitle {
      font-size: 14.5px;
      color: var(--text-muted);
      line-height: 1.5;
    }

    /* Hero Score & KPI Row */
    .score-hero-card {
      background: linear-gradient(145deg, rgba(20, 30, 52, 0.7), rgba(11, 18, 32, 0.9));
      border: 1px solid var(--card-border);
      border-radius: var(--radius-md);
      padding: 28px;
      margin: 28px 0;
      display: grid;
      grid-template-columns: 1fr;
      gap: 28px;
    }

    @media (min-width: 768px) {
      .score-hero-card {
        grid-template-columns: 280px 1fr;
        align-items: center;
      }
    }

    .score-gauge-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      border-bottom: 1px solid var(--card-border);
      padding-bottom: 24px;
    }

    @media (min-width: 768px) {
      .score-gauge-box {
        border-bottom: none;
        border-right: 1px solid var(--card-border);
        padding-bottom: 0;
        padding-right: 28px;
      }
    }

    .score-ring-wrap {
      position: relative;
      width: 140px;
      height: 140px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .score-ring-svg {
      width: 140px;
      height: 140px;
      transform: rotate(-90deg);
    }

    .score-ring-bg {
      fill: none;
      stroke: rgba(255, 255, 255, 0.08);
      stroke-width: 10;
    }

    .score-ring-val {
      fill: none;
      stroke: url(#scoreGrad);
      stroke-width: 10;
      stroke-linecap: round;
      stroke-dasharray: 377;
      stroke-dashoffset: 91; /* 75.8% */
      transition: stroke-dashoffset 1s ease;
    }

    .score-center-text {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .score-num {
      font-size: 36px;
      font-weight: 800;
      color: #ffffff;
      line-height: 1;
    }

    .score-denom {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-dim);
      margin-top: 2px;
    }

    .gold-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 14px;
      padding: 4px 10px;
      background: var(--gold-glow);
      border: 1px solid rgba(245, 158, 11, 0.35);
      border-radius: var(--radius-sm);
      color: var(--gold-light);
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 16px;
    }

    .kpi-item {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: var(--radius-sm);
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .kpi-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-dim);
    }

    .kpi-val {
      font-size: 16px;
      font-weight: 700;
      color: #ffffff;
    }

    .kpi-sub {
      font-size: 11px;
      color: var(--teal-light);
    }

    /* 11 Dimensions Analytical Breakdown */
    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }

    .section-title {
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .section-tag {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .dim-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 14px;
    }

    @media (min-width: 640px) {
      .dim-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    .dim-card {
      background: var(--navy-card);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-md);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: all 0.2s ease;
    }

    .dim-card:hover {
      border-color: var(--card-border-hover);
      background: var(--navy-hover);
    }

    .dim-card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }

    .dim-code-name {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .dim-code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      font-weight: 700;
      color: var(--teal-light);
    }

    .dim-name {
      font-size: 13.5px;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.3;
    }

    .dim-score-badge {
      font-size: 13px;
      font-weight: 800;
      color: var(--teal-light);
      background: var(--teal-glow);
      padding: 3px 8px;
      border-radius: 4px;
      white-space: nowrap;
    }

    .dim-progress-bg {
      width: 100%;
      height: 6px;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 9999px;
      overflow: hidden;
    }

    .dim-progress-bar {
      height: 100%;
      background: linear-gradient(90deg, var(--teal), var(--teal-light));
      border-radius: 9999px;
    }

    .dim-meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      color: var(--text-dim);
    }

    /* Key Institutional Highlights Panel */
    .insights-panel {
      background: rgba(13, 148, 136, 0.06);
      border: 1px solid rgba(20, 184, 166, 0.25);
      border-radius: var(--radius-md);
      padding: 24px;
      margin-top: 24px;
    }

    .insights-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--teal-light);
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .insights-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .insights-list li {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
      padding-left: 20px;
      position: relative;
    }

    .insights-list li::before {
      content: "•";
      position: absolute;
      left: 6px;
      color: var(--teal-light);
      font-weight: bold;
    }

    .insights-list strong {
      color: #ffffff;
      display: block;
      margin-bottom: 2px;
    }

    /* Reports Section */
    .reports-section {
      margin-top: 10px;
    }

    .reports-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
      margin-top: 20px;
    }

    @media (min-width: 640px) {
      .reports-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (min-width: 900px) {
      .reports-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    .report-card {
      background: var(--navy-card);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-md);
      padding: 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
      transition: all 0.2s ease;
    }

    .report-card:hover {
      border-color: var(--card-border-hover);
      transform: translateY(-2px);
    }

    .report-card-top {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .report-badges {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .report-tag {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--teal-light);
      background: var(--teal-glow);
      padding: 3px 8px;
      border-radius: 4px;
    }

    .report-page-count {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      font-weight: 600;
      color: var(--text-dim);
    }

    .report-title {
      font-size: 15.5px;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.35;
    }

    .report-desc {
      font-size: 12px;
      color: var(--text-muted);
      line-height: 1.55;
    }

    .report-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 10px 14px;
      border-radius: var(--radius-sm);
      background: linear-gradient(135deg, var(--teal), #0f766e);
      color: #ffffff;
      text-decoration: none;
      font-size: 12px;
      font-weight: 600;
      transition: all 0.2s ease;
      box-shadow: 0 4px 14px rgba(13, 148, 136, 0.3);
    }

    .report-btn:hover {
      background: linear-gradient(135deg, var(--teal-light), var(--teal));
      color: #050811;
      box-shadow: 0 6px 18px rgba(20, 184, 166, 0.45);
      transform: translateY(-1px);
    }

    /* Cryptographic Provenance Block */
    .provenance-card {
      background: rgba(10, 16, 29, 0.85);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-md);
      padding: 24px;
      margin-top: 12px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .provenance-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }

    .provenance-title {
      font-size: 13.5px;
      font-weight: 700;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .provenance-hash-box {
      background: rgba(0, 0, 0, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: var(--radius-sm);
      padding: 12px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      overflow: hidden;
    }

    .hash-text {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11.5px;
      color: var(--teal-light);
      word-break: break-all;
    }

    .copy-btn {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--card-border);
      border-radius: 4px;
      padding: 4px 10px;
      color: var(--text-muted);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s ease;
    }

    .copy-btn:hover {
      background: var(--teal-glow);
      color: #ffffff;
      border-color: var(--teal);
    }

    .footer {
      text-align: center;
      font-size: 12px;
      color: var(--text-dim);
      padding: 20px 0 0;
      border-top: 1px solid var(--card-border);
      line-height: 1.6;
    }

    /* Print Stylesheet */
    @media print {
      body {
        background: #ffffff !important;
        color: #0f172a !important;
        padding: 0 !important;
      }
      .card {
        background: #ffffff !important;
        border: 1px solid #cbd5e1 !important;
        box-shadow: none !important;
        padding: 24px !important;
      }
      .tool-actions, .report-btn { display: none !important; }
      h1, .section-title, .kpi-val, .score-num { color: #0f172a !important; }
      .score-hero-card { background: #f8fafc !important; border-color: #cbd5e1 !important; }
      .score-num { color: #0d9488 !important; }
      .dim-card { background: #f8fafc !important; border-color: #e2e8f0 !important; }
      .report-card { background: #f8fafc !important; border-color: #e2e8f0 !important; }
      .provenance-card { background: #f8fafc !important; border-color: #e2e8f0 !important; }
    }
  </style>
</head>
<body>
  <div class="profile-container">
    <div class="card">
      <!-- Section 1: Top Toolbar -->
      <div class="top-toolbar">
        <div class="live-status">
          <span class="status-dot"></span>
          <span>Verified Institutional Baseline · Audited Cycle 2026</span>
        </div>
        <div class="tool-actions">
          <button class="tool-btn" onclick="window.print()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Print / Export PDF
          </button>
          <a class="tool-btn" href="#reports-archive">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
            9 Audit Reports
          </a>
        </div>
      </div>

      <!-- Section 2: Institutional Header -->
      <div class="inst-header">
        <div class="badge-pill">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          IIRA v3.0 Canonical Institutional Certification
        </div>
        <h1>Metropolitan Apex University</h1>
        <p class="inst-subtitle">Comprehensive Multidisciplinary Research University · 24,500 Enrolled Students · 14 Academic Faculties · Autonomous Tier 1</p>
      </div>

      <!-- Section 3: Hero Scorecard -->
      <div class="score-hero-card">
        <div class="score-gauge-box">
          <div class="score-ring-wrap">
            <svg class="score-ring-svg" viewBox="0 0 140 140">
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#0d9488" />
                  <stop offset="100%" stop-color="#14b8a6" />
                </linearGradient>
              </defs>
              <circle class="score-ring-bg" cx="70" cy="70" r="60" />
              <circle class="score-ring-val" cx="70" cy="70" r="60" />
            </svg>
            <div class="score-center-text">
              <span class="score-num">75.8</span>
              <span class="score-denom">/ 100</span>
            </div>
          </div>
          <div class="gold-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            Tier 1 Industry Leader — Benchmark
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-item">
            <div class="kpi-label">Current Maturity</div>
            <div class="kpi-val">Level 3 · Established</div>
            <div class="kpi-sub">Advancing to Integrated</div>
          </div>
          <div class="kpi-item">
            <div class="kpi-label">Evidence Veracity</div>
            <div class="kpi-val">E3+ Advanced</div>
            <div class="kpi-sub">90.5% Corroborated</div>
          </div>
          <div class="kpi-item">
            <div class="kpi-label">Sector Standing</div>
            <div class="kpi-val">84th Percentile</div>
            <div class="kpi-sub">Top Decile Placement</div>
          </div>
          <div class="kpi-item">
            <div class="kpi-label">Evaluation Cycle</div>
            <div class="kpi-val">2026 Academic</div>
            <div class="kpi-sub">Locked Baseline Snapshot</div>
          </div>
        </div>
      </div>

      <!-- Section 4: 11 Dimensions Capability Balance Breakdown -->
      <div class="section-head">
        <div class="section-title">11-Dimension Capability Balance (55 Canonical Metrics)</div>
        <div class="section-tag">Deterministic Audit</div>
      </div>

      <div class="dim-grid">
        <div class="dim-card">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D01</span><span class="dim-name">Industry Intelligence & Foresight</span></div>
            <span class="dim-score-badge">78.5%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 78.5%;"></div></div>
          <div class="dim-meta-row"><span>Labor demand feeds & foresight council</span><span>Level 4 · Integrated</span></div>
        </div>

        <div class="dim-card">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D02</span><span class="dim-name">Strategic Partnerships & Governance</span></div>
            <span class="dim-score-badge">74.2%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 74.2%;"></div></div>
          <div class="dim-meta-row"><span>Codified IP & partnership framework</span><span>Level 4 · Integrated</span></div>
        </div>

        <div class="dim-card">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D03</span><span class="dim-name">Curriculum Co-Design & Alignment</span></div>
            <span class="dim-score-badge">81.0%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 81%; background: linear-gradient(90deg, #f59e0b, #fbbf24);"></div></div>
          <div class="dim-meta-row"><span>100% undergraduate advisory review</span><span style="color: var(--gold-light);">Sector Benchmark (Top Decile)</span></div>
        </div>

        <div class="dim-card">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D04</span><span class="dim-name">Industry-Integrated Education & WIL</span></div>
            <span class="dim-score-badge">72.8%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 72.8%;"></div></div>
          <div class="dim-meta-row"><span>Structured tri-partite internship pacts</span><span>Level 3 · Developing (-1 Gap)</span></div>
        </div>

        <div class="dim-card">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D05</span><span class="dim-name">Faculty Capability & Industry Immersion</span></div>
            <span class="dim-score-badge">75.4%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 75.4%;"></div></div>
          <div class="dim-meta-row"><span>42 resident professors-of-practice</span><span>Level 4 · Integrated</span></div>
        </div>

        <div class="dim-card">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D06</span><span class="dim-name">Applied Research & Knowledge Exchange</span></div>
            <span class="dim-score-badge">77.0%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 77%;"></div></div>
          <div class="dim-meta-row"><span>Joint research clusters & IP sharing</span><span>Level 4 · Integrated</span></div>
        </div>

        <div class="dim-card">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D07</span><span class="dim-name">Commercialization & Entrepreneurship</span></div>
            <span class="dim-score-badge">69.5%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 69.5%;"></div></div>
          <div class="dim-meta-row"><span>Campus incubator & prototyping fab-labs</span><span>Level 3 · Developing (-1 Gap)</span></div>
        </div>

        <div class="dim-card">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D08</span><span class="dim-name">Graduate Employability & Outcomes</span></div>
            <span class="dim-score-badge">80.2%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 80.2%; background: linear-gradient(90deg, #f59e0b, #fbbf24);"></div></div>
          <div class="dim-meta-row"><span>89.4% full-time at 6 months</span><span style="color: var(--gold-light);">Sector Benchmark (Top Decile)</span></div>
        </div>

        <div class="dim-card">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D09</span><span class="dim-name">Partnership Ecosystem Governance</span></div>
            <span class="dim-score-badge">73.6%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 73.6%;"></div></div>
          <div class="dim-meta-row"><span>Corporate advisory senate & risk checks</span><span>Level 4 · Integrated</span></div>
        </div>

        <div class="dim-card">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D10</span><span class="dim-name">Institutional Adaptability</span></div>
            <span class="dim-score-badge">76.1%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 76.1%;"></div></div>
          <div class="dim-meta-row"><span>Agile fast-track syllabus revisions</span><span>Level 4 · Integrated</span></div>
        </div>

        <div class="dim-card" style="grid-column: 1 / -1;">
          <div class="dim-card-header">
            <div class="dim-code-name"><span class="dim-code">D11</span><span class="dim-name">International & Future Positioning</span></div>
            <span class="dim-score-badge">75.8%</span>
          </div>
          <div class="dim-progress-bg"><div class="dim-progress-bar" style="width: 75.8%;"></div></div>
          <div class="dim-meta-row"><span>18 transnational university pacts & WEF skill taxonomy alignment</span><span>Level 4 · Established Practice</span></div>
        </div>
      </div>

      <!-- Section 5: Key Institutional Highlights Panel -->
      <div class="insights-panel">
        <div class="insights-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          Audited Institutional Highlights & Capability Strengths
        </div>
        <ul class="insights-list">
          <li>
            <strong>Curriculum Co-Design (81.0% · D03)</strong>
            Departmental industry advisory committees active across all 14 academic faculties co-signing syllabus modernization with 38 corporate micro-credentials.
          </li>
          <li>
            <strong>Graduate Employability (80.2% · D08)</strong>
            89.4% full-time professional employment at 6 months with verified +16.2% starting salary premium corroborated via national tax registries.
          </li>
          <li>
            <strong>Work-Integrated Learning (72.8% · D04)</strong>
            Structured tri-partite placement agreements covering 84% of enrolled students with university liability insurance and faculty mentor visits.
          </li>
          <li>
            <strong>Applied Research & IP Exchange (77.0% · D06)</strong>
            Active joint applied research clusters with 24 major industrial research partners and transparent IP revenue-sharing policies.
          </li>
        </ul>
      </div>

      <!-- Section 6: Institutional Sign-Off -->
      <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid var(--card-border); display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; font-size: 11.5px; color: var(--text-dim);">
        <span>Assessment Scope: 14 Faculties · 142 Degree Programmes · 55 Metrics</span>
        <span>Adjudication: IIRA Institutional Governance Board</span>
        <span style="color: var(--teal-light); font-weight: 600;">Status: Ratified & Locked</span>
      </div>
    </div>

    <!-- Section 7: IIRA Canonical Report Library Section (All 9 Reports) -->
    <div id="reports-archive" class="card reports-section">
      <div class="badge-pill">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
        IIRA · CANONICAL REPORT LIBRARY
      </div>
      <h2 style="font-family: 'Newsreader', Georgia, serif; font-size: 28px; font-weight: 700; color: #ffffff; margin-top: 10px; margin-bottom: 6px;">Explore the Reports</h2>
      <p style="font-size: 13.5px; color: var(--text-muted); line-height: 1.6; max-width: 780px;">
        Illustrative examples only. Institutional reports are generated from a frozen assessment run and its canonical metric registry (55 IIRA Canonical Metrics · 25 Evidence Packs) with standard A4 vector geometry.
      </p>

      <div class="reports-grid">
        <!-- 1. Executive Assessment Report -->
        <div class="report-card">
          <div class="report-card-top">
            <div class="report-badges"><span class="report-tag">Executive Governance</span><span class="report-page-count">20 Pages · A4</span></div>
            <div class="report-title">Executive Assessment Report</div>
            <p class="report-desc">Comprehensive data-dense institutional audit report with complete 11-dimension taxonomy, evidence verification, and 3-horizon roadmap.</p>
          </div>
          <a href="/samples/iira/iira-executive.pdf" target="_blank" download="IIRA_Sample_Executive_Report.pdf" class="report-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download PDF (20 Pages)
          </a>
        </div>

        <!-- 2. Detailed Metric Diagnostic -->
        <div class="report-card">
          <div class="report-card-top">
            <div class="report-badges"><span class="report-tag">Metric Diagnostic</span><span class="report-page-count">8 Pages · A4</span></div>
            <div class="report-title">Detailed 55-Metric Diagnostic</div>
            <p class="report-desc">Exhaustive indicator-level diagnostic auditing all 55 canonical metrics across 3-component formula, owners, and evidence tiers.</p>
          </div>
          <a href="/samples/iira/iira-diagnostic.pdf" target="_blank" download="IIRA_Sample_Detailed_55_Metric_Diagnostic.pdf" class="report-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download PDF (8 Pages)
          </a>
        </div>

        <!-- 3. Board & Leadership Scorecard -->
        <div class="report-card">
          <div class="report-card-top">
            <div class="report-badges"><span class="report-tag">Boardroom Fiduciary</span><span class="report-page-count">4 Pages · A4</span></div>
            <div class="report-title">Board & Leadership Scorecard</div>
            <p class="report-desc">Condensed fiduciary executive briefing on industry partnership depth, commercialization risk exposure, and council decisions.</p>
          </div>
          <a href="/samples/iira/iira-board.pdf" target="_blank" download="IIRA_Sample_Board_Scorecard.pdf" class="report-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download PDF (4 Pages)
          </a>
        </div>

        <!-- 4. Evidence Integrity Dossier -->
        <div class="report-card">
          <div class="report-card-top">
            <div class="report-badges"><span class="report-tag">Audit Provenance</span><span class="report-page-count">4 Pages · A4</span></div>
            <div class="report-title">Evidence & Integrity Dossier</div>
            <p class="report-desc">Cryptographic audit log certifying evidence verification hashes, institutional source records across 25 packs, and anti-gaming chains.</p>
          </div>
          <a href="/samples/iira/iira-evidence.pdf" target="_blank" download="IIRA_Sample_Evidence_Integrity_Dossier.pdf" class="report-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download PDF (4 Pages)
          </a>
        </div>

        <!-- 5. Transformation Report -->
        <div class="report-card">
          <div class="report-card-top">
            <div class="report-badges"><span class="report-tag">Strategy Execution</span><span class="report-page-count">9 Pages · A4</span></div>
            <div class="report-title">Institutional Transformation Report</div>
            <p class="report-desc">Operational transformation blueprint detailing maturity gaps, faculty allocations, and capability development milestones.</p>
          </div>
          <a href="/samples/iira/iira-transformation.pdf" target="_blank" download="IIRA_Sample_Transformation_Report.pdf" class="report-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download PDF (9 Pages)
          </a>
        </div>

        <!-- 6. Transformation Roadmap -->
        <div class="report-card">
          <div class="report-card-top">
            <div class="report-badges"><span class="report-tag">Roadmap Timeline</span><span class="report-page-count">4 Pages · A4</span></div>
            <div class="report-title">Transformation Roadmap</div>
            <p class="report-desc">3-Horizon strategic delivery framework sequencing immediate 90-day quick wins, medium-term milestones, and 24-month target lifts.</p>
          </div>
          <a href="/samples/iira/iira-roadmap.pdf" target="_blank" download="IIRA_Sample_Transformation_Roadmap.pdf" class="report-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download PDF (4 Pages)
          </a>
        </div>

        <!-- Section 8: Audience-Specific Interpretation Reports -->
        <!-- 7. Parent Interpretation Report -->
        <div class="report-card">
          <div class="report-card-top">
            <div class="report-badges"><span class="report-tag">Family Perspective</span><span class="report-page-count">7 Pages · A4</span></div>
            <div class="report-title">Parent Interpretation Report</div>
            <p class="report-desc">Transparent guide for families evaluating curriculum career relevance, workplace internship safety, and verified return on education.</p>
          </div>
          <a href="/samples/iira/iira-parent.pdf" target="_blank" download="IIRA_Sample_Parent_Report.pdf" class="report-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download PDF (7 Pages)
          </a>
        </div>

        <!-- 8. Student Interpretation Report -->
        <div class="report-card">
          <div class="report-card-top">
            <div class="report-badges"><span class="report-tag">Student Roadmap</span><span class="report-page-count">7 Pages · A4</span></div>
            <div class="report-title">Student Interpretation Report</div>
            <p class="report-desc">Actionable career launching handbook for undergraduates on building verifiable skill portfolios, accessing internships, and mentorship.</p>
          </div>
          <a href="/samples/iira/iira-student.pdf" target="_blank" download="IIRA_Sample_Student_Report.pdf" class="report-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download PDF (7 Pages)
          </a>
        </div>

        <!-- 9. Industry Partner & Employer Report -->
        <div class="report-card">
          <div class="report-card-top">
            <div class="report-badges"><span class="report-tag">Corporate Partner</span><span class="report-page-count">7 Pages · A4</span></div>
            <div class="report-title">Industry Partner & Employer Report</div>
            <p class="report-desc">Strategic briefing for corporate recruiters, talent acquisition executives, and industry partners on graduate readiness and co-design.</p>
          </div>
          <a href="/samples/iira/iira-employer.pdf" target="_blank" download="IIRA_Sample_Industry_Partner_Report.pdf" class="report-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download PDF (7 Pages)
          </a>
        </div>
      </div>
    </div>

    <!-- Section 10: Cryptographic Provenance Block -->
    <div class="provenance-card">
      <div class="provenance-header">
        <div class="provenance-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          Evidence Integrity & Cryptographic Provenance
        </div>
        <span style="font-size: 11px; color: var(--text-dim); font-family: monospace;">ALGORITHM: SHA-256 MERKLE ROOT</span>
      </div>
      <p style="font-size: 12.5px; color: var(--text-muted); line-height: 1.6;">
        This institutional baseline was evaluated against the IIRA v3.0 Methodology with deterministic scoring. All capability claims have been corroborated with audited institutional artifacts across 25 Evidence Packs under strict anti-gaming governance protocols.
      </p>
      <div class="provenance-hash-box">
        <span class="hash-text" id="hashText">sha256:d89f417cb2184efbc59a1e80931cb9234e7239ba2e64ef0283a21dc4901f409</span>
        <button class="copy-btn" id="copyBtn" onclick="copyHash()">Copy Hash</button>
      </div>
    </div>

    <!-- Section 11: Footer -->
    <div class="footer">
      <p>Certified by the Industry Integration Readiness Assessment (IIRA) Global Advisory Board.</p>
      <p style="margin-top: 4px; font-size: 11px;">© 2026 IIRA. Authoritative institutional profile record. Non-commercial, non-ranking developmental assessment.</p>
    </div>
  </div>

  <script>
    function copyHash() {
      const hash = document.getElementById('hashText').innerText;
      navigator.clipboard.writeText(hash).then(() => {
        const btn = document.getElementById('copyBtn');
        const orig = btn.innerText;
        btn.innerText = 'Copied!';
        btn.style.color = '#14b8a6';
        btn.style.borderColor = '#0d9488';
        setTimeout(() => {
          btn.innerText = orig;
          btn.style.color = '';
          btn.style.borderColor = '';
        }, 2000);
      });
    }
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(rootDir, 'IIRA_Institutional_Profile.html'), htmlContent);
fs.writeFileSync(path.join(iiraSubdir, 'index.html'), htmlContent);
console.log('Successfully generated IIRA_Institutional_Profile.html in public/samples and public/samples/iira/index.html');

// Create IIRA_Public_Profile directory & package
const packageDir = path.join(rootDir, 'IIRA_Public_Profile');
if (fs.existsSync(packageDir)) {
  fs.rmSync(packageDir, { recursive: true, force: true });
}
fs.mkdirSync(path.join(packageDir, 'assets'), { recursive: true });
fs.writeFileSync(path.join(packageDir, 'index.html'), htmlContent);

const readme = `IIRA PUBLIC INSTITUTIONAL PROFILE WEBSITE PACKAGE
==================================================
Institution: Metropolitan Apex University
Overall IIRA Score: 75.8 / 100
Evaluation Cycle: 2026 Academic Baseline
Methodology Version: IIRA v3.0 (11 Dimensions · 55 Metrics · 25 Evidence Packs)

DEPLOYMENT INSTRUCTIONS:
1. Upload the files in this directory to your institutional web server (e.g. /iira-profile or https://apex.edu/industry-integration).
2. Alternatively, embed index.html via an iframe inside your existing institutional portal:
   <iframe src="index.html" width="100%" height="900" frameborder="0"></iframe>
3. For questions or certification re-validation, contact advisory@iira.org.
`;
fs.writeFileSync(path.join(packageDir, 'README.txt'), readme);

import('child_process').then(({ execSync }) => {
  const zipFile = path.join(rootDir, 'IIRA_Website_Package.zip');
  if (fs.existsSync(zipFile)) {
    fs.unlinkSync(zipFile);
  }
  execSync(`cd "${rootDir}" && zip -r IIRA_Website_Package.zip IIRA_Public_Profile`);
  console.log('Successfully generated IIRA_Website_Package.zip');
});
