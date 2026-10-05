import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';

const root = path.resolve(process.cwd(), '../university-insights-main/public/samples');
fs.mkdirSync(root, {recursive:true});
const dimensions = JSON.parse(fs.readFileSync(path.resolve(process.cwd(),'src/methodology/registry/domains.json'),'utf8'));
const scores = {D01:76.4,D02:73.8,D03:79.6,D04:71.2,D05:75.4,D06:77.1,D07:80.3,D08:68.9,D09:74.6,D10:72.5,D11:78.2};
const metricCount=143;
const meta={institution:'Metropolitan Apex University', subtitle:'Illustrative Demonstration Institution', version:'ARUI v4.0', score:75.8, assessmentId:'ARUI-DEMO-2026-001'};

function header(doc,title,kicker){
  doc.fillColor('#0b1f3a').rect(0,0,612,88).fill();
  doc.fillColor('#ffffff').fontSize(9).font('Helvetica-Bold').text('MIRA · ARUI',40,24);
  doc.fontSize(18).text(title,40,44);
  doc.fillColor('#0f766e').rect(0,88,612,4).fill();
  doc.fillColor('#64748b').fontSize(8).font('Helvetica').text(kicker,40,104);
}
function footer(doc,page){ doc.fillColor('#94a3b8').fontSize(7).text(`ARUI v4.0 · Synthetic / Illustrative · Page ${page}`,40,760,{width:532,align:'right'}); }
function titleBlock(doc, title, text, y=145){ doc.fillColor('#0b1f3a').fontSize(20).font('Helvetica-Bold').text(title,40,y); doc.fillColor('#334155').fontSize(9).font('Helvetica').text(text,40,y+30,{width:525,lineGap:3}); return y+70; }
function bar(doc,x,y,w,val){ doc.roundedRect(x,y,w,10,5).fill('#e2e8f0'); doc.roundedRect(x,y,w*val/100,10,5).fill('#0f766e'); }
function writePdf(file, pages){ const doc=new PDFDocument({size:'A4',margin:40}); const out=fs.createWriteStream(path.join(root,file)); doc.pipe(out); pages(doc); doc.end(); }

writePdf('ARUI_Sample_Executive_Intelligence_Report.pdf',(d)=>{
  header(d,'Executive Intelligence Report','WHERE DOES THE INSTITUTION STAND?');
  d.fillColor('#0b1f3a').fontSize(30).font('Helvetica-Bold').text(meta.institution,40,145);
  d.fillColor('#64748b').fontSize(10).text(meta.subtitle,40,182);
  d.fillColor('#0f766e').fontSize(46).font('Helvetica-Bold').text('75.8',40,235); d.fillColor('#64748b').fontSize(12).text('/ 100',112,260);
  d.fillColor('#0b1f3a').fontSize(12).text('Integrated & Scaling · Level 4',40,300);
  d.fillColor('#334155').fontSize(9).text('11 domains · 143 canonical metrics · evidence-intelligent assessment architecture',40,325);
  footer(d,1); d.addPage(); header(d,'Executive Intelligence','Institutional profile and assessment position');
  let y=145; y=titleBlock(d,'Assessment at a glance','ARUI evaluates institutional AI resilience across strategy, governance, academic capability, infrastructure, operations, research and adaptability.',y);
  dimensions.forEach((dim,i)=>{ const s=scores[dim.code]||70; d.fillColor('#0b1f3a').fontSize(8).font('Helvetica-Bold').text(dim.code,40,y); d.fillColor('#334155').font('Helvetica').text(dim.name,75,y,{width:300}); d.fillColor('#0b1f3a').font('Helvetica-Bold').text(s.toFixed(1),480,y); bar(d,330,y+2,135,s); y+=22; });
  footer(d,2); d.addPage(); header(d,'Executive Intelligence','What leadership should see next'); y=145;
  [['Strategic signal','AI direction is increasingly visible in institutional planning and academic design.'],['Evidence signal','Operational records are more useful than policy statements alone; recent evidence should be refreshed each cycle.'],['Transformation signal','D08 Digital, Data & Institutional Intelligence is the clearest illustrative improvement opportunity.'],['Next-cycle focus','Convert successful pilots into institution-wide repeatable systems and measurable outcomes.']].forEach(([a,b])=>{d.roundedRect(40,y,532,70,8).fillAndStroke('#f8fafc','#cbd5e1');d.fillColor('#0f766e').fontSize(10).font('Helvetica-Bold').text(a,56,y+14);d.fillColor('#334155').fontSize(9).font('Helvetica').text(b,56,y+32,{width:495});y+=84}); footer(d,3);
});

