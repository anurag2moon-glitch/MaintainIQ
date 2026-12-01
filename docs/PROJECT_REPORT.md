# MaintenIQ — Smart Building Maintenance System

## Abstract

MaintenIQ is a browser-only facilities maintenance dashboard that imports imperfect equipment, ticket, and sensor data; resolves canonical asset identifiers; and produces transparent inspection recommendations. All records are synthetic and remain in browser IndexedDB.

## Problem and objectives

Facilities teams commonly have disconnected sensor and maintenance identifiers. The system standardizes identifiers, reports quality issues, joins records through a canonical equipment ID, and ranks assets using reproducible evidence. Objectives are local persistence, explainable prioritization, operational analytics, CSV/JSON exports, and deployment with no backend.

## Technology stack and architecture

Next.js App Router, TypeScript, Tailwind CSS, Dexie/IndexedDB, Papa Parse, Zod, React Hook Form, Sonner, date-fns, Recharts, Lucide, and Vitest are used. There are no credentials, APIs, cloud databases, or server-side writes.

```mermaid
flowchart TD
  A[Equipment CSV] --> D[Parse, validate and clean]
  B[Maintenance CSV] --> D
  C[Sensor CSV] --> D
  D --> E[Canonical ID resolution]
  E --> F[IndexedDB: MaintenIQDatabase]
  F --> G[Analytics and priority engine]
  G --> H[Next.js dashboard, exports and print report]
```

```mermaid
flowchart LR
  P[Parse CSV] --> V[Required fields and type validation]
  V --> N[Normalize identifiers/text]
  N --> X[Remove exact duplicates]
  X --> M[Map sensor ID to equipment ID]
  M --> Q[Quarantine unresolved rows]
  M --> I[Transactional IndexedDB import]
```

```mermaid
erDiagram
  EQUIPMENT ||--o{ TICKETS : has
  EQUIPMENT ||--o{ READINGS : has
  IMPORT_LOGS ||--o{ QUALITY_ISSUES : records
  EQUIPMENT { string id PK string sensorId }
  TICKETS { string id PK string equipmentId FK }
  READINGS { string id PK string equipmentId FK }
```

```mermaid
flowchart TD
  A[Equipment] --> B[Recent repeat faults: max 30]
  A --> C[90-day downtime: max 25]
  A --> D[Latest sensor anomaly: max 20]
  A --> E[Usage since maintenance: max 15]
  A --> F[Overdue maintenance: max 10]
  B --> G[Score 0–100 and deterministic rank]
  C --> G
  D --> G
  E --> G
  F --> G
  G --> H[Evidence-backed recommendation]
```

## Database and data cleaning

The versioned `MaintenIQDatabase` contains equipment, tickets, readings, import logs, quality issues, and settings. Indexed fields support identifiers, equipment, status, severity, dates, and sensor IDs. Deleting an asset cascades related tickets and readings in a transaction after confirmation.

CSV parsing supports headers, empty lines and whitespace trimming. Cleaning normalizes IDs (for example, `eq-001` to `EQ001`), validates required fields, removes exact duplicate IDs, and shows rejected records. The supplied raw files intentionally include duplicates, malformed dates, unknown IDs, negative downtime, missing values, and capitalization/spacing issues.

## Priority algorithm and findings

The deterministic score is the sum of repeated faults (30), 90-day downtime (25), recent temperature/vibration anomalies (20), usage (15), and overdue maintenance (10). Levels are Critical 80–100, High 60–79.9, Medium 30–59.9, and Low below 30. Missing/stale measurements are warnings rather than evidence of health. The generator creates 20 equipment, 103 maintenance, and 203 sensor rows. After duplicate removal and quarantine, the initial database contains 20 assets, 100 tickets, and 200 readings. Dashboard findings are computed at runtime rather than hardcoded.

## Functionality, limitations and future scope

The application provides responsive dashboard analytics, detail charts, CRUD actions, browser-local persistence, priority evidence, imports, CSV/JSON exports, print-to-PDF reports, backups/restores, and local data reset. It is a demonstration: readings and thresholds are synthetic and not industrial safety advice. Future versions could add authenticated multi-site synchronization, certified calibration models, attachments, and notification workflows.

## Academic exports

Open Reports to download inventory, tickets, recommendations, or the full JSON backup. Use **Print / save PDF** to make the formatted browser report. The Data Import page exposes the raw sample CSV files and imports with cleaning feedback.
