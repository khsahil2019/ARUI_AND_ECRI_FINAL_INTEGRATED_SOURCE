async function testAllApis() {
  const BACKEND_URL = 'http://localhost:4000';
  const FRONTEND_URL = 'http://localhost:8080';
  const results = [];

  async function check(name, method, url, body = null, headers = {}) {
    const t0 = Date.now();
    try {
      const opts = {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      };
      if (body) opts.body = JSON.stringify(body);
      const res = await globalThis.fetch(url, opts);
      const ms = Date.now() - t0;
      let data = null;
      const text = await res.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = text.substring(0, 100);
      }
      results.push({
        name,
        method,
        url,
        status: res.status,
        ok: res.ok,
        ms,
        sample: typeof data === 'object' ? JSON.stringify(data).slice(0, 80) : String(data).slice(0, 80)
      });
      return { status: res.status, data, headers: res.headers };
    } catch (e) {
      results.push({
        name,
        method,
        url,
        status: 'ERROR',
        ok: false,
        ms: Date.now() - t0,
        sample: e.message
      });
      return { status: 500, error: e.message };
    }
  }

  console.log('--- EXHAUSTIVE ARUI + ECRI API VALIDATION SUITE ---');

  // 1. Core Health & System Discovery
  await check('Health Status', 'GET', `${BACKEND_URL}/health`);
  await check('API Explorer V1', 'GET', `${BACKEND_URL}/api/v1`);
  await check('Documentation Dashboard', 'GET', `${BACKEND_URL}/docs`);

  // 2. Methodology APIs (Public)
  await check('Methodology Domains (ARUI 11)', 'GET', `${BACKEND_URL}/api/v1/methodology/domains?engine=arui`);
  await check('Methodology Metrics (ARUI 143)', 'GET', `${BACKEND_URL}/api/v1/methodology/metrics?engine=arui`);
  await check('Methodology Domains (ECRI 11)', 'GET', `${BACKEND_URL}/api/v1/methodology/domains?engine=ecri`);
  await check('Methodology Metrics (ECRI 132)', 'GET', `${BACKEND_URL}/api/v1/methodology/metrics?engine=ecri`);
  await check('Methodology Profile Schema', 'GET', `${BACKEND_URL}/api/v1/methodology/profile-form`);
  await check('Methodology Reference States', 'GET', `${BACKEND_URL}/api/v1/methodology/reference/states`);

  // 3. Authentication (ARUI Lead)
  const loginRes = await check('Auth Login (lead@apex.edu)', 'POST', `${BACKEND_URL}/api/v1/auth/login`, {
    email: 'lead@apex.edu',
    password: 'apex123',
    engine: 'arui',
    productCode: 'arui'
  });

  const token = loginRes.data?.token;
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  // 4. Session Validation
  await check('Auth Session (/auth/me)', 'GET', `${BACKEND_URL}/api/v1/auth/me`, null, authHeaders);

  // 5. Active Assessment & Session Management
  const activeRes = await check('Active Assessment Query', 'GET', `${BACKEND_URL}/api/v1/assessments/active?productCode=arui`, null, authHeaders);
  const assessmentId = activeRes.data?.id || loginRes.data?.assessmentId;

  if (assessmentId) {
    // 6. Assessment Status & Scope
    await check('Assessment Status View', 'GET', `${BACKEND_URL}/api/v1/assessments/${assessmentId}/status`, null, authHeaders);
    // 7. Screening / Pulse
    await check('Screening Questions', 'GET', `${BACKEND_URL}/api/v1/assessments/${assessmentId}/screening`, null, authHeaders);
    // 8. 25-Field Institutional Profile
    await check('Institutional Profile API', 'GET', `${BACKEND_URL}/api/v1/assessments/${assessmentId}/profile`, null, authHeaders);
    // 9. Evidence Registry
    await check('Evidence Items API', 'GET', `${BACKEND_URL}/api/v1/assessments/${assessmentId}/evidence`, null, authHeaders);
    // 10. Canonical Report Payload
    await check('Canonical Report Payload API', 'GET', `${BACKEND_URL}/api/v1/assessments/${assessmentId}/report/payload`, null, authHeaders);
  }

  // 11. Entitlements & Platform Portfolio
  await check('Portfolio Entitlements', 'GET', `${BACKEND_URL}/api/v1/entitlements/portfolio`, null, authHeaders);

  // 12. Benchmarking Module
  await check('Peer Groups Query', 'GET', `${BACKEND_URL}/api/v1/benchmarking/peer-groups?productCode=arui`, null, authHeaders);

  // 13. Reports Manifest Endpoints
  await check('ARUI Report Manifest API', 'GET', `${BACKEND_URL}/api/v1/arui/reports/manifest`);
  await check('ECRI Report Manifest API', 'GET', `${BACKEND_URL}/api/v1/reports/manifest`);

  // 14. Commercial & Admin Endpoints
  await check('Pricing Catalog API', 'GET', `${BACKEND_URL}/api/v1/admin/pricing`);
  await check('Branding Config API', 'GET', `${BACKEND_URL}/api/v1/admin/branding?product=arui`);
  await check('CTA Config API', 'GET', `${BACKEND_URL}/api/v1/admin/cta?product=arui`);

  // 15. Public Enquiry Submission
  await check('Public Enquiry API', 'POST', `${BACKEND_URL}/api/v1/enquiries`, {
    name: 'Academic Audit Officer',
    email: 'auditor@university.edu',
    institution_name: 'Metropolitan Apex University',
    product_interest: 'arui',
    message: 'Requesting validation review'
  });

  // 16. Frontend Live Routes
  await check('Frontend Portal Home', 'GET', `${FRONTEND_URL}/`);
  await check('Frontend ARUI Landing', 'GET', `${FRONTEND_URL}/arui`);
  await check('Frontend ARUI Sample Portal', 'GET', `${FRONTEND_URL}/arui/sample`);
  await check('Frontend ECRI Landing', 'GET', `${FRONTEND_URL}/ecri`);

  // 17. Sample Static Artifacts
  await check('ARUI Executive PDF Sample', 'GET', `${FRONTEND_URL}/samples/ARUI_Sample_Executive_Intelligence_Report.pdf`);
  await check('ARUI Detailed 143-Metric PDF', 'GET', `${FRONTEND_URL}/samples/ARUI_Sample_Detailed_143_Metric_Diagnostic.pdf`);
  await check('ARUI Public Profile HTML', 'GET', `${FRONTEND_URL}/samples/ARUI_Institutional_Profile.html`);
  await check('ECRI Executive PDF Sample', 'GET', `${FRONTEND_URL}/samples/ECRI_Sample_Executive_Report.pdf`);

  console.log('\n--- EXHAUSTIVE API AUDIT RESULTS ---');
  console.table(results.map(r => ({
    API: r.name.padEnd(32),
    Endpoint: `${r.method} ${new URL(r.url).pathname}`.padEnd(42),
    Status: r.status,
    Latency: `${r.ms}ms`,
    Health: r.ok ? '✅ PASS' : '❌ FAIL'
  })));

  const total = results.length;
  const passed = results.filter(r => r.ok).length;
  const failed = results.filter(r => !r.ok).length;

  console.log(`\n========================================`);
  console.log(`AUDIT RESULTS: ${passed} / ${total} APIS PASSED (${Math.round(passed/total*100)}%)`);
  console.log(`FAILED: ${failed}`);
  console.log(`========================================`);
}

testAllApis();
