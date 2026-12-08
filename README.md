# MediCare — Smart Hospital & Pharmacy Management System

A working multi-role hospital & pharmacy web app: **patients** search doctors and book live slots, **doctors** run their daily queue and write digital prescriptions, **pharmacists** manage medicine stock and fulfil orders, and **admins** see the whole hospital on a live dashboard.
Every screen is backed by real REST APIs and a PostgreSQL database — no hard-coded data.

▶ **Demo video:** [Watch the walkthrough on Google Drive](https://drive.google.com/file/d/1mpr10bCU4t3f38bEkYWCpgLKwCmqGpnz/view?usp=sharing)

> **Core flow (all live):** Priya searches *Cardiologist* → books Dr. Rao's 11:00 slot (double-booking impossible) → Dr. Rao marks the visit *Complete* and writes a prescription → Priya orders the medicines (stock drops) → the admin dashboard counts update.

![Admin dashboard](docs/screenshots/18-admin-dashboard.png)

---

## Tech choices

| Layer | Choice | Version |
|---|---|---|
| Frontend | **React** + Vite, React Router, Tailwind CSS, React Hook Form, Recharts, Axios, lucide-react, react-hot-toast | React 19.3 · Vite 8.4 · Router 7.18 · Tailwind 4.3 · Recharts 3.11 |
| Backend | **Node.js + Express**, Prisma ORM, Zod validation, JWT (jsonwebtoken), bcryptjs, helmet, express-rate-limit, PDFKit | Node ≥ 22.9 (built on 24) · Express 5.3 · Prisma 6.19 · Zod 4.6 |
| Database | **PostgreSQL** (Docker image `postgres:16-alpine`) | PostgreSQL 16 (works on 15+) |
| Tooling | Docker Compose, Postman collection, end-to-end API test script | |

---

## Demo logins

| Role | Email | Password | What to try |
|---|---|---|---|
| Admin | `admin@medicare.in` | `admin123` | Overview dashboard + charts, CSV export, add/edit/hide doctors, (de)activate patients, lab desk |
| Doctor | `dr.rao@medicare.in` | `doctor123` | Today's queue → *Complete* → write prescription (+ order lab tests) |
| Patient | `priya@medicare.in` | `patient123` | Find doctor → book slot → view Rx → order medicines → book lab test / download report |
| Pharmacist | `pharma@medicare.in` | `pharma123` | Stock with low-stock / expired alerts, order fulfilment |

Pick the matching **role** on the login screen (or click a demo account to auto-fill). All other seeded doctors use `doctor123`, all other patients `patient123`.

**How staff accounts are created:** public registration creates **patients only**. Doctor and pharmacist accounts are created by an admin (Admin → Doctors → *Add doctor*, or `POST /api/admin/pharmacists`) or come from the seed.

---

## Setup (≈10 minutes)

**Prerequisites:** Node.js **22.9 or newer** (`node -v`) and Docker Desktop **running** (or a local PostgreSQL 15+). No other installs; nothing is deployed, everything runs on localhost.
Run the commands below in a terminal (macOS/Linux/Git Bash shown; Windows differences are noted).

**1) Clone and start PostgreSQL** — localhost:5432, user/password `postgres`/`postgres`, db `medicare`

```bash
git clone https://github.com/Jatin-Jain-123/medicare-jatin.git
cd medicare-jatin
docker compose up -d --wait      # --wait returns once the DB is healthy
```

**2) Install the backend**

```bash
cd backend
cp .env.example .env             # Windows CMD/PowerShell: copy .env.example .env
npm install                      # also generates the Prisma client
```

**3) Load the data — pick one**

*A. Fresh demo data (recommended)* — dates are generated around **today**, so the doctor's queue, the booking calendar and the 7-day charts are populated:

```bash
npx prisma migrate deploy        # create tables + constraints
npm run db:seed                  # demo users, doctors, medicines, appointments…
```

*B. Restore the submitted dump* `database/medicare_dump.sql` (schema + data, run from the repo root):