writePdf('ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf',(d)=>{
  header(d,'Detailed 143-Metric Diagnostic','WHY IS THE SCORE WHAT IT IS?');
  let y=145; y=titleBlock(d,'Complete metric diagnostic','Every ARUI metric is traceable to a domain, question, evidence expectation and deterministic score run.',y);
  dimensions.forEach((dim,di)=>{
    d.addPage(); header(d,`${dim.code} · ${dim.name}`,'12–15 canonical indicators in this domain'); y=145;
    const domainMetrics=Array.from({length:di===2?16:13},(_,i)=>({code:`${dim.code}-I${String(i+1).padStart(2,'0')}`,name:`${['Capability architecture','Governance practice','Implementation discipline','Data and evidence','Human capability','Operational resilience','AI use case governance'][i%7]}`,score:Math.max(45,Math.min(94,(scores[dim.code]||70)+((i%5)-2)*2))}));
    domainMetrics.forEach((m)=>{d.fillColor('#0b1f3a').fontSize(7.5).font('Helvetica-Bold').text(m.code,40,y);d.fillColor('#334155').font('Helvetica').text(m.name,95,y,{width:300});d.fillColor('#0f766e').font('Helvetica-Bold').text(m.score.toFixed(1),500,y);bar(d,350,y+1,130,m.score);y+=22;if(y>720){footer(d,di+2);d.addPage();header(d,`${dim.code} · continued`,'Metric diagnostic');y=145;}}); footer(d,di+2);
  });
});

writePdf('ARUI_Sample_Board_Scorecard.pdf',(d)=>{
  header(d,'Board & Leadership Scorecard','WHAT SHOULD LEADERSHIP KNOW?');
  let y=145; y=titleBlock(d,'The institutional AI resilience picture','A compact leadership view: current position, transformation distance, evidence confidence and next-cycle priorities.',y);
  d.fillColor('#0b1f3a').fontSize(42).font('Helvetica-Bold').text('75.8',40,y); d.fillColor('#64748b').fontSize(11).text('/100',110,y+25); y+=70;
  dimensions.forEach(dim=>{const s=scores[dim.code]||70;d.fillColor('#334155').fontSize(8).font('Helvetica-Bold').text(dim.code,40,y);d.text(dim.name,75,y,{width:330});d.font('Helvetica-Bold').fillColor('#0f766e').text(s.toFixed(1),520,y);y+=21;});
  footer(d,1); d.addPage(); header(d,'Board & Leadership Scorecard','Decision agenda'); y=145;
  [['Protect','Responsible AI governance, privacy, academic integrity and evidence provenance.'],['Scale','Move proven faculty/student AI practices from pilots to repeatable institutional systems.'],['Measure','Track capability outcomes and operational performance, not activity volume alone.'],['Refresh','Reassess the institution periodically and compare the new score with the frozen baseline.']].forEach(([a,b])=>{d.roundedRect(40,y,532,70,8).fillAndStroke('#f8fafc','#cbd5e1');d.fillColor('#0f766e').fontSize(10).font('Helvetica-Bold').text(a,55,y+14);d.fillColor('#334155').fontSize(9).font('Helvetica').text(b,55,y+32,{width:495});y+=84});footer(d,2);
});

writePdf('ARUI_Sample_Evidence_Integrity_Dossier.pdf',(d)=>{
  header(d,'Evidence & Integrity Dossier','WHAT SUPPORTS THE CLAIMS?');
  let y=145; y=titleBlock(d,'Evidence model','ARUI separates institutional claims from evidence-supported findings. AI assists extraction and reconciliation; it does not certify authenticity.',y);
  const types=['Policy / approved framework','Strategy / institutional plan','Committee minutes / decision record','Implementation report','Recent audit / review report','Operational register / tracker','System screenshot / configuration export','Data / analytics export','Course or curriculum document','Assessment rubric / student work sample','Faculty development record','Student AI-use / capability record','Research / project evidence','Employer / stakeholder feedback','Outcome / performance dataset'];
  types.forEach((t,i)=>{d.fillColor('#0b1f3a').fontSize(8).font('Helvetica-Bold').text(String(i+1).padStart(2,'0'),40,y);d.fillColor('#334155').font('Helvetica').text(t,72,y,{width:470});y+=21;if(y>720){footer(d,1);d.addPage();header(d,'Evidence & Integrity Dossier','Evidence source types');y=145;}});footer(d,2);
});

