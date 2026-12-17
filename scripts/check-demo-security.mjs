// Source-level security guardrails for the public self-service tour.
// This is defense-in-depth regression testing, not a penetration test.
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../'+path, import.meta.url),'utf8');
const server=read('server.mjs');
const app=read('src/App.tsx');
const storage=read('src/services/storageService.ts');
const showcase=read('src/components/public/PublicDemoShowcase.tsx');
const registry=read('registry.mjs');
const checks=[
  ['Public demo is a dedicated route', /\/demo/.test(app)&&app.includes('<PublicDemoShowcase />')],
  ['Demo HTML has a connect-src block', server.includes("connect-src 'none'")],
  ['Demo HTML denies embedding', server.includes("frame-ancestors 'none'")],
  ['Demo HTML disables form submissions', server.includes("form-action 'none'")],
  ['Demo HTML explicitly disables caching', server.includes("Cache-Control', 'no-store'")],
  ['Operational registry requires staff session', registry.includes("if (!staff) return res.sendStatus(401)")],
  ['Registry cookies are HttpOnly and Secure', registry.includes("httpOnly: true, secure: true, sameSite: 'strict'")],
  ['Demo storage branch is identified by pathname', storage.includes('PUBLIC_SHOWCASE')&&storage.includes('window.location.pathname')],
  ['Public demo will not persist operational state via saveState', storage.includes('if (PUBLIC_SHOWCASE) return;')],
  ['Public demo uses simulated local role workspaces', showcase.includes('toDemoDashboardState(visits)')],
  ['Public demo has patient-facing disclaimer', showcase.includes('FICTIONAL DATA ONLY')],
  ['Live clinical data is not retrieved by public showcase component', !/\bfetch\s*\(/.test(showcase)],
];
let failures=0;
for(const [name,ok] of checks){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)failures++;}
if(failures)process.exitCode=1;
