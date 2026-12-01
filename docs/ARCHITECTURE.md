# MaintenIQ architecture

MaintenIQ is a statically deployable Next.js App Router application. Every database, cleaning, analytics, scoring, export, and report operation runs in the browser.

```mermaid
flowchart TD
  A[Three raw CSV files] --> B[Papa Parse]
  B --> C[Zod and custom validation]
  C --> D[Normalization and duplicate detection]
  D --> E[Exact sensor-to-equipment mapping]
  E --> F[Transactional Dexie persistence]
  F --> G[Shared analytics engine]
  F --> H[Priority and recommendation engine]
  G --> I[Dashboard, charts and reports]
  H --> I
  F --> J[CSV exports and JSON backup]
```

## Boundaries

- `lib/db.ts`: versioned IndexedDB schema, cascade deletion, backup and restore.
- `lib/importer.ts`: parsing, validation, normalization, deduplication, quarantine and identifier resolution.
- `lib/priority.ts`: exact five-factor scoring and evidence generation.
- `lib/analytics.ts`: shared metrics and chart aggregations.
- `lib/exports.ts`: browser downloads.
- `components/app.tsx`: shell, navigation, global search, theme and responsive sidebar.
- `components/pages.tsx`: database-backed pages and validated CRUD forms.

No component accesses IndexedDB during server rendering. Dexie reactive queries make CRUD, import, restore, reset, and setting changes update analytics and scores automatically.
