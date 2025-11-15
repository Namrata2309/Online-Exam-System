# System Design — Online Examination System

**Document:** System Design (High-level & Low-level) with PlantUML diagrams

**Date:** 2025-11-15

---

## Overview

This document converts the SRS into architectural blueprints and lower-level component interactions. It includes a high-level component diagram and a key sequence diagram (student attempt flow) expressed in PlantUML so you can render diagrams immediately.

---

## High-level architecture (text)

* Clients: Browser / PWA (Student, Teacher, Admin)
* CDN + Load Balancer
* Frontend App (React) served as static assets
* API Layer: stateless app servers (Node.js / NestJS)
* Auth Service (JWT + optional SSO)
* Database: PostgreSQL (relational) for core data
* Cache / Fast-store: Redis (sessions, locks, autosave buffer)
* Object storage: S3-compatible for assets & recordings
* Background workers: grading, report generation, video processing (BullMQ/RabbitMQ)
* Real-time server: WebSocket gateway (Socket.IO) for proctoring & heartbeat
* Observability: Prometheus, Grafana, Sentry, ELK

---

## PlantUML — Component Diagram

```plantuml
@startuml
!define AWSPUML https://raw.githubusercontent.com/awslabs/aws-icons-for-plantuml/v14.0/Advanced/AWSPUML
skinparam componentStyle rectangle

package "Edge" {
  [User Browser] as Browser
  [CDN] as CDN
}

package "Ingress" {
  [Load Balancer] as LB
}

package "Application" {
  [Frontend Static] as Frontend
  [API Servers] as API
  [WebSocket Gateway] as WS
  [Background Workers] as Workers
}

package "Data & Services" {
  [Postgres DB] as Postgres
  [Redis Cache] as Redis
  [Object Storage (S3)] as S3
  [Auth Service] as Auth
  [Queue (BullMQ/Rabbit)] as Queue
}

package "Observability" {
  [Prometheus] as Prom
  [Grafana] as Grafana
  [Sentry] as Sentry
}

Browser --> CDN : GET static assets
CDN --> LB : Route requests
LB --> Frontend : serve SPA
LB --> API : /api/*
Browser --> WS : ws:// (attempt token)
API --> Postgres : queries
API --> Redis : sessions / autosave
Workers --> Postgres : read/write attempts
Workers --> S3 : upload recordings / retrieve assets
API --> Auth : token validation
API --> Queue : enqueue grading tasks
Workers --> Queue : consume tasks
API --> Sentry : report errors
API --> Prom : expose metrics
Prom --> Grafana : visualize

@enduml
```

---

## PlantUML — Sequence Diagram: Student Attempt Flow

```plantuml
@startuml
actor Student
participant "Browser (SPA)" as Browser
participant "API Server" as API
participant "Redis" as Redis
participant "Postgres DB" as Postgres
participant "WebSocket Gateway" as WS
participant "Background Worker" as Worker

Student -> Browser: Open Exam page
Browser -> API: GET /api/exams/:id (auth)
API -> Postgres: fetch exam metadata
Postgres --> API: exam data
API --> Browser: exam data + attempt availability

Student -> Browser: Click Start Attempt
Browser -> API: POST /api/exams/:id/attempts
API -> Auth: validate user token
Auth --> API: ok
API -> Postgres: create attempt record (status=in_progress, started_at)
Postgres --> API: attempt id
API -> Redis: set attempt_lock & timer (ttl)
API --> Browser: attempt token + initial question set
Browser -> WS: connect(ws?attempt_token=...)
WS --> API: validate attempt token
API --> WS: connected ack

-- During exam --
Browser -> API: POST /api/attempts/:id/response {q, answer}
API -> Redis: cache autosave (latest responses)
API -> Postgres: persist response (async batch or immediate)
Redis --> API: ack autosave
API --> Browser: ack saved
Browser -> WS: heartbeat (every 10s)
WS -> API: record heartbeat (for visibility/tab-switch)

-- Submit --
Student -> Browser: Click Submit
Browser -> API: POST /api/attempts/:id/submit
API -> Postgres: mark attempt submitted, set status=submitted
API -> Queue: enqueue grading job (attempt_id)
API -> Redis: delete attempt_lock
API --> Browser: submission ack

Worker -> Queue: get grading job
Worker -> Postgres: load responses & questions
Worker -> Postgres: compute per-question scores
Worker -> Postgres: update attempt score, status=graded
Worker -> API: (optional) notify via push/webhook

Browser -> API: GET /api/attempts/:id/result
API -> Postgres: fetch graded result
API --> Browser: final result

@enduml
```

---

## Low-level design notes

* Use JWTs for stateless auth; keep refresh tokens in Redis.
* Timer enforcement must be server authoritative; store started_at and compute remaining time server-side.
* Autosave: write to Redis every X seconds and flush to Postgres every N minutes or on significant events.
* Idempotency: submit endpoint must check `submitted_at` to avoid double grading.
* Background workers must be idempotent; use job dedup keys and attempt idempotency guards.

---

## Next artifacts you can ask for

* Detailed database schema with constraints and indices (DDL + migration scripts)
* OpenAPI spec for the API endpoints
* Component-level sequence diagrams for teacher flows (create exam, grade manual)
* Deployment diagrams (K8s + Helm)

---

*End of System Design document*
