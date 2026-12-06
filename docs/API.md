# MediCare — REST API reference

Base URL: `http://localhost:4000/api` · All bodies are JSON · Import [`MediCare.postman_collection.json`](./MediCare.postman_collection.json) into Postman (run the **Auth** folder first; tokens are stored automatically).

**Auth:** every endpoint except `register`, `login` and `health` needs `Authorization: Bearer <JWT>`.
The JWT carries `{ id, email, role }`; the server re-loads the user on each request, so a deactivated account is rejected immediately.

**Errors** always look like:

```json
{ "status": 409, "message": "Slot already booked, please pick another", "timestamp": "2026-12-06T10:00:00.000Z" }
```

Validation errors (400) add `details: [{ field, message }]`. Status codes: `400` invalid input / business rule, `401` not logged in, `403` wrong role or not your record, `404` not found (also used to avoid leaking other users' records), `409` conflict (double booking, duplicate email, duplicate prescription).

**Lists** accept `page` (default 1) and `limit` (default 10, max 100) and return `{ items, pagination: { page, limit, total, totalPages } }`. Text search (`q`) is a case-insensitive partial match.

| Method | Path | Roles | Notes |
|---|---|---|---|
| GET | `/health` | public | API + DB health |
| **Auth** | | | |
| POST | `/auth/register` | public | Patient self-registration (name, email, password ≥6 with letter+digit, 10-digit phone) |
| POST | `/auth/login` | public | `{ email, password, role? }` → `{ token, user }`; rate-limited |
| POST | `/auth/logout` | any | Stateless; client discards token |
| GET | `/auth/me` | any | Profile incl. doctor / patient details |
| PUT | `/auth/me` | any | Update name/phone + patient health info or doctor practice details & timings |
| PUT | `/auth/change-password` | any | `{ currentPassword, newPassword }` |
| **Doctors** | | | |
| GET | `/doctors` | PATIENT, ADMIN | `q` (name / specialization / **symptom**), `specialization`, `minFee`, `maxFee`, `minRating`, `minExperience`, `availability=today\|tomorrow`, `sort=rating\|fee_asc\|fee_desc\|experience` · each item has `nextSlot` |
| GET | `/doctors/specializations` | PATIENT, ADMIN | Distinct specializations with counts (filter chips) |
| GET | `/doctors/:id` | PATIENT, ADMIN | Profile, timings, reviews, next slot |
| GET | `/doctors/:id/slots?date=` | PATIENT, ADMIN | Live slot board `[{ time, status: available\|booked\|past }]` |
| GET | `/doctors/:id/availability?month=YYYY-MM` | PATIENT, ADMIN | Per-day `available\|full\|off\|past\|closed` for the calendar |
| **Appointments** | | | |
| POST | `/appointments` | PATIENT, ADMIN | `{ doctorId, date, time, reason }` (+`patientId` for admin). R1/R2/R3/R9 enforced |
| GET | `/appointments` | PATIENT, DOCTOR, ADMIN | Scoped to caller. `scope=upcoming\|past\|all`, `status`, `q`, `date`, `doctorId` |
| GET | `/appointments/queue?date=` | DOCTOR | Today's queue in slot order with counts |
| GET | `/appointments/:id` | owner, ADMIN | |
| PATCH | `/appointments/:id/cancel` | PATIENT (own), ADMIN | Only `CONFIRMED` |
| PATCH | `/appointments/:id/reschedule` | PATIENT (own), ADMIN | `{ date, time }` — same rules as booking |
| PATCH | `/appointments/:id/status` | DOCTOR (own), ADMIN | `{ status: COMPLETED\|NO_SHOW }`, not for future visits |
| **Prescriptions** | | | |
| POST | `/prescriptions` | DOCTOR (own patient), ADMIN | `{ appointmentId, diagnosis, notes, items[], labTestIds[] }` — visit must be `COMPLETED` (R5); one per visit |
| PUT | `/prescriptions/:id` | DOCTOR (own), ADMIN | Replace items / notes; can order more lab tests |
| GET | `/prescriptions` | all | Patient: own · Doctor: own · Pharmacist/Admin: all. `q` searches patient, doctor, diagnosis, medicine |
| GET | `/prescriptions/:id` | scoped | Includes items with live stock, ordered lab tests and pharmacy orders |
| **Medicines** | | | |
| GET | `/medicines` | all | `q`, `category`, `stock=low\|out\|in\|expired\|expiring`, `sort`, `includeInactive` (staff) |
| GET | `/medicines/categories` | all | |
| GET | `/medicines/alerts` | PHARMACIST, ADMIN | Low-stock (<10), out-of-stock, expired, expiring in 30 days |
| GET | `/medicines/:id` | all | |
| POST | `/medicines` | PHARMACIST, ADMIN | name, category, price ≥0, stock ≥0, expiryDate |
| PUT | `/medicines/:id` | PHARMACIST, ADMIN | Partial update (also `isActive: true` to restore) |
| DELETE | `/medicines/:id` | PHARMACIST, ADMIN | **Soft delete** (`is_active=false`) — history kept |
| **Orders** | | | |
| POST | `/orders` | PATIENT | `{ items: [{ medicineId, quantity }], prescriptionId?, deliveryAddress? }` — atomic stock decrement; fails with `Only X left in stock` / `out of stock` / `expired` (R4, R8) |
| GET | `/orders` | PATIENT (own), PHARMACIST, ADMIN | `status`, `q` (order #, patient, medicine) |
| GET | `/orders/:id` | scoped | |
| PATCH | `/orders/:id/status` | PHARMACIST, ADMIN | `PENDING → DELIVERED` or `→ CANCELLED` (restocks) |
| PATCH | `/orders/:id/cancel` | PATIENT (own) | Pending only; restocks |
| **Lab** | | | |
| GET | `/lab-tests` | all | Catalogue with price & turnaround |
| POST | `/lab-bookings` | PATIENT, DOCTOR | Patient books for self; doctor orders for own patient (`appointmentId`) |
| GET | `/lab-bookings` | PATIENT (own), DOCTOR (ordered by them), ADMIN | `status`, `q` |
| PATCH | `/lab-bookings/:id/status` | ADMIN | Strictly forward: `BOOKED → SAMPLE_COLLECTED → REPORT_READY` (+ `resultSummary`) |
| GET | `/lab-bookings/:id/report` | scoped | PDF report (generated on demand) |
| **Reviews** | | | |
| POST | `/reviews` | PATIENT | Only for own `COMPLETED` visit, once per visit; updates doctor rating |
| **Dashboards** | | | |
| GET | `/dashboard/patient` | PATIENT | KPIs, next appointment, recent visits, notifications |
| GET | `/dashboard/doctor` | DOCTOR | KPIs, today's queue, upcoming |
| GET | `/dashboard/pharmacist` | PHARMACIST, ADMIN | Stock KPIs, pending orders, items needing attention |
| GET | `/dashboard/admin` | ADMIN | KPIs, 7-day appointments, patients by department, 7-day revenue, latest appointments, low stock, recent registrations |
| **Admin** | | | |
| GET / POST | `/admin/doctors` | ADMIN | List (`q`, `status=listed\|hidden`) / create doctor account + profile |
| PUT | `/admin/doctors/:id` | ADMIN | Edit profile, fee, timings |
| PATCH | `/admin/doctors/:id/listing` | ADMIN | `{ isAvailable }` — hide/show in search (R9) |
| GET / POST | `/admin/patients` | ADMIN | List (`q`, `status=active\|inactive`) / register patient |
| PUT | `/admin/patients/:id` | ADMIN | Edit patient |
| POST | `/admin/pharmacists` | ADMIN | Create pharmacist account |
| PATCH | `/admin/users/:id/status` | ADMIN | `{ isActive }` — soft (de)activation of any account |
| GET | `/admin/export?type=` | ADMIN | CSV: `appointments\|patients\|doctors\|orders` |
