/**
 * Public eHospital staging availability and unauthenticated-access monitor.
 * No credentials, patient data, mutations or privileged API access are used.
 * GitHub Actions nonzero exit status provides an observable failure signal.
 */
import { lookup } from 'node:dns/promises';
import tls from 'node:tls';

const base = new URL(process.env.EHOSPITAL_MONITOR_URL || 'https://jjmemorial-staging.totag.network');
if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash) {
  throw new Error('Monitor requires a plain HTTPS origin');
}
const origin = base.origin;
const runId = process.env.GITHUB_RUN_ID || 'local';
const timeoutMs = 12000;
const targets = [
  { path: '/demo?monitor=1', allow: [200], contains: /<div id="root"/i },
  { path: '/health/live', allow: [200], contains: /"status"\s*:\s*"alive"/ },
  { path: '/health/ready', allow: [200], contains: /"status"\s*:\s*"ready"/ },
  // Protected API endpoints must not expose operational or patient information.
  { path: '/api/registry/session', allow: [401] },
  { path: '/api/registry/patient-portal/me', allow: [401] },
  { path: '/api/registry/patients/00000000-0000-4000-8000-000000000000', allow: [401] }
];
const text = v => String(v).replace(/[\r\n]/g, ' ').slice(0,180);
let failures = 0;

try {
  const addresses = await lookup(base.hostname, { all: true });
  console.log('DNS', base.hostname, addresses.map(x => x.family).join(','));
} catch (err) {
  console.error('DNS FAILURE', err.code || text(err.message));
  failures++;
}
const certificate = await new Promise(resolve => {
  const socket = tls.connect({
    host: base.hostname, port: 443, servername: base.hostname, rejectUnauthorized: true,
    timeout: timeoutMs,
  }, () => {
    const cert = socket.getPeerCertificate();
    const remainingDays = (new Date(cert.valid_to).getTime() - Date.now()) / 86400000;
    socket.end();
    resolve({ valid: socket.authorized, remainingDays });
  });
  socket.on('timeout', () => { socket.destroy(); resolve({ error: 'TLS timeout' }); });
  socket.on('error', err => resolve({ error: err.code || text(err.message) }));
});
console.log('TLS', JSON.stringify(certificate));
if (!certificate.valid || !Number.isFinite(certificate.remainingDays) || certificate.remainingDays < 14) failures++;

for (const target of targets) {
  let succeeded = false;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const started = performance.now();
    try {
      const response = await fetch(origin + target.path, {
        method: 'GET',
        redirect: 'manual',
        headers: { 'Accept': 'text/html, application/json' },
        signal: AbortSignal.timeout(timeoutMs),
      });
      const elapsed = Math.round(performance.now() - started);
      const body = await response.text();
      const headerSafe = !target.path.startsWith('/demo') || (
        (response.headers.get('content-security-policy') || '').includes("connect-src 'none'") &&
        (response.headers.get('content-security-policy') || '').includes("frame-ancestors 'none'") &&
        (response.headers.get('cache-control') || '').includes('no-store') &&
        (response.headers.get('x-content-type-options') || '').toLowerCase()==='nosniff'
      );
      const matches = target.allow.includes(response.status) && (!target.contains || target.contains.test(body)) && headerSafe;
      if(!headerSafe) console.error('SECURITY HEADERS FAIL: missing demo CSP, cache-control or nosniff on public response');
      console.log(JSON.stringify({runId,path:target.path,attempt,status:response.status,latencyMs:elapsed,result:matches?'PASS':'FAIL'}));
      if (matches) { succeeded = true; break; }
    } catch (err) {
      console.error(JSON.stringify({runId,path:target.path,attempt,result:'ERROR',reason:err.cause?.code || text(err.message)}));
    }
    if (attempt === 1) await new Promise(resolve => setTimeout(resolve, 1500));
  }
  if (!succeeded) failures++;
}
if (failures) {
  console.error('MONITOR FAIL', failures, 'check(s) failed. Investigate Coolify and reverse proxy; do not disable security controls.');
  process.exitCode = 1;
} else {
  console.log('MONITOR PASS: public demo, database readiness, TLS and unauthenticated registry boundaries.');
}
