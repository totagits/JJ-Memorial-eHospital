# TOTAG eHospital – Client Demo Acceptance Addendum
**Review date:** 17 December 2026  
**Branch:** `JJ-Memorial-staging`  
**Verified code:** `3bba0f7046c8a1d917db08ce16892ae39cb85943`  
**GitHub Actions run:** [#50046360080](https://github.com/totagits/JJ-Memorial-eHospital/actions/runs/50046360080)

## Results

| Acceptance area | Result | Evidence / limitation |
| --- | --- | --- |
| Application build & JavaScript rendering | PASS | GitHub Actions build and headless Chromium local + live |
| Original eight role interfaces | PASS | Role navigation; actual role/workstation component visibility |
| Master patient registration → triage | PASS | Fictional registration and queue handoff |
| Nurse → Doctor → Laboratory → clinician release | PASS | Sample vitals, encounter, test request, result release gating |
| Doctor → Pharmacy | PASS | Prescription becomes available for simulated dispensing |
| Finance → Patient | PASS | Sample settlement appears in billing history with downloadable PDF receipt |
| Administrator analytics | PASS | Fictional patient progress reflected in dashboard |
| Independent mobile browser | PASS | 390×844 viewport, role navigation, patient dashboard and billing history |
| Session isolation | PASS (limited) | Independently created mobile browser cannot read newly created desktop fictional patient |
| Public demo hospital-registry request check | PASS (limited) | No `/api/registry` requests observed in tested scenarios |
| No uncaught browser errors | PASS | Desktop and mobile in local and live Chromium |
| End-to-end clinic/hospital deployment readiness | NOT CERTIFIED | No clinical safety, real authentication, institutional tenant, disaster recovery, multi-user isolation or regulator sign-off demonstrated |
| Long-term staging availability | NOT CERTIFIED | Earlier GitHub-runner timeouts; one successful run does not establish uptime SLA |
| Real clinic branding & official receipts | NOT CERTIFIED | PDF is explicitly fictional and sample-branded, not a verified institution-issued receipt |

## Corrective work

- Added a second, independent mobile-browser acceptance session.
- Confirmed fictional patient records created in desktop test do not appear in separate browser context.
- Fixed an incorrectly escaped Playwright mobile role selector.
- Re-ran the full acceptance sequence against a local build **and the deployed live staging URL**; both passed in run #50046360080.

## Release decision

**PUBLIC INTERACTIVE PRODUCT TOUR: FUNCTIONALLY ACCEPTED IN THE TESTED RUN.**

This conclusion covers the fictional, in-browser showcase for prospective clients only. Do not describe the demo as a production-ready EMR, authenticated patient portal, multi-clinic tenant system, or proof of full data security. Before distributing the flyers at scale, monitor site availability across multiple days and ensure demo visitors are told not to enter real health information.

## Follow-on engineering

1. Establish continuous external uptime and TLS monitoring (including response latency, 502 and timeout alerts).
2. Perform independent security review of public route, CSP, API authorization and deployment configuration.
3. Add hospital demo tenants, persistent fictional records, server-side multi-user RBAC and cross-device synchronization.
4. Review clinical form validation, prescription controls, critical lab result rules, document authenticity and accessibility.
5. Adopt real institutional branding only when a client provides its authorized logo and contact details.
