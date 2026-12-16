# TOTAG eHospital prospect demo — Phase 3 acceptance record

**Date:** 2026-12-16  
**Branch:** `JJ-Memorial-staging`  
**Public route:** `https://jjmemorial-staging.totag.network/demo`  
**Baseline:** public fictional-data showcase; not a persistent clinical tenant.

## Existing product components reused

| Prospect role | Reused original component | Public demo behavior |
|---|---|---|
| Administrator | `RoleDashboard`, `ExecutiveCommandCenter` | Fictional aggregate facility metrics |
| Receptionist | `PatientRegistrationModal` | Creates a fictional MPI registration and shared patient-journey record; original quick registration also retained |
| Doctor | `ClinicalWorkstation` | Signs fictional encounters, orders lab tests, sends prescriptions |
| Nurse | `TriageNursingWorkstation` | Triage and vitals callback into isolated sample state |
| Laboratory | `LaboratoryWorkstation` | Validates fictional results; clinician must separately approve patient release |
| Pharmacist | `PharmacyWorkstation` | Displays clinician-issued orders and simulates dispensing |
| Finance | `BillingCashierWorkstation` | Full simulated settlement only; **no general ledger posting** or real payment |
| Patient | `MyHealthDashboard` | Original read-only health dashboard, simulated billing history, client-only branded PDF receipt |

## Technical boundaries

- Public role selection is **not** actual staff authentication or healthcare RBAC. The role labels and synthetic users are for demonstration only.
- State is in browser memory and is lost on refresh. No operational registry API requests should originate from `/demo`.
- Original operational data-service calls are guarded by demo-only callbacks in the integrated workstations.
- Public demo can't collect real payments, write official medical records, generate legally valid receipts, or verify a hospital license.
- Original Patient health dashboard is a read-only presentation integration. Other nested patient components that can write to storage are **not** mounted publicly.
- No tenant-based multi-user persistence or cross-device synchronized patient record is provided yet.
- Hospital-specific institutional branding and real medical record access remain protected implementation work.

## Browser acceptance evidence

- **Run 49897494794:** Complete local and live tests PASSED with original MPI registration, Doctor, Nursing, Laboratory, Pharmacy, Finance, and Patient billing receipt flow.
- **Run 49897926978:** Local full workflow PASSED; live workflow steps all PASSED but the job was marked failed because the previously deployed staging page lacked the new `MyHealthDashboard` at the moment of version assertion.
- **Run 49898166904:** All local workflow steps PASSED; live staging browser could not load site: three navigation timeouts; `/health/ready` and `/demo` both timed out from GitHub runner. External access instability is unresolved; no workflow assertion ran on live route in this attempt.

## Decision

**Functional acceptance: PASS on the built isolated demo.**
**Live network stability: CONDITIONAL / NOT YET ACCEPTED.**
**Clinical product readiness: NOT ASSERTED.**

Next actions:
1. Inspect Coolify runtime logs, container restarts, resource metrics and reverse proxy logs during the GitHub runner timeouts.
2. Check security/WAF or rate-limiting policies for cloud-hosted GitHub runner IP ranges; do not turn off security protections.
3. Test reliability over multiple independent sessions/networks, including mobile.
4. Add a dedicated demo tenant backend and real server-side RBAC/record separation before enabling multi-session evaluation.
5. Confirm official institutional design assets and authorized receipt/signature content per adopting hospital.

Do not begin mass flyer distribution until staging availability is consistent and institutional demo information is clearly fictional.

## Source
- https://github.com/totagits/JJ-Memorial-eHospital/actions/runs/49897494794
- https://github.com/totagits/JJ-Memorial-eHospital/actions/runs/49897926978
- https://github.com/totagits/JJ-Memorial-eHospital/actions/runs/49898166904
