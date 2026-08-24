# PRAMAAN

### Instant Transcript & Migration Verification System

> **Turn academic documents into verifiable digital credentials.**

Pramaan is a secure digital credential platform designed to make academic credential issuance and verification faster, safer, and more transparent.

It enables educational institutions to issue digital credentials such as transcripts, degrees, and migration certificates, while allowing students and authorized verifiers to verify those credentials through a trusted digital verification layer.

---

## 🚀 Why Pramaan?

Traditional academic credential verification is often:

- Manual
- Slow
- Fragmented across institutions
- Dependent on emails, phone calls, and paper records
- Difficult to audit
- Vulnerable to document tampering and fraudulent certificates

Pramaan addresses this by creating a **digital trust layer for academic credentials**.

Instead of treating a transcript or certificate as just a simple PDF, Pramaan treats it as a **verifiable digital credential**.

---

# ✨ Core Features

### 🔐 Authentication & Authorization
- User registration and login
- JWT-based authentication
- Secure password hashing using Argon2
- Role-based access control
- Supported roles:
  - `STUDENT`
  - `INSTITUTION_ADMIN`
  - `VERIFIER`
  - `SYSTEM_ADMIN`

### 🎓 Student Management
- Student profiles
- Institutional mapping
- Roll number and registration number validation
- Student CRUD APIs

### 🏛 Institution Management
- Institution registration
- Unique institution codes
- Institution CRUD APIs
- Institution-level authorization

### 📜 Digital Credentials
Supports:

- `TRANSCRIPT`
- `DEGREE`
- `MIGRATION_CERTIFICATE`

Credentials receive unique Pramaan IDs such that there will not be any problem related to the sensible data and related to the privacy of the user such as:

```text
PRM-XXXXXXXXXXXX
