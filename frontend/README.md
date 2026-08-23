# EduVerify — Instant Transcript & Migration Verification System

A decentralized academic credential platform prototype: universities issue digital credentials, students own and selectively share them, and verifiers get instant cryptographic verification. Built as a **frontend-first hackathon prototype** with a realistic mock service layer standing in for a future FastAPI + blockchain backend.

---

## 1. Folder Structure

```
src/
  components/       Shared UI: Navbar, Footer, Modal, StatusBadge, BlockchainVisual, StatCard, ProtectedRoute, PageShell, Logo
  context/          AuthContext — role-based session state (React Context)
  data/             mockData.js — centralized seed/demo data (accounts, credentials, trust registry, requests, audit logs)
  services/         Mocked "backend" — see section 5 below
  pages/            Route-level pages
    student/        Dashboard, My Credentials, Credential Details, Share modal, Requests + Consent, Activity, Wallet, Settings
    university/     Dashboard, Issue Credential, Student Management, Credential Management, Trust & Keys, Audit Logs, Settings
    verifier/       Portal (QR/ID/Upload), Verification Flow + Result, History, Settings
  App.jsx           Route wiring (React Router)
  index.css         Design tokens + Tailwind v4 theme (dark neon/glassmorphism)
```

## 2. How to Run

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

Production build:

```bash
npm run build
npm run preview   # optional local preview of the build
```

No environment variables or API keys are required — everything runs client-side against mock services and `localStorage`.

## 3. Implemented Pages

**Public:** Home, How It Works, Features, About, Contact, Login (role tabs + Demo Login)

**Student:** Dashboard, My Credentials, Credential Details, Share Credential (3-step flow), Verification Requests + Consent screen, Activity timeline, Academic Wallet (QR + mobile preview), Settings

**University:** Dashboard, Issue Credential (animated signing pipeline), Student Management, Credential Management (suspend/revoke/reactivate), Trust & Key Management, Audit Logs, Settings

**Verifier:** Verification Portal (Scan QR / Credential ID / Upload JSON), animated Verification Flow, Verification Result (Verified / Revoked / Unknown Issuer / Expired states), Verification History, Settings

Every navigation item routes to a fully implemented page — there are no "Coming Soon" placeholders.

## 4. Implemented Features

- Role-based login with demo accounts for Student, University, and Verifier
- Credential issuance with a simulated signing/hashing/blockchain-anchoring pipeline
- Selective disclosure — interactive field-level sharing with live preview
- Consent flow — approve/deny incoming verification requests
- Multi-stage verification engine with animated checks (issuer, signature, status, integrity, consent, schema)
- Credential lifecycle: Active / Suspended / Revoked / Superseded, with full status history
- QR-code generation for wallet credentials + simulated QR scanning on the verifier side
- Downloadable demo credential (JSON) and downloadable verification report
- Academic Trust Registry with issuer DID lookups and key rotation (simulated)
- University audit log and student activity timeline
- State persists across refresh via `localStorage`
- Fully responsive layouts (desktop → mobile), with a dedicated mobile wallet preview
- Keyboard-accessible modals, focus states, semantic markup, ARIA labels on icon-only buttons

## 5. What's Simulated (Mock Service Layer)

All of the following are **frontend-only simulations** — no real backend, blockchain, or university system is contacted:

| Service | File | Simulates |
|---|---|---|
| `authService` | `src/services/authService.js` | Login/demo login/session |
| `credentialService` | `src/services/credentialService.js` | Issue, status changes, share recording |
| `verificationService` | `src/services/verificationService.js` | Multi-stage verification engine |
| `consentService` | `src/services/consentService.js` | Verification requests + approve/deny |
| `trustRegistryService` | `src/services/trustRegistryService.js` | Issuer DID trust lookups, key rotation |
| `blockchainService` | `src/services/blockchainService.js` | Hash/block reference/confirmations lookup |
| `auditService` | `src/services/auditService.js` | Audit log + activity feed reads |
| `institutionService` | `src/services/institutionService.js` | University stats + student roster |
| `walletService` | `src/services/walletService.js` | Wallet credential aggregation |

Persistence is handled by `src/services/store.js`, a thin `localStorage` wrapper. Random hashes, block references, and verification timings are generated client-side for demo realism — they are **not** real cryptographic proofs.

## 6. Where Real Backend/Blockchain Integration Connects

Each file in `src/services/` is designed as a drop-in replacement boundary:

- Replace the body of each exported function with a real `fetch`/API-client call to a FastAPI backend (e.g. `POST /api/credentials`, `GET /api/verify/:id`, `POST /api/consent/:id/respond`).
- `credentialService.issueCredential` → should call an endpoint that creates the credential, signs it with the issuer's real private key, and anchors a hash on-chain.
- `verificationService.verifyCredential` → should call a verification endpoint that resolves the trust registry, checks the real signature, and reads live on-chain status.
- `blockchainService` → should query the real integrity/anchoring layer (e.g. a smart contract or ledger service) instead of returning simulated block data.
- `trustRegistryService` → should resolve DIDs against a real (possibly on-chain) registry of accredited institutions.
- `store.js` (session/local persistence) → replace with real auth tokens/cookies and server-side data fetching; keep the same read/write function signatures so pages don't need to change.

Because every page calls services (never `mockData.js` or `localStorage` directly), swapping the service internals is enough to connect a real backend without touching the UI layer.

## 7. Notes

- This is a hackathon-grade prototype: all "blockchain" visuals and data represent an **integrity/audit layer**, not a database for personal student information. Personal data is explicitly kept off-chain.
- Demo accounts (also shown on the Login screen):
  - Student — `arnav.joshi@student.demo` / `demo123`
  - University — `admin@uot.demo` / `demo123`
  - Verifier — `verify@stanford.demo` / `demo123`
- A "DEMO MODE" badge appears in the navbar once logged in as a reminder that role switching/login here is not a production security mechanism.
