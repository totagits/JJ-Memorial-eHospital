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