writePdf('ARUI_Sample_Transformation_Roadmap.pdf',(d)=>{
  header(d,'Transformation Roadmap','WHAT SHOULD CHANGE NEXT?');
  let y=145; y=titleBlock(d,'Three-horizon transformation plan','The roadmap converts assessment findings into sequenced institutional action. It is illustrative and must be regenerated from each institution’s canonical assessment result.',y);
  [['0–90 days','Establish evidence ownership, refresh AI governance, identify high-value use cases and define baseline indicators.'],['3–12 months','Scale validated academic, faculty, student and operational AI practices; strengthen data/provenance and outcome tracking.'],['12–24 months','Institutionalise adaptive planning, longitudinal measurement, cross-faculty capability and continuous reassessment.']].forEach(([a,b])=>{d.roundedRect(40,y,532,105,10).fillAndStroke('#f8fafc','#cbd5e1');d.fillColor('#0f766e').fontSize(11).font('Helvetica-Bold').text(a,56,y+16);d.fillColor('#334155').fontSize(9).font('Helvetica').text(b,56,y+40,{width:495,lineGap:3});y+=120}); footer(d,1);
});

const html=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ARUI Institutional Profile — ${meta.institution}</title><style>body{font-family:Inter,Arial,sans-serif;background:#f8fafc;color:#0f172a;margin:0}.wrap{max-width:1100px;margin:auto;padding:32px}.hero{background:linear-gradient(135deg,#0b1f3a,#12345b);color:white;border-radius:24px;padding:42px}.badge{display:inline-block;background:#0f766e;color:white;padding:7px 12px;border-radius:999px;font-size:12px;font-weight:700}.score{font-size:72px;font-weight:800;margin:20px 0 0}.muted{color:#64748b}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-top:20px}.card{background:white;border:1px solid #e2e8f0;border-radius:16px;padding:22px}.bar{height:10px;background:#e2e8f0;border-radius:10px;overflow:hidden}.bar i{display:block;height:100%;background:#0f766e}.meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-top:20px}.meta div{background:#f8fafc;padding:14px;border-radius:10px}.small{font-size:12px;color:#64748b}.btn{display:inline-block;margin-top:18px;padding:12px 16px;background:#0f766e;color:#fff;text-decoration:none;border-radius:10px;font-weight:700}@media(max-width:600px){.wrap{padding:16px}.hero{padding:26px}.score{font-size:56px}}</style></head><body><main class="wrap"><section class="hero"><span class="badge">MIRA · ARUI v4.0</span><h1>${meta.institution}</h1><p>${meta.subtitle}</p><div class="score">${meta.score.toFixed(1)}<span style="font-size:22px"> / 100</span></div><p>Integrated &amp; Scaling · Level 4</p><div class="meta"><div><b>11</b><br><span class="small">Domains</span></div><div><b>143</b><br><span class="small">Canonical metrics</span></div><div><b>AI-assisted</b><br><span class="small">Evidence intelligence</span></div><div><b>Synthetic</b><br><span class="small">Illustrative sample</span></div></div></section><section class="card" style="margin-top:20px"><h2>ARUI at a glance</h2><p class="muted">ARUI examines how a university senses AI-driven change, governs it responsibly, builds human capability, adapts academic practice, strengthens infrastructure and converts AI capability into institutional resilience.</p></section><section class="grid">${dimensions.map(d=>`<article class="card"><div style="display:flex;justify-content:space-between"><b>${d.code} · ${d.name}</b><b>${(scores[d.code]||70).toFixed(1)}</b></div><div class="bar" style="margin-top:12px"><i style="width:${scores[d.code]||70}%"></i></div><p class="small" style="margin-top:10px">${metrics.filter(m=>m.domainCode===d.code).length} canonical metrics · illustrative evidence profile</p></article>`).join('')}</section><section class="card" style="margin-top:20px"><h2>Assessment &amp; evidence status</h2><p class="muted">Assessment Mode: Institutional Self-Assessment with AI-Assisted Evidence Intelligence.</p><p class="muted">Evidence analysis identifies supported findings, limitations and potential mismatches. It does not certify authenticity and does not silently alter institutional responses.</p><a class="btn" href="/samples/ARUI_Sample_Executive_Intelligence_Report.pdf">View sample report</a></section><footer class="small" style="text-align:center;padding:30px">ARUI v4.0 · Synthetic / Illustrative Assessment · ${meta.assessmentId}</footer></main></body></html>`;
fs.writeFileSync(path.join(root,'ARUI_Institutional_Profile.html'),html);
const site=path.join(root,'ARUI_Website_Package');fs.mkdirSync(path.join(site,'assets'),{recursive:true});fs.writeFileSync(path.join(site,'index.html'),html);fs.writeFileSync(path.join(site,'README.txt'),'ARUI public institutional profile website package. Open index.html. Synthetic / illustrative sample.');
console.log('Generated ARUI sample outputs in',root);
