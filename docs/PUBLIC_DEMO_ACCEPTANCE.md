# Public prospect demo: deployment and acceptance

## Purpose
`/demo` is a standalone fictional-data showcase for prospective hospitals and clinics. It does not mount the internal staff registry, call a live patient API, or require a hospital account. It is not a clinical product acceptance test.

## Deploy to the isolated staging application
1. Verify Coolify targets repository `totagits/JJ-Memorial-eHospital` and branch `JJ-Memorial-staging`.
2. Review the pending branch changes and run `npm ci && npm run build`. Run `npm run lint` and investigate existing unrelated errors separately.
3. Trigger a normal staging-only Coolify deployment. Do not change registry database configuration, production routing or staff credentials.
4. Verify `GET /health/ready` before and after deployment. Confirm the response from `GET /demo` is the SPA entry page.
5. Verify the UI in a real browser on desktop and phone. Hard-refresh and open the deep link in a private session.
6. Confirm the QR code on the print flyer opens `https://jjmemorial-staging.totag.network/demo`.

## Acceptance checks
- [ ] Public route opens without authentication.
- [ ] Page shows **PUBLIC DEMONSTRATION — FICTIONAL DATA ONLY**.
- [ ] All eight roles render: Administrator, Receptionist, Doctor, Nurse, Laboratory, Pharmacist, Finance and Patient.
- [ ] Receptionist can register a fictional sample patient.
- [ ] Nurse updates triage and Doctor records a simulated prescription.
- [ ] Laboratory, Pharmacy and Finance simulate their respective updates.
- [ ] Reset restores original examples and refresh discards all changes.
- [ ] Network inspection confirms no requests to `/api/registry` or other patient record endpoints.
- [ ] No real names, credentials, patient records or financial transactions are present.
- [ ] Hospital's authorized `/staff/registry` workflow and existing security controls remain unchanged.
- [ ] Contact TOTAG email link opens.
- [ ] Mobile layout, error handling, and loading state pass.

## Promotion gate
Do not distribute the A4 flyer publicly until every check passes. Public prospect demo capability is not the same as clinical or production readiness; advanced features must be validated independently.

## Rollback
If any test fails, roll back staging to the last validated Coolify deployment. Do not disable authorization on real registry endpoints as a workaround.

## Connected workflow acceptance (Phase 2)
Use a new browser session and fictional names only. Each step must update both the originating screen and the destination listed below.

| Step | Actor | Action | Expected downstream destination |
| --- | --- | --- | --- |
| 1 | Receptionist | Register a fictional patient and check them in | Nursing patient queue; Administrator patient count |
| 2 | Nurse | Save vitals and triage priority | Doctor selected patient record and handoff event |
| 3 | Doctor | Save fictional encounter | Doctor encounter view; Administrator consulted count; Patient visit record |
| 4 | Doctor | Order demo diagnostic test | Laboratory request queue; Administrator lab-request count |
| 5 | Laboratory | Release fictional result | Doctor review queue; not visible as released result to Patient yet |
| 6 | Doctor | Approve patient-facing lab release | Patient lab history; event ledger |
| 7 | Doctor | Issue a simulated prescription | Pharmacist dispensing queue; Patient medication view |
| 8 | Pharmacist | Dispense clinician-issued prescription | Patient medication state; Administrator handoff ledger |
| 9 | Finance | Update invoice and mark simulated payment | Patient billing history, receipt number, PDF; Administrator paid sample counter |
| 10 | Patient | View PDF receipt and care history | Brand-labeled SAMPLE PDF, patient-specific event history |

### Safety / negative tests
- Nurse cannot complete triage on a patient who has not checked in.
- Doctor cannot finalize consultation without sample triage and notes.
- Laboratory cannot release a result without a test order.
- Patient cannot see a released laboratory result until Doctor approves it.
- Pharmacist cannot dispense without a Doctor-created prescription.
- Finance cannot alter an already-paid invoice in the sample UI.
- Receipt cannot be printed until a sample payment is recorded.
- Reset clears all simulated changes; no real patient APIs are called.
- Test a second fictional patient to ensure receiving workspaces show the correct patient-linked results.

### Scope caveat
This is a single-browser simulated public showcase, not multi-user real-time ERP. Real institutional deployments require authenticated sessions, server-side authorization, separate tenants, persistence, audit integrity, payment verification, and clinical safety validation. Public users must not enter actual patient data.
