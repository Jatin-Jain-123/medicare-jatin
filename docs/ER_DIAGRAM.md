# MediCare — ER diagram

Rendered automatically by GitHub (Mermaid). Source of truth: [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma)
plus the hand-written constraints migration in `backend/prisma/migrations/*_constraints/migration.sql`.

```mermaid
erDiagram
    users ||--o| doctors : "has profile (1:1)"
    users ||--o| patients : "has profile (1:1)"
    doctors ||--o{ appointments : "is booked for"
    patients ||--o{ appointments : "books"
    appointments ||--o| prescriptions : "produces (max 1)"
    doctors ||--o{ prescriptions : writes
    patients ||--o{ prescriptions : receives
    prescriptions ||--|{ prescription_items : contains
    medicines ||--o{ prescription_items : "prescribed as"
    patients ||--o{ orders : places
    prescriptions |o--o{ orders : "ordered from"
    orders ||--|{ order_items : contains
    medicines ||--o{ order_items : "sold as"
    lab_tests ||--o{ lab_bookings : "booked as"
    patients ||--o{ lab_bookings : books
    doctors |o--o{ lab_bookings : orders
    appointments |o--o{ lab_bookings : "ordered during"
    appointments ||--o| reviews : "reviewed once"
    doctors ||--o{ reviews : receives
    patients ||--o{ reviews : writes

    users {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash "bcrypt"
        varchar phone
        enum role "ADMIN | DOCTOR | PATIENT | PHARMACIST"
        bool is_active "soft deactivation"
        timestamp created_at
        timestamp updated_at
    }
    doctors {
        int id PK
        int user_id FK,UK
        varchar specialization "indexed"
        varchar qualifications
        int experience_years "CHECK >= 0"
        decimal consultation_fee "CHECK >= 0"
        decimal rating "CHECK 0..5, avg of reviews"
        text bio
        jsonb timings "workingDays, start, end, slotMinutes, break"
        bool is_available "false = hidden from search (R9)"
    }
    patients {
        int id PK
        int user_id FK,UK
        int age "CHECK 0..130"
        enum gender
        varchar blood_group
        text address
        text allergies
        varchar emergency_contact
    }
    appointments {
        int id PK
        int patient_id FK
        int doctor_id FK
        date appointment_date
        time slot_time
        text reason
        enum status "CONFIRMED | COMPLETED | CANCELLED | NO_SHOW"
        timestamp created_at
    }
    prescriptions {
        int id PK
        int appointment_id FK,UK
        int doctor_id FK
        int patient_id FK
        varchar diagnosis
        text notes "advice"
        timestamp created_at
    }
    prescription_items {
        int id PK
        int prescription_id FK "ON DELETE CASCADE"
        int medicine_id FK
        varchar dose
        varchar frequency
        varchar duration
        int quantity "CHECK >= 1"
    }
    medicines {
        int id PK
        varchar name "indexed"
        varchar category "indexed"
        text description
        varchar manufacturer
        decimal price "CHECK >= 0"
        int stock "CHECK >= 0"
        date expiry_date
        bool is_active "soft delete"
    }
    orders {
        int id PK
        int patient_id FK
        int prescription_id FK "nullable"
        decimal total_amount "CHECK >= 0"
        enum status "PENDING | DELIVERED | CANCELLED"
        text delivery_address
        timestamp created_at
    }
    order_items {
        int id PK
        int order_id FK "ON DELETE CASCADE"
        int medicine_id FK
        int quantity "CHECK >= 1"
        decimal unit_price "price at order time"
    }
    lab_tests {
        int id PK
        varchar name UK
        text description
        decimal price
        int turnaround_hours
        bool is_active
    }
    lab_bookings {
        int id PK
        int patient_id FK
        int lab_test_id FK
        int ordered_by_doctor_id FK "nullable"
        int appointment_id FK "nullable"
        date booking_date
        enum status "BOOKED | SAMPLE_COLLECTED | REPORT_READY"
        text report_url
        text result_summary
    }
    reviews {
        int id PK
        int doctor_id FK
        int patient_id FK
        int appointment_id FK,UK
        int rating "CHECK 1..5"
        text comment
    }
```

## Key constraints & indexes

| Rule | How it is enforced in the database |
|---|---|
| No double-booking of a doctor (R1) | `uq_appt_doctor_slot` — partial **unique** index on `appointments(doctor_id, appointment_date, slot_time) WHERE status <> 'CANCELLED'` |
| Patient can't be in two places at once (R3) | `uq_appt_patient_slot` — partial unique index on `(patient_id, appointment_date, slot_time) WHERE status <> 'CANCELLED'` |
| Stock never negative (R4) | `CHECK (stock >= 0)` + conditional `UPDATE … WHERE stock >= qty` in a transaction |
| One prescription per visit | `UNIQUE(prescriptions.appointment_id)` |
| One review per visit | `UNIQUE(reviews.appointment_id)` |
| Unique email (R7) | `UNIQUE(users.email)` |
| Fast queue / calendar lookups | indexes on `appointments(doctor_id, appointment_date)`, `(patient_id, appointment_date)`, `(appointment_date)` |
| Search | indexes on `doctors(specialization)`, `medicines(name)`, `medicines(category)`, `LOWER(users.name)`, `LOWER(medicines.name)` |
| History is never lost | `ON DELETE RESTRICT` on all clinical FKs; users & medicines are soft-deleted (`is_active`) |
