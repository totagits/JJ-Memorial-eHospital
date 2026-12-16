# Public eHospital demonstration — acceptance record (16 December 2026)

## Scope
Prospective-client demo at `https://jjmemorial-staging.totag.network/demo`. This is a fictional-data single-browser showcase, not a real clinical application or independently authenticated staff/patient environment.

## Implementation delivered
- `RoleDashboard` accepts a synthetic `demoData` snapshot and renders the actual staff analytics component.
- `ExecutiveCommandCenter` accepts the same synthetic snapshot and renders actual executive UI.
- Existing eight-role workflow simulator retained for registrations, triage, clinician encounters, laboratory requests/results, clinician approval, pharmacy, finance, and patient receipt history.
- Public route avoids staff browser-database hydration; CSP disallows browser connections from the public `/demo` document.
- Corrected Node route expression and added `node --check server.mjs` to CI.

## Automated browser evidence
- **Local built app** — PASS, Chromium, run 49862012472: upgraded dashboard, all eight roles, full fictional patient journey, clinician-gated lab release, doctor-initiated prescription, pharmacy dispensing, Finance simulated payment, Patient receipt PDF, no uncaught browser errors.
- **Live staging smoke** — PASS, Chromium, run 49861756542: actual deployed URL loaded upgraded dashboard and executive component; all eight roles and Finance-to-Patient PDF succeeded.
- **Expanded live staging** — BLOCKED, Chromium, run 49862012472: `page.goto` timed out at 45 seconds before page loaded; no workflow assertion ran on the live URL. Earlier live attempts saw a 502 Bad Gateway; a malformed route was fixed in commit 57910ad, but staging reachability is not yet consistently reliable.

## Release decision
**NOT YET FULLY ACCEPTED FOR BROAD PROMOTION.**
Do not present this as complete reuse of every production staff workspace. The upgraded RoleDashboard and ExecutiveCommandCenter are reused, but operational workstations still need safe data-source injection and an isolated evaluation backend before their real implementation can be exposed.

## Infrastructure remediation required
1. Inspect Coolify logs and container restarts around 17:36–17:42 UTC on 16 December 2026.
2. Check `/health/ready` and distinguish database readiness from HTTP availability on `/demo`.
3. Confirm intended staging commit and active deployment, including reverse-proxy routing and TLS.
4. Verify health checks, memory/CPU availability, restart policy and any rate limiting on GitHub runner egress.
5. Re-run `scripts/accept-public-demo.mjs` against the live URL repeatedly and require a reliable PASS before public advertising.
6. Continue refactoring real clinical workstations into a safe demo tenant with verified server-side isolation.

## Supporting runs
- https://github.com/totagits/JJ-Memorial-eHospital/actions/runs/49861756542
- https://github.com/totagits/JJ-Memorial-eHospital/actions/runs/49862012472
