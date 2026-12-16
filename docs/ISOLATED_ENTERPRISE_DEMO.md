# TOTAG eHospital — Isolated enterprise demonstration (candidate)

## Architecture
The public `/demo` currently running on the hospital staging origin must NOT be replaced with the production StaffWorkspace directly. The enterprise version is a **distinct application deployment on a distinct hostname**, built with `Dockerfile.demo` and `VITE_ISOLATED_ENTERPRISE_DEMO=true`. It reuses the actual StaffWorkspace, RoleDashboard, ExecutiveCommandCenter and departmental ERP UI as well as the actual PatientPortalView.

## Deployment gate
- Create a SEPARATE Coolify application, branch `feature/isolated-enterprise-demo`, Dockerfile `Dockerfile.demo`, unique hostname such as `ehospital-demo.totaggroup.com` after DNS/SSL configuration.
- Do not copy secrets, production/staging `DATABASE_URL`, registry origin, staff credentials, SMTP, payment credentials or authentication provider settings.
- Set `PUBLIC_DEMO_ONLY=true`. The process refuses startup if a database or registry origin is present.
- The demo server has no registry endpoint and disallows outbound fetch from its origin through Content Security Policy; verify every supported module can still operate in local browser-only mode.
- The ERP uses **synthetic local sample data**. No real patient data may be introduced. Run a privacy review on all bundled seed content before publishing.
- Disable service worker and indexedDB state cache in demo build to avoid cross-session persistence on shared browsers.
- Verify state updates across all eight workspaces and the patient portal, and that reset clears all changes.
- Verify staff-facing controls that imply real authentication, external emails, actual payments, and clinical activity are appropriately labeled or disabled.
- Test on desktop/mobile, as a fresh visitor, then record screenshots and a PASS/FAIL report. If any safety gate fails, DO NOT expose the new hostname.

## Important
The existing /demo on jjmemorial-staging.totag.network remains unchanged until the separate demo is secure and the user approves replacing the promotional QR destination. Staging build success does not establish live browser acceptance.
