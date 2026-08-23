# PRAMAAN — Frontend Redesign Integration Report

## 1. What was redesigned
The entire frontend was rebuilt on top of the polished design-reference project (ZIP 2) — glassmorphism UI,
typography, gradients, motion, layout, navigation, and all shared components (StatCard, StatusBadge, Modal,
PageShell, BlockchainVisual, Navbar, Footer, Logo). Every page in the app was then rewired to call the **real**
FastAPI backend (ZIP 1) instead of the design reference's mock data layer.

## 2. Pages
Public: Home, How It Works, Features, About, Contact, Login (rebuilt for real JWT auth, demo login removed).

Student: Dashboard, My Credentials, Credential Details, Wallet, Activity, Consent Management (rebuilt — see
§6), Settings.

Institution: Dashboard, Students (+ Add Student), Credential Management (suspend/revoke/reactivate), Issue
Credential (student picker wired to real roster), Trust & Identity (rebuilt — see §6), Audit Logs (rebuilt —
see §6), Settings.

Verifier: Verification Portal (Credential ID + file upload), Verification Flow (real verify call), My Access
Grants (rebuilt — see §6), Settings.

## 3. Existing API integrations preserved
`frontend/src/api.js` from the original working frontend was reused **verbatim** — it already matched every
backend route and schema exactly (auth, credentials, students, institutions, consents, audit-events, QR,
verify). No backend routes, schemas, or contracts were changed.

## 4. New integrations added
A real adapter layer (`src/services/*.js`, `src/services/normalize.js`) now backs every page:
- `authService` — real login/register/session restore via `/auth/login`, `/auth/me`.
- `credentialService` — list/get/issue/suspend/revoke/reactivate/QR, using real `CredentialResponse` fields.
- `institutionService` — real student roster (`/students`) and derived (not fabricated) stats.
- `verificationService` — real `/verify/{id}` call, staged reveal is presentational only.
- `consentService` — real grant/revoke via `/consents`.
- `auditService` — real `/audit-events`, with an honest 403 message for non-admins.

## 5. Backend
**Not modified.** No routes, schemas, models, migrations, or auth logic were touched. `venv/`,
`python311.zip`, and `get-pip.py` were stripped from this archive only to keep the download small — restore
them with `pip install -r requirements.txt`.

## 6. Where the mock UI didn't match the real backend, and what changed
The design reference assumed capabilities the backend doesn't have. Rather than fake them, these were adapted
honestly:
- **Consent model**: the mock UI assumed verifiers send pending requests that students approve. The real
  backend model is the reverse — a student grants a specific verifier's User ID consent directly
  (`POST /consents`). Student Requests, Activity, Share Credential, and Verifier History pages were rewritten
  around this real flow (grant / revoke, list by status).
- **Blockchain anchoring**: the backend's `BlockchainService` defaults to `NOT_CONFIGURED` and there's no
  on-chain integration. Every "Anchored" badge and fake key was replaced with the real status string returned
  by `/verify`, plus an explanation that integrity is currently guaranteed by the server-side SHA-256 hash.
- **Institution trust/DID registry**: doesn't exist server-side. "Trust & Keys" became "Trust & Identity",
  showing the institution's real name/code/type/address and stating plainly that key rotation isn't part of
  this backend.
- **Audit logs**: the backend restricts `/audit-events` to `SYSTEM_ADMIN`. Institution admins now see an
  honest "access restricted" notice instead of fabricated log rows.
- **Student names**: `StudentResponse` doesn't expose the person's name (it lives on `User`, behind no
  list endpoint). The roster shows roll number/registration number/programme instead of a invented name.
  Credential-level `student_name` is populated honestly from `credential_data`, which the issuing institution
  fills in at issue time.
- **Verifier "scan QR"**: no camera integration was wired up (out of scope for a from-scratch build); the
  portal is honest about this and offers Credential ID entry / file upload instead.

## 7. Authentication status
Real JWT login/registration against `/auth/login`, `/auth/register`, `/auth/me`. Token stored in
`localStorage`, attached as `Authorization: Bearer`. 401 responses clear the session and redirect to `/login`.