```bash
# macOS / Linux / Git Bash
docker exec -i medicare-db psql -U postgres -d medicare < database/medicare_dump.sql

# Windows PowerShell / CMD
docker cp database/medicare_dump.sql medicare-db:/tmp/medicare_dump.sql
docker exec medicare-db psql -U postgres -d medicare -f /tmp/medicare_dump.sql

# Local PostgreSQL instead of Docker
createdb -U postgres medicare
psql -U postgres -d medicare -f database/medicare_dump.sql
```

> The dump was taken on **6 Dec 2026**, so its "today" appointments carry that date. After restoring it, run `npm run db:seed` in `backend/` if you want the data moved to the current date.

**4) Start the API** — http://localhost:4000/api (check http://localhost:4000/api/health → `"db":"up"`)

```bash
npm run dev                      # inside backend/
```

**5) Start the web app in a second terminal** — open **http://localhost:5173**

```bash
cd medicare-jatin/frontend
npm install
npm run dev
```

Log in with a [demo account](#demo-logins). On the login screen, select the matching role or click a demo account to auto-fill it.

The Vite dev server proxies `/api` to `localhost:4000`, so no frontend `.env` is needed. To point at another API, copy `frontend/.env.example` to `.env` and set `VITE_API_URL`.

| Service | Port | Config |
|---|---|---|
| PostgreSQL | 5432 | `docker-compose.yml` |
| API | 4000 | `backend/.env` (`DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `APP_TIMEZONE`) |
| Web | 5173 | `frontend/vite.config.js`, optional `frontend/.env` |

**Useful scripts (backend):**

| Command | What it does |
|---|---|
| `npm run db:seed` | Wipe all tables and re-seed. **Seed dates are relative to today**, so the queue, calendar and 7-day charts always look current. |
| `npm run db:reset` | Drop → re-apply migrations → seed |
| `npm run test:api` | 32 end-to-end checks of every business rule against the running API (run right after `db:seed`) |

**Troubleshooting**

| Symptom | Fix |
|---|---|
| `bad option: --env-file-if-exists` | Node is older than 22.9. Install the current Node LTS. |
| `docker compose` fails with "port 5432 is already allocated" | A local PostgreSQL is already using 5432. Stop it, or change the mapping in `docker-compose.yml` to `"5433:5432"` and the port in `DATABASE_URL` in `backend/.env` to `5433`. |
| `failed to connect to the docker API` | Docker Desktop isn't running. Start it and repeat step 1. |
| Port 4000 or 5173 is in use | Change `PORT` in `backend/.env` (and the proxy target in `frontend/vite.config.js`), or stop the other process. Vite picks the next free port on its own. |
| Login says "Invalid email or password" | Data isn't loaded. Run step 3. |
| Login says "This account is not a … account" | Select the correct role on the login screen. |
| Today's queue / calendar looks empty | You restored the dump on a later date. Run `npm run db:seed` in `backend/`. |

---

## Features

**Auth & RBAC (M1)**
- Register (patient) with validation: email format, unique email, 10-digit Indian mobile, password ≥ 6 with a letter + digit.
- Login returns a JWT `{ id, email, role }`. Passwords are bcrypt-hashed. Each role lands on its own dashboard, and logout clears the token.
- **Every API checks the role on the backend** (401 when not logged in, 403 for the wrong role). Rows are scoped by the JWT user, so a patient only ever sees their own appointments, prescriptions, orders and lab bookings, and a doctor sees only their own queue and patients. The frontend also guards routes and shows a 403 page.

**Doctors (M2)** — search by name, specialization **or symptom** ("fever" → General Physician, "rash" → Dermatologist). Filters: specialization, fees range, rating, experience, availability today/tomorrow. Sort by rating, fees or experience. 10 per page. Each card shows the **next available slot** computed live. The profile page shows bio, qualifications, timings and reviews.

**Appointments (M3)** — the calendar is coloured by live availability (available / fully booked / weekly off), with a slot grid from the API and booked slots disabled. Flow: reason → confirmation showing the appointment ID. My Appointments has Upcoming/Past filters with cancel, reschedule, view Rx and rate-your-visit. Doctor: today's queue in slot order with *Complete* / *No-show*. Admin: search, cancel or reschedule any appointment.

**Prescriptions (M4)** — the doctor searches the medicine master and sets dose, frequency, duration, quantity (auto-suggested), diagnosis and advice. They can also **order lab tests** from the same screen. The prescription is linked to the appointment and patient, with a print-friendly view (*Download / Print PDF*).

**Pharmacy (M5)** — medicine CRUD with soft delete and restore. Stock badges: low stock (< 10), out of stock, expired, expiring in 30 days, plus an alerts panel. The patient has a cart and can **order straight from a prescription**. Stock is decremented atomically on order. The pharmacist fulfils orders (Pending → Delivered), and cancelling an order restocks it.

**Lab tests (M6)** — a catalogue with price and turnaround time. The patient books a test and tracks it (Booked → Sample collected → Report ready). The admin lab desk advances the status. A **PDF report** is generated on download.

**Dashboards (M7)** — Patient: KPIs, next appointment, quick actions, recent visits and notifications. Doctor: queue and stats. Pharmacist: stock KPIs and pending orders. Admin: KPIs, appointments over the last 7 days (bar), patients by department (donut), revenue over 7 days (stacked bar), latest appointments, low stock, recent registrations, **CSV export**, and doctor/patient management.

**Common (M8)** — responsive layout (sidebar on desktop, drawer on mobile), skeleton loaders, empty and error states with retry, toasts, inline form errors (validated in the browser **and** by Zod on the server), a 404 page, and profile edit + change password. Doctors can edit their own fee, specialization and weekly timings.

---

## Business rules (enforced on the backend)

| # | Rule | Implementation |
|---|---|---|
| R1 | No double-booking | Service check → **409 "Slot already booked"**, plus a **partial unique index** `(doctor_id, date, slot_time) WHERE status <> 'CANCELLED'`. If two requests race, the DB rejects the second (verified by a concurrent test). |
| R2 | No past dates, weekly offs or times outside the doctor's timings | 400 "Invalid date/slot…", slots generated from the doctor's `timings` JSON |
| R3 | Completed visits can't be cancelled or rescheduled; a patient can't hold two appointments at the same time | 400 / 409 + second partial unique index on `(patient_id, date, slot_time)` |
| R4 | Stock never negative | One transaction with a conditional `UPDATE … SET stock = stock - qty WHERE stock >= qty`, plus `CHECK (stock >= 0)` → 400 **"Only X left in stock"**. Any failing line rolls back the whole order. |
| R5 | Prescription only for an existing, completed visit of **that** doctor's patient | 404 / 403 / 400; one prescription per appointment (unique) |
| R6 | Data isolation | Every query is scoped by the JWT user. Other users' records return 404 (never leaked). |
| R7 | Unique email, valid phone | DB unique + Zod → 409 / 400 |
| R8 | Expired medicines can't be ordered | 400 + "Expired" badge and alert for the pharmacist |
| R9 | Hidden (unlisted) or deactivated doctor | Removed from search, 404 on booking |
| R10 | Pagination & case-insensitive partial search on every list | `page`/`limit` + `ILIKE`-style Prisma filters |

### Edge cases

- **Two patients book the same slot at the same moment:** both pass the service check, but the partial unique index lets only one insert succeed. The other gets **409** and the UI refreshes the slot grid. Covered by `npm run test:api`.
- **Doctor deactivated after bookings exist:** the doctor disappears from search and new bookings are refused. Existing confirmed appointments are **kept** (not silently cancelled). Patients still see them and can cancel or reschedule, and the admin sees how many are pending when hiding the doctor.
- **Deleting a medicine that appears in prescriptions:** this is a **soft delete** (`is_active = false`). It is hidden from ordering and prescribing, but old prescriptions and orders keep their full history. Clinical FKs use `ON DELETE RESTRICT`.
- **Account deletion vs history:** accounts are never hard-deleted. Admins **deactivate** them (`is_active = false`). The user can't log in, their existing token stops working on the next request, and appointments, prescriptions and orders remain intact for medical records.
- **Cart quantity above stock:** the UI warns, and the server is the source of truth. Ordering 5 when only 3 are left fails with "Only 3 left in stock", and nothing is decremented.
- **Lab status can't skip steps** (Booked → Report ready is rejected).
- **Time zone:** "today", slot expiry and dashboards use `APP_TIMEZONE` (default `Asia/Kolkata`), independent of server or DB timezone.

---

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/01-login.png) Login + role selection | ![Patient dashboard](docs/screenshots/02-patient-dashboard.png) Patient dashboard |
| ![Find doctors](docs/screenshots/03-find-doctors.png) Search, filter, sort | ![Booking](docs/screenshots/05-book-appointment.png) Live slot booking |
| ![Doctor queue](docs/screenshots/08-doctor-queue.png) Doctor — today's queue | ![Write Rx](docs/screenshots/09-write-prescription.png) Prescription editor |
| ![Prescription](docs/screenshots/10-prescription.png) Printable prescription | ![Cart](docs/screenshots/11-cart.png) Order medicines from Rx |
| ![Stock](docs/screenshots/16-medicine-stock.png) Pharmacist stock & alerts | ![Lab](docs/screenshots/14-lab-tests.png) Lab tests & reports |
| ![Admin doctors](docs/screenshots/19-admin-doctors.png) Admin — manage doctors | ![Mobile](docs/screenshots/24-mobile-dashboard.png) Responsive (mobile) |

---

## Folder structure

```
medicare-jatin/
├── README.md
├── docker-compose.yml              # PostgreSQL 16
├── database/
│   ├── medicare_dump.sql           # ← full dump (schema + data) — restore this
│   ├── schema.sql                  # DDL only
│   └── seed.sql                    # data only (INSERTs)
├── docs/
│   ├── API.md                      # endpoint reference
│   ├── ER_DIAGRAM.md               # Mermaid ER diagram + constraints
│   ├── MediCare.postman_collection.json
│   └── screenshots/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma           # data model
│   │   ├── migrations/             # init + hand-written constraints (partial unique indexes, CHECKs)
│   │   └── seed.js                 # date-relative demo data
│   ├── scripts/api-test.js         # end-to-end business-rule tests
│   └── src/
│       ├── app.js · server.js · config.js
│       ├── middleware/             # authenticate, authorize(roles), validate(zod), error handler
│       ├── lib/                    # prisma client, ApiError
│       ├── utils/                  # date/slot logic, pagination, validators, serializers
│       └── modules/                # one folder per domain: *.routes.js (HTTP) + *.service.js (business logic)
│           ├── auth/ doctors/ appointments/ prescriptions/
│           └── medicines/ orders/ lab/ reviews/ dashboard/ admin/
└── frontend/
    └── src/
        ├── api/client.js           # axios + JWT interceptor + error helpers
        ├── context/                # AuthContext, CartContext
        ├── hooks/                  # useFetch, useDebounce
        ├── components/             # layout, ui kit, BookingCalendar, MedicinePicker, TimingsEditor
        └── pages/                  # auth/ patient/ doctor/ pharmacist/ admin/ shared/
```

**Request flow:** `Client → route (auth + role + Zod validation) → service (business rules, transactions) → Prisma → PostgreSQL → JSON { … } or { status, message, timestamp }`.

---

## Limitations / out of scope

- Payments, SMS/email and video consultation are **simulated** (pay at clinic, cash on delivery, "confirmation sent" note), as the brief allows.
- Lab report PDFs use illustrative values; there's no real file upload or lab integration.
- "Forgot password" is a placeholder. Use *Change password* from the profile, or ask the admin.
- JWTs are stateless (1-day expiry). Logout discards the token client-side; deactivating an account revokes access server-side immediately.
- Notifications are derived live from data (upcoming visit, report ready, pending order) rather than stored in a table.
- No automated UI test suite. The API rules are covered by `npm run test:api`, and the UI flows were verified manually and with a scripted browser run.

---

## Demo video

▶ **Working video (voice-over walkthrough):** [Watch on Google Drive](https://drive.google.com/file/d/1mpr10bCU4t3f38bEkYWCpgLKwCmqGpnz/view?usp=sharing)
