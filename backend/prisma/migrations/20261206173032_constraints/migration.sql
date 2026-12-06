-- MediCare — business-rule constraints enforced at the database level.
-- Prisma's schema language cannot express partial indexes or CHECK constraints,
-- so they are kept in this hand-written migration.

-- R1: a doctor can never have two active appointments in the same slot.
-- Cancelled appointments are excluded, so a cancelled slot becomes bookable again.
CREATE UNIQUE INDEX "uq_appt_doctor_slot"
  ON "appointments" ("doctor_id", "appointment_date", "slot_time")
  WHERE "status" <> 'CANCELLED';

-- R3: a patient can never hold two active appointments at the same date + time
-- (even with different doctors).
CREATE UNIQUE INDEX "uq_appt_patient_slot"
  ON "appointments" ("patient_id", "appointment_date", "slot_time")
  WHERE "status" <> 'CANCELLED';

-- R4: stock never goes negative; money is never negative.
ALTER TABLE "medicines"
  ADD CONSTRAINT "chk_medicines_stock_non_negative" CHECK ("stock" >= 0),
  ADD CONSTRAINT "chk_medicines_price_non_negative" CHECK ("price" >= 0);

ALTER TABLE "doctors"
  ADD CONSTRAINT "chk_doctors_fee_non_negative" CHECK ("consultation_fee" >= 0),
  ADD CONSTRAINT "chk_doctors_experience_non_negative" CHECK ("experience_years" >= 0),
  ADD CONSTRAINT "chk_doctors_rating_range" CHECK ("rating" BETWEEN 0 AND 5);

ALTER TABLE "patients"
  ADD CONSTRAINT "chk_patients_age_range" CHECK ("age" IS NULL OR "age" BETWEEN 0 AND 130);

ALTER TABLE "prescription_items"
  ADD CONSTRAINT "chk_prescription_items_quantity" CHECK ("quantity" >= 1);

ALTER TABLE "orders"
  ADD CONSTRAINT "chk_orders_total_non_negative" CHECK ("total_amount" >= 0);

ALTER TABLE "order_items"
  ADD CONSTRAINT "chk_order_items_quantity" CHECK ("quantity" >= 1),
  ADD CONSTRAINT "chk_order_items_price_non_negative" CHECK ("unit_price" >= 0);

ALTER TABLE "lab_tests"
  ADD CONSTRAINT "chk_lab_tests_price_non_negative" CHECK ("price" >= 0),
  ADD CONSTRAINT "chk_lab_tests_turnaround_positive" CHECK ("turnaround_hours" > 0);

ALTER TABLE "reviews"
  ADD CONSTRAINT "chk_reviews_rating_range" CHECK ("rating" BETWEEN 1 AND 5);

-- Case-insensitive search helpers (R10: search is case-insensitive partial match)
CREATE INDEX "idx_users_name_lower" ON "users" (LOWER("name"));
CREATE INDEX "idx_medicines_name_lower" ON "medicines" (LOWER("name"));
