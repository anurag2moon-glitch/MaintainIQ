# MaintenIQ

MaintenIQ is a browser-only smart building maintenance system for importing imperfect CSV datasets, resolving equipment and sensor identifiers, tracking equipment/tickets/readings, and generating transparent maintenance priorities.

## Run locally

```bash
npm install
npm run generate:data
npm run dev
```

Open `http://localhost:3000`. On the first visit the same validation and cleaning pipeline used by manual imports processes the bundled synthetic datasets and saves valid records and cleaning logs to IndexedDB.

## Verification

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run start
```

## Vercel deployment

No environment variables or external services are required.

```bash
npx vercel
npx vercel --prod
```

All records remain in the current browser. Use **Settings → Download backup** before clearing browser storage or moving to another device. The datasets, thresholds, and recommendations are synthetic demonstrations, not certified safety assessments.
