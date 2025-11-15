# Software Requirements Specification (SRS)

**Project:** Online Examination System

**Document version:** 1.0

**Date:** 2025-11-15

**Authors:** Project Team

---

# 1. Introduction

## 1.1 Purpose

This SRS captures the functional and non-functional requirements for an Online Examination System (OES) that enables teachers to create and manage quizzes/exams and students to take timed, auto-scored assessments. The document serves as the authoritative requirements source for designers, developers, QA, and stakeholders during the project lifecycle.

## 1.2 Scope

The system will support: user management (Admin/Teacher/Student/Proctor), exam creation and scheduling, a question bank with multiple question types, student attempt workflows (start/resume/submit), automated scoring, result reporting, basic anti-cheating mechanisms, and exportable reports. This SRS covers an MVP and outlines optional advanced features for future phases.

## 1.3 Definitions, acronyms, and abbreviations

* OES: Online Examination System
* SRS: Software Requirements Specification
* JWT: JSON Web Token
* MCQ: Multiple Choice Question
* TF: True/False
* PII: Personally Identifiable Information
* SSO: Single Sign-On

---

# 2. Stakeholders

* **Admin** — manages organizations, users, global settings.
* **Teacher (Exam Creator)** — creates, schedules, and manages exams; reviews results.
* **Student (Test Taker)** — registers, attempts exams, views results.
* **Proctor** — optional role for supervised exams.
* **Dev/Ops/QA** — implement, deploy, and validate the system.

---

# 3. Overall description

## 3.1 Product perspective

A web-based application consisting of a frontend client (browser/PWA), backend API, persistent database, object storage for assets/recordings, and worker processes for background tasks (grading, reporting). The product is intended to be multi-tenant (support organizations/schools) and role-based.

## 3.2 Product functions (high-level)

* Register/login and role-based access
* Teacher exam creation: question bank, scheduling, randomization, grading rules
* Student exam-taking flow: timed interface, autosave, resume
* Automated scoring engine for supported question types
* Reporting and exports (CSV/PDF)
* Basic anti-cheating (tab-switch detection, copy/paste deterrence)
* Audit logging and analytics

## 3.3 User characteristics

Users are expected to be students and educators with basic computer literacy and access to modern web browsers (Chrome/Edge/Firefox). Accessibility accommodations required for users with disabilities.

## 3.4 Constraints

* Must support modern browsers on desktop & mobile (PWA friendly)
* Server-side timer enforcement (no client trust)
* Data retention & privacy per organization policy

---

# 4. Functional requirements

Each requirement uses the form: **FR-<number> — <short title>**.

## 4.1 Authentication & authorization

* **FR-001 — User registration & login.** The system shall allow users to register (email) and login using email/password or SSO where configured.
* **FR-002 — Role-based access control.** The system shall restrict actions based on user roles (Admin/Teacher/Student/Proctor).

## 4.2 User management

* **FR-003 — Admin user management.** Admins shall create/invite users and assign roles.
* **FR-004 — Profile management.** Users shall be able to edit profile fields (name, password, display preferences).

## 4.3 Exam & question management

* **FR-005 — Create/Edit/Delete Exam.** Teachers shall create, edit, view, and delete exams with metadata (title, description, start/end, time limit, attempts allowed, pass threshold).
* **FR-006 — Question bank.** Teachers shall create question items that can be reused across exams. Question types supported: MCQ (single/multiple), True/False, Short answer (exact or fuzzy), Numeric (tolerance), Fill-in-the-blank (regex), File/Essay (manual grading).
* **FR-007 — Options & scoring per question.** For MCQs, the system shall store options, correct flags, and per-option weights.
* **FR-008 — Randomization.** Teacher can enable question shuffle and option shuffle per exam.

## 4.4 Student exam flow

* **FR-009 — Enrollment/Access.** Students shall be able to view scheduled exams they are eligible to take.
* **FR-010 — Start attempt.** Students shall start an attempt during the exam window and receive an attempt token.
* **FR-011 — Timed interface.** The UI shall show a server-enforced timer; if time expires, the attempt shall auto-submit.
* **FR-012 — Autosave & reconnection.** Student responses shall be auto-saved periodically and allow resume if disconnected (within exam window).
* **FR-013 — Submit attempt.** Students shall be able to submit before time ends; the server validates idempotency.

## 4.5 Grading & results

* **FR-014 — Automated scoring.** The system shall automatically grade supported question types and compute total score.
* **FR-015 — Manual grading.** Teachers shall be able to grade essay/file questions manually and finalize scores.
* **FR-016 — Result visibility.** Teachers can configure whether results and per-question feedback are visible to students immediately or after manual review.

## 4.6 Reporting & analytics

* **FR-017 — Per-student reports.** Teachers can view exportable score reports per student.
* **FR-018 — Item analysis.** The system shall provide per-question statistics (avg score, difficulty, discrimination—optional advanced feature).

## 4.7 Security & audit

* **FR-019 — Audit logs.** The system shall record events: exam create/edit/delete, attempt start/submit, grading actions.
* **FR-020 — Anti-cheating heuristics.** The system shall detect visibility changes (tab-switch), limit paste/copy actions (UI-level deterrent), and flag suspicious behavior.

---

# 5. Non-functional requirements

Each requirement uses the form: **NFR-<number> — <short title>**.

## 5.1 Performance & scalability

* **NFR-001 — Concurrency.** The system shall support X concurrent test-takers in the MVP environment (set target per deployment; e.g., 5,000 concurrent) and be horizontally scalable.
* **NFR-002 — Response time.** API endpoints supporting test-taking shall respond within 300ms under normal load.

## 5.2 Availability & reliability

