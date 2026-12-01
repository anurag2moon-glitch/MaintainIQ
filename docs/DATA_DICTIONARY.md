# Data dictionary

## Equipment

| Field | Type | Notes |
|---|---|---|
| id | string | Canonical unique maintenance identifier |
| sensorId | string or null | Unique normalized sensor-system identifier |
| name, category, location, manufacturer | string | Normalized descriptive values |
| installationDate | ISO date | Required valid date |
| usageHours | number | Non-negative cumulative hours |
| lastMaintenanceDate | ISO date or null | Never substituted with installation date |
| status | enum | Operational, Attention, Offline |
| createdAt, updatedAt | ISO timestamp | Local audit timestamps |

## Maintenance ticket

`id`, `equipmentId`, `faultType`, `description`, `reportedDate`, `severity`, `downtimeHours`, `contractorName`, `contractorVisitDate`, `status`, `repairCost`, `resolutionNotes`, `createdAt`, and `updatedAt`. Foreign equipment identifiers must resolve exactly. Negative downtime/cost, invalid dates, and unsupported enum values are rejected.

## Sensor reading

`id`, `sensorId`, `equipmentId`, `temperature`, `vibration`, `usageHours`, and `timestamp`. Optional measurements remain `null`; they are never replaced with zero. `equipmentId` comes from the inventory's exact sensor mapping.

## Data quality and settings

Import logs contain processed, valid, duplicate, missing, invalid, mapped, and unresolved counts. Quality issues retain source file, row, field, explanation, action, and rejected raw row. `appSettings` contains the maintenance interval and category-specific temperature, vibration, and usage thresholds. Theme/sidebar preferences use localStorage.