## 8. Role-based access status
`AuthContext` maps backend roles (`STUDENT`, `INSTITUTION_ADMIN`, `VERIFIER`, `SYSTEM_ADMIN`) to frontend
routes (`student`, `university`, `verifier`, `admin`). `ProtectedRoute` blocks any page whose required role
doesn't match the live session.

## 9. Credential workflow status
Institution admins issue credentials against a real student picked from their own roster; the resulting
record, its hash, and its status history are all read back from the backend. Suspend/revoke/reactivate call
the real endpoints and re-fetch.

## 10. Verification workflow status
`GET /verify/{credential_id}` is called for every verification; the outcome banner (VERIFIED / REVOKED /
SUSPENDED / TAMPERED / NOT FOUND) is driven entirely by the response.

## 11. QR status
`GET /credentials/{id}/qr` is used for the student wallet's QR modal (real verification URL, not a fabricated
payload).

## 12. Blockchain UI/status
Shown truthfully as `NOT_CONFIGURED` wherever the backend reports it, with a plain-language explanation rather
than a simulated anchor.

## 13. Tests executed
- `npm run build` — **passed**, no errors (see below).
- `python -m pytest -q` — **not executed in this environment.** The sandbox this was built in has no
  PostgreSQL instance and no network path to one (egress is restricted to package registries), and the
  provided `venv/` was a Windows virtualenv that can't run here. The backend source itself was not touched, so
  existing passing tests should be unaffected — please run `pip install -r requirements.txt` and
  `python -m pytest -q` locally to confirm before deploying.

## 14. npm build result
```
✓ 2830 modules transformed.
dist/index.html                   1.32 kB
dist/assets/index-*.css          41.18 kB
dist/assets/index-*.js          805.33 kB
✓ built in ~2.5s
```
(One informational warning about chunk size >500kB — cosmetic, not an error; safe to leave for a hackathon
build, or split later with dynamic imports.)

## 16. Follow-up pass — hero layout, unified 3-portal auth, strict role enforcement
A second pass hardened the authentication/authorization flow per an additional brief:
- **Hero text**: already left-aligned in this build (badge → heading → paragraph → 3 CTAs → stats, animation
  preserved untouched on the right/background) — verified against the spec, no animation/timing/colors changed.
- **Login page**: now explicitly compares the backend's real role (from `/auth/me`) against the portal tab the
  user clicked. On mismatch, the session is immediately logged out (token cleared) and a clear
  `"This account does not have access to the {Portal} portal."` message is shown — the user is never routed
  into a dashboard their account isn't authorized for, even briefly. The register flow is now restricted to the
  Student tab only (institution/verifier accounts are admin-provisioned, matching the backend's actual rules).
- **ProtectedRoute**: direct-URL access to a route with the wrong role (e.g. a student typing
  `/university/dashboard`) now shows an explicit "Access Denied" 403-style panel naming both the account's real
  role and the required role, with a link back to their own dashboard — rather than a silent redirect.
- Session restore, token expiry (`pramaan:unauthorized` event → forced logout), and logout were verified
  unchanged and correct.
- `npm run build` re-verified clean after these changes.

## 15. Remaining issues / honest gaps
1. **Backend tests not run** — see §13. Please run them locally.
2. **No live end-to-end run** — I could not start the FastAPI server + Postgres + Vite dev server together in
   this sandboxed environment to click through the app live. Every API call was written directly against the
   real schemas/routes I read from `app/api/*.py` and `app/schemas/*.py`, and the build compiles cleanly, but
   please do a manual smoke test per the 20-point checklist in your brief before treating this as final.
3. **Institution "Add Student" requires a User ID** — since `POST /students` needs an existing `user_id`, an
   institution admin must ask the student to self-register first (or you add an admin-facing user-creation
   endpoint) before attaching a student record. This is a real backend constraint, not a frontend bug.
4. **Verifier QR camera scanning** isn't implemented (Credential ID entry / file upload cover the same
   outcome).
5. **Bundle size** — single ~800kB JS chunk; fine for a hackathon demo, worth code-splitting later.