* **NFR-003 — Uptime.** Target 99.9% uptime for the application layer (excluding scheduled maintenance).
* **NFR-004 — Fault tolerance.** Graceful handling of partial failures (e.g., DB failover, worker restarts).

## 5.3 Security

* **NFR-005 — Transport security.** TLS 1.2+ for all network traffic.
* **NFR-006 — Data at rest.** Sensitive PII and recordings encrypted at rest.
* **NFR-007 — OWASP.** Application to adhere to OWASP Top 10 best practices.

## 5.4 Privacy & compliance

* **NFR-008 — Consent management.** Explicit consent flows for recordings and proctoring features.
* **NFR-009 — Data retention.** Configurable retention policy for PII and recordings.

## 5.5 Usability & accessibility

* **NFR-010 — Accessibility.** Meet WCAG AA standards for core flows.
* **NFR-011 — Internationalization.** Support UTF-8 content and provide i18n hooks (MVP: English only).

## 5.6 Maintainability & operability

* **NFR-012 — Observability.** Instrumentation for metrics, logging, and tracing (Prometheus/Sentry/Grafana or equivalent).
* **NFR-013 — CI/CD.** Pipeline with automated tests and gated deployments.

---

# 6. Use cases

Use case templates show actors, preconditions, main flow, alternate flows, and postconditions.

## UC-001 — Teacher creates an exam

**Actors:** Teacher
**Preconditions:** Teacher is authenticated and authorized.
**Main flow:**

1. Teacher navigates to Exams → Create.
2. Teacher enters exam metadata (title, time limit, window, attempt rules).
3. Teacher adds existing questions from question bank or creates new questions.
4. Teacher sets grading & randomization options and saves.
   **Postconditions:** Exam is created and visible in teacher's dashboard.

## UC-002 — Student takes an exam

**Actors:** Student
**Preconditions:** Student is enrolled and the exam is active.
**Main flow:**

1. Student opens exam and starts attempt.
2. Server issues attempt token and records start time.
3. Student answers questions; responses autosave periodically.
4. Student submits attempt or time expires and server auto-submits.
5. System grades attempt and records final score.
   **Postconditions:** Attempt status is 'graded' (if auto-gradable) or 'awaiting manual grading'.

## UC-003 — Teacher reviews results

**Actors:** Teacher
**Preconditions:** Exam has at least one submitted attempt.
**Main flow:**

1. Teacher opens exam → Results.
2. Teacher inspects per-student and per-question metrics.
3. Teacher grades any manual questions and publishes results if required.
   **Postconditions:** Final scores released according to visibility rules.

---

# 7. User stories & acceptance criteria (sample)

### US-001 (Teacher) — Create MCQ exam

**Story:** As a teacher, I want to create an exam with MCQ questions, so that I can assess my students automatically.
**Acceptance Criteria:**

* Teacher can add at least 10 MCQ questions with 4 options each.
* At least one option per question must be marked correct.
* The exam can be scheduled with start and end datetimes.
* The created exam appears on teacher's exam list.

### US-002 (Student) — Start & submit attempt

**Story:** As a student, I want to start an exam and submit answers so that I receive a result.
**Acceptance Criteria:**

* Student can start attempt only during exam window.
* Timer is shown and enforced server-side.
* Responses are autosaved every 15 seconds.
* Student can submit early; the server computes and stores the score.

---

# 8. Data requirements

* Users table with hashed passwords, roles, and profile metadata.
* Exams, Questions, Options, Exam–Question mapping, Attempts, Responses, Audit logs.
* All timestamps stored in UTC with timezone metadata.

---

# 9. External interfaces

## 9.1 User interfaces

* Responsive web UI; distinct flows for Admin/Teacher/Student.

## 9.2 APIs

* RESTful JSON API with token-based auth (JWT). OpenAPI spec to be provided in later phases.

## 9.3 Storage

* Relational DB (Postgres) for structured data; object storage (S3-compatible) for large assets and recordings.

---

# 10. Constraints and assumptions

* Assume users will use modern browsers; system will not attempt to fully prevent determined cheating without secure browser mode.
* Time synchronization assumes server time authoritative; client clocks may differ.
* PII storage and proctoring recordings require explicit consent per local laws.

---

# 11. Acceptance criteria for MVP

* Teachers can create exams with MCQ & TF questions and schedule them.
* Students can attempt exams, with time enforcement and autosave.
* System performs automated scoring for supported question types.
* Teachers can view and export reports (CSV).
* Basic audit logs and role-based access implemented.

---

# 12. Priority & roadmap mapping (high level)

* **MUST (MVP):** Authentication, Exam CRUD, MCQ/TF question types, Student attempt flow, automated scoring, reports export.
* **SHOULD:** Autosave/resume, short answer & numeric grading, basic anti-cheating flags.
* **COULD:** Proctoring, plagiarism detection, advanced psychometrics.
* **WON'T (now):** Native secure browser, video analytics beyond simple recording.

---

# 13. Risks

* Cheating risk for high-stakes exams without secure environment.
* Data privacy and legal compliance for recording and retention.
* Scaling under unexpected high concurrency.

---

# 14. Next steps

1. Review and sign-off with stakeholders on this SRS.
2. Produce user interface wireframes and storyboards for core flows.
3. Create a prioritized backlog with epics and sprint-ready user stories.
4. Prepare the initial database schema and API contract (OpenAPI).

---

# Appendix A — Glossary

* **Attempt token:** Temporary token identifying a single student attempt session.
* **Item analysis:** Statistical analysis of question performance across students.

# Appendix B — Traceability matrix (high-level)

This SRS maps to initial product epics; traceability artifacts (requirements → user stories → test cases) will be maintained in the project tracker (e.g., Jira).

---

*End of SRS v1.0*
