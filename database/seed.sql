--
-- PostgreSQL database dump
--


-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.users VALUES (1, 'Hospital Admin', 'admin@medicare.in', '$2b$10$47ES8/re2UQn08wzwTvaiuAOZIYovwWKl2TZNAEe3.tDVSNEbsPqS', '9800000001', 'ADMIN', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.111');
INSERT INTO public.users VALUES (2, 'Ramesh Kumar', 'pharma@medicare.in', '$2b$10$tWhrc5jZW3tFM9xiKrxmDui668HpqvdL3DBdz3emPvyNUZBWXFMF6', '9800000002', 'PHARMACIST', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.188');
INSERT INTO public.users VALUES (3, 'Dr. Ananya Rao', 'dr.rao@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500001', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.264');
INSERT INTO public.users VALUES (4, 'Dr. Vikram Khan', 'dr.khan@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500002', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.276');
INSERT INTO public.users VALUES (5, 'Dr. Meera Iyer', 'dr.iyer@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500003', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.282');
INSERT INTO public.users VALUES (6, 'Dr. Arjun Nair', 'dr.nair@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500004', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.288');
INSERT INTO public.users VALUES (7, 'Dr. Kavya Shah', 'dr.shah@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500005', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.293');
INSERT INTO public.users VALUES (8, 'Dr. Rohit Das', 'dr.das@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500006', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.298');
INSERT INTO public.users VALUES (9, 'Dr. Rahul Verma', 'dr.verma@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500007', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.303');
INSERT INTO public.users VALUES (10, 'Dr. Neha Kapoor', 'dr.kapoor@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500008', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.308');
INSERT INTO public.users VALUES (11, 'Dr. Suresh Menon', 'dr.menon@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500009', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.312');
INSERT INTO public.users VALUES (12, 'Dr. Farah Ali', 'dr.ali@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500010', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.317');
INSERT INTO public.users VALUES (13, 'Dr. Pooja Desai', 'dr.desai@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500011', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.322');
INSERT INTO public.users VALUES (14, 'Dr. Imran Sheikh', 'dr.sheikh@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500012', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.327');
INSERT INTO public.users VALUES (15, 'Dr. Sameer Gupta', 'dr.gupta@medicare.in', '$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K', '9876500013', 'DOCTOR', true, '2026-09-07 04:30:00', '2026-12-06 18:01:23.333');
INSERT INTO public.users VALUES (16, 'Priya Patel', 'priya@medicare.in', '$2b$10$e125lJqbvGkH4KBqKNXWpehoDLOS6e2Wv0MDtu5o8Zgs6yok6.M/.', '9812345601', 'PATIENT', true, '2026-10-07 04:30:00', '2026-12-06 18:01:23.482');
INSERT INTO public.users VALUES (17, 'Aarav Sharma', 'aarav@medicare.in', '$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC', '9812345602', 'PATIENT', true, '2026-10-22 04:30:00', '2026-12-06 18:01:23.491');
INSERT INTO public.users VALUES (18, 'Rohan Mehta', 'rohan@medicare.in', '$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC', '9812345603', 'PATIENT', true, '2026-11-06 04:30:00', '2026-12-06 18:01:23.498');
INSERT INTO public.users VALUES (19, 'Sneha Reddy', 'sneha@medicare.in', '$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC', '9812345604', 'PATIENT', true, '2026-11-16 04:30:00', '2026-12-06 18:01:23.502');
INSERT INTO public.users VALUES (20, 'Karan Singh', 'karan@medicare.in', '$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC', '9812345605', 'PATIENT', true, '2026-11-24 04:30:00', '2026-12-06 18:01:23.507');
INSERT INTO public.users VALUES (21, 'Ishita Bose', 'ishita@medicare.in', '$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC', '9812345606', 'PATIENT', true, '2026-12-01 04:30:00', '2026-12-06 18:01:23.512');
INSERT INTO public.users VALUES (22, 'Vivek Joshi', 'vivek@medicare.in', '$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC', '9812345607', 'PATIENT', true, '2026-12-04 04:30:00', '2026-12-06 18:01:23.517');


--
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.doctors VALUES (8, 10, 'Gynecologist', 'MBBS, MS (Obstetrics & Gynaecology)', 13, 850.00, 0.0, 'Pregnancy care, PCOS, menstrual disorders and women''s wellness.', '{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5, 6]}', true);
INSERT INTO public.doctors VALUES (9, 11, 'ENT Specialist', 'MBBS, MS (ENT)', 10, 650.00, 0.0, 'Sinusitis, hearing loss, tonsillitis and voice disorders.', '{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 1, 3, 5, 6]}', true);
INSERT INTO public.doctors VALUES (10, 12, 'Psychiatrist', 'MBBS, MD (Psychiatry)', 6, 900.00, 0.0, 'Anxiety, depression, sleep problems and stress management.', '{"end": "18:00", "start": "11:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5]}', true);
INSERT INTO public.doctors VALUES (11, 13, 'Dermatologist', 'MBBS, DDVL', 5, 550.00, 0.0, 'Cosmetic dermatology, allergies and skin infections.', '{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 2, 4, 6]}', true);
INSERT INTO public.doctors VALUES (13, 15, 'ENT Specialist', 'MBBS, DLO', 20, 700.00, 0.0, 'Currently on sabbatical.', '{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5]}', false);
INSERT INTO public.doctors VALUES (3, 5, 'Pediatrician', 'MBBS, MD (Pediatrics)', 12, 700.00, 4.5, 'Child health, vaccinations, growth monitoring and newborn care.', '{"end": "15:00", "start": "09:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5, 6]}', true);
INSERT INTO public.doctors VALUES (5, 7, 'General Physician', 'MBBS, DNB (Family Medicine)', 7, 500.00, 5.0, 'First point of care for fever, infections, diabetes and lifestyle conditions.', '{"end": "19:00", "start": "09:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 1, 2, 3, 4, 6]}', true);
INSERT INTO public.doctors VALUES (4, 6, 'Orthopedic', 'MBBS, MS (Orthopaedics)', 11, 900.00, 4.5, 'Sports injuries, joint pain, fractures and arthroscopic knee surgery.', '{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 1, 2, 4, 5, 6]}', true);
INSERT INTO public.doctors VALUES (6, 8, 'Neurologist', 'MBBS, MD, DM (Neurology)', 15, 1000.00, 4.5, 'Migraine, epilepsy, stroke follow-up and nerve disorders.', '{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5]}', true);
INSERT INTO public.doctors VALUES (2, 4, 'Dermatologist', 'MBBS, MD (Dermatology)', 9, 600.00, 4.5, 'Treats acne, eczema, psoriasis, hair fall and pigmentation with an evidence-first approach.', '{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5, 6]}', true);
INSERT INTO public.doctors VALUES (7, 9, 'Cardiologist', 'MBBS, MD, DNB (Cardiology)', 8, 750.00, 4.0, 'Echocardiography, heart failure clinic and cardiac risk assessment.', '{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5, 6]}', true);
INSERT INTO public.doctors VALUES (12, 14, 'General Physician', 'MBBS, MD (General Medicine)', 18, 600.00, 5.0, 'Chronic disease management, elderly care and preventive health check-ups.', '{"end": "14:00", "start": "08:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 1, 2, 3, 4, 5, 6]}', true);
INSERT INTO public.doctors VALUES (1, 3, 'Cardiologist', 'MBBS, MD (Medicine), DM (Cardiology)', 14, 800.00, 4.7, 'Senior interventional cardiologist focused on preventive heart care, hypertension and post-angioplasty rehabilitation.', '{"end": "18:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 1, 2, 3, 5, 6]}', true);


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.patients VALUES (1, 16, 28, 'FEMALE', 'B+', '12 MG Road, Pune', 'Penicillin', '9812345699');
INSERT INTO public.patients VALUES (2, 17, 41, 'MALE', 'O+', '45 Park Street, Kolkata', NULL, '9812345698');
INSERT INTO public.patients VALUES (3, 18, 55, 'MALE', 'A+', '8 Marine Drive, Mumbai', 'Sulfa drugs', '9812345697');
INSERT INTO public.patients VALUES (4, 19, 34, 'FEMALE', 'AB+', '21 Banjara Hills, Hyderabad', NULL, '9812345696');
INSERT INTO public.patients VALUES (5, 20, 62, 'MALE', 'B-', '3 Civil Lines, Jaipur', 'Aspirin', '9812345695');
INSERT INTO public.patients VALUES (6, 21, 7, 'FEMALE', 'O-', '9 Salt Lake, Kolkata', NULL, '9812345694');
INSERT INTO public.patients VALUES (7, 22, 37, 'MALE', 'A-', '77 Koramangala, Bengaluru', NULL, '9812345693');


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.appointments VALUES (1, 1, 1, '2026-11-28', '11:00:00', 'Chest discomfort and breathlessness on climbing stairs', 'COMPLETED', '2026-11-26 04:30:00', '2026-12-06 18:01:23.579');
INSERT INTO public.appointments VALUES (2, 1, 2, '2026-11-14', '11:30:00', 'Itchy rash on forearms', 'COMPLETED', '2026-11-13 04:30:00', '2026-12-06 18:01:23.584');
INSERT INTO public.appointments VALUES (3, 1, 5, '2026-12-02', '11:00:00', 'Fever & cold for 3 days', 'COMPLETED', '2026-11-30 04:30:00', '2026-12-06 18:01:23.587');
INSERT INTO public.appointments VALUES (4, 1, 4, '2026-12-04', '10:30:00', 'Knee pain while running', 'CANCELLED', '2026-12-02 04:30:00', '2026-12-06 18:01:23.589');
INSERT INTO public.appointments VALUES (5, 1, 1, '2026-12-07', '10:00:00', 'Follow-up: BP and ECG review', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.592');
INSERT INTO public.appointments VALUES (6, 1, 6, '2026-12-09', '11:00:00', 'Recurring migraine', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.594');
INSERT INTO public.appointments VALUES (7, 2, 1, '2026-12-06', '10:00:00', 'Chest pain since 2 days', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.597');
INSERT INTO public.appointments VALUES (8, 3, 1, '2026-12-06', '10:30:00', 'BP review', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.599');
INSERT INTO public.appointments VALUES (9, 5, 1, '2026-12-06', '11:30:00', 'Palpitations at night', 'COMPLETED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.601');
INSERT INTO public.appointments VALUES (10, 4, 1, '2026-12-06', '12:00:00', 'Lab report discussion', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.603');
INSERT INTO public.appointments VALUES (11, 7, 1, '2026-12-06', '15:00:00', 'Routine heart check-up', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.605');
INSERT INTO public.appointments VALUES (12, 6, 5, '2026-12-06', '09:30:00', 'Cough and mild fever', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.607');
INSERT INTO public.appointments VALUES (13, 3, 12, '2026-12-06', '09:00:00', 'Diabetes follow-up', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.609');
INSERT INTO public.appointments VALUES (14, 2, 5, '2026-12-05', '10:00:00', 'Throat infection', 'COMPLETED', '2026-12-03 04:30:00', '2026-12-06 18:01:23.611');
INSERT INTO public.appointments VALUES (15, 6, 3, '2026-12-05', '09:00:00', 'Vaccination (MMR booster)', 'COMPLETED', '2026-12-03 04:30:00', '2026-12-06 18:01:23.614');
INSERT INTO public.appointments VALUES (16, 3, 4, '2026-12-04', '11:30:00', 'Lower back pain', 'COMPLETED', '2026-12-02 04:30:00', '2026-12-06 18:01:23.616');
INSERT INTO public.appointments VALUES (17, 5, 7, '2026-12-04', '10:30:00', 'ECG review', 'NO_SHOW', '2026-12-02 04:30:00', '2026-12-06 18:01:23.618');
INSERT INTO public.appointments VALUES (18, 4, 8, '2026-12-03', '11:00:00', 'Irregular periods', 'COMPLETED', '2026-12-01 04:30:00', '2026-12-06 18:01:23.62');
INSERT INTO public.appointments VALUES (19, 2, 9, '2026-12-02', '12:00:00', 'Blocked nose and sinus pain', 'COMPLETED', '2026-12-01 04:30:00', '2026-12-06 18:01:23.622');
INSERT INTO public.appointments VALUES (20, 7, 10, '2026-12-03', '11:30:00', 'Trouble sleeping', 'COMPLETED', '2026-12-01 04:30:00', '2026-12-06 18:01:23.624');
INSERT INTO public.appointments VALUES (21, 5, 6, '2026-12-02', '10:00:00', 'Numbness in left hand', 'COMPLETED', '2026-11-30 04:30:00', '2026-12-06 18:01:23.626');
INSERT INTO public.appointments VALUES (22, 4, 12, '2026-12-01', '08:30:00', 'Annual health check-up', 'COMPLETED', '2026-11-29 04:30:00', '2026-12-06 18:01:23.628');
INSERT INTO public.appointments VALUES (23, 2, 11, '2026-12-01', '11:00:00', 'Hair fall', 'CANCELLED', '2026-11-29 04:30:00', '2026-12-06 18:01:23.631');
INSERT INTO public.appointments VALUES (24, 3, 1, '2026-11-30', '12:30:00', 'Hypertension review', 'COMPLETED', '2026-11-28 04:30:00', '2026-12-06 18:01:23.633');
INSERT INTO public.appointments VALUES (25, 7, 5, '2026-11-30', '10:30:00', 'Stomach ache', 'COMPLETED', '2026-11-28 04:30:00', '2026-12-06 18:01:23.635');
INSERT INTO public.appointments VALUES (26, 2, 2, '2026-12-08', '11:00:00', 'Eczema follow-up', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.637');
INSERT INTO public.appointments VALUES (27, 6, 3, '2026-12-08', '11:00:00', 'Growth monitoring', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.639');
INSERT INTO public.appointments VALUES (28, 5, 4, '2026-12-10', '10:00:00', 'Knee replacement consult', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.641');
INSERT INTO public.appointments VALUES (29, 4, 8, '2026-12-11', '10:30:00', 'Pregnancy planning consult', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.643');
INSERT INTO public.appointments VALUES (30, 3, 7, '2026-12-12', '11:00:00', 'Echo report review', 'CONFIRMED', '2026-12-04 04:30:00', '2026-12-06 18:01:23.645');
INSERT INTO public.appointments VALUES (31, 2, 1, '2026-11-21', '14:00:00', 'Consultation', 'COMPLETED', '2026-11-19 04:30:00', '2026-12-06 18:01:23.648');
INSERT INTO public.appointments VALUES (32, 4, 1, '2026-11-11', '14:00:00', 'Consultation', 'COMPLETED', '2026-11-09 04:30:00', '2026-12-06 18:01:23.654');
INSERT INTO public.appointments VALUES (33, 3, 1, '2026-11-04', '14:00:00', 'Consultation', 'COMPLETED', '2026-11-02 04:30:00', '2026-12-06 18:01:23.658');
INSERT INTO public.appointments VALUES (34, 4, 2, '2026-11-18', '14:00:00', 'Consultation', 'COMPLETED', '2026-11-16 04:30:00', '2026-12-06 18:01:23.664');
INSERT INTO public.appointments VALUES (35, 7, 2, '2026-11-07', '14:00:00', 'Consultation', 'COMPLETED', '2026-11-06 04:30:00', '2026-12-06 18:01:23.669');
INSERT INTO public.appointments VALUES (36, 6, 3, '2026-11-21', '12:00:00', 'Consultation', 'COMPLETED', '2026-11-20 04:30:00', '2026-12-06 18:01:23.673');
INSERT INTO public.appointments VALUES (37, 6, 3, '2026-10-27', '12:00:00', 'Consultation', 'COMPLETED', '2026-10-25 04:30:00', '2026-12-06 18:01:23.678');
INSERT INTO public.appointments VALUES (38, 3, 4, '2026-11-20', '14:00:00', 'Consultation', 'COMPLETED', '2026-11-18 04:30:00', '2026-12-06 18:01:23.682');
INSERT INTO public.appointments VALUES (39, 2, 4, '2026-11-01', '14:00:00', 'Consultation', 'COMPLETED', '2026-10-30 04:30:00', '2026-12-06 18:01:23.686');
INSERT INTO public.appointments VALUES (40, 2, 5, '2026-11-24', '12:00:00', 'Consultation', 'COMPLETED', '2026-11-22 04:30:00', '2026-12-06 18:01:23.69');
INSERT INTO public.appointments VALUES (41, 5, 5, '2026-11-14', '12:00:00', 'Consultation', 'COMPLETED', '2026-11-12 04:30:00', '2026-12-06 18:01:23.694');
INSERT INTO public.appointments VALUES (42, 5, 6, '2026-11-17', '14:00:00', 'Consultation', 'COMPLETED', '2026-11-15 04:30:00', '2026-12-06 18:01:23.699');
INSERT INTO public.appointments VALUES (43, 7, 6, '2026-11-06', '14:00:00', 'Consultation', 'COMPLETED', '2026-11-04 04:30:00', '2026-12-06 18:01:23.704');
INSERT INTO public.appointments VALUES (44, 3, 7, '2026-11-12', '14:00:00', 'Consultation', 'COMPLETED', '2026-11-10 04:30:00', '2026-12-06 18:01:23.709');
INSERT INTO public.appointments VALUES (45, 5, 12, '2026-11-10', '11:00:00', 'Consultation', 'COMPLETED', '2026-11-08 04:30:00', '2026-12-06 18:01:23.714');


--
-- Data for Name: lab_tests; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.lab_tests VALUES (1, 'Complete Blood Count (CBC)', 'Haemoglobin, WBC, platelets and RBC indices.', 350.00, 12, true);
INSERT INTO public.lab_tests VALUES (2, 'Lipid Profile', 'Total cholesterol, HDL, LDL and triglycerides.', 600.00, 24, true);
INSERT INTO public.lab_tests VALUES (3, 'HbA1c', '3-month average blood sugar.', 450.00, 24, true);
INSERT INTO public.lab_tests VALUES (4, 'Liver Function Test (LFT)', 'Bilirubin, SGOT, SGPT, ALP and proteins.', 700.00, 24, true);
INSERT INTO public.lab_tests VALUES (5, 'Thyroid Profile (T3, T4, TSH)', 'Thyroid hormone levels.', 550.00, 24, true);
INSERT INTO public.lab_tests VALUES (6, 'Vitamin D (25-OH)', 'Vitamin D deficiency screening.', 1200.00, 48, true);
INSERT INTO public.lab_tests VALUES (7, 'Kidney Function Test (KFT)', 'Urea, creatinine, uric acid and electrolytes.', 650.00, 24, true);


--
-- Data for Name: lab_bookings; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.lab_bookings VALUES (1, 1, 2, 1, 1, '2026-11-29', 'REPORT_READY', '/api/lab-bookings/1/report', 'LDL mildly elevated (142 mg/dL). Other values within range.', '2026-11-28 04:30:00', '2026-12-06 18:01:23.829');
INSERT INTO public.lab_bookings VALUES (2, 1, 1, NULL, NULL, '2026-12-05', 'SAMPLE_COLLECTED', NULL, NULL, '2026-12-04 04:30:00', '2026-12-06 18:01:23.832');
INSERT INTO public.lab_bookings VALUES (3, 1, 3, NULL, NULL, '2026-11-16', 'REPORT_READY', '/api/lab-bookings/3/report', 'HbA1c 5.4% - normal.', '2026-11-15 04:30:00', '2026-12-06 18:01:23.838');
INSERT INTO public.lab_bookings VALUES (4, 2, 5, NULL, NULL, '2026-12-07', 'BOOKED', NULL, NULL, '2026-12-05 04:30:00', '2026-12-06 18:01:23.84');
INSERT INTO public.lab_bookings VALUES (5, 3, 6, NULL, NULL, '2026-12-03', 'REPORT_READY', '/api/lab-bookings/5/report', 'Vitamin D 18 ng/mL - insufficient.', '2026-12-02 04:30:00', '2026-12-06 18:01:23.845');
INSERT INTO public.lab_bookings VALUES (6, 4, 4, NULL, NULL, '2026-12-08', 'BOOKED', NULL, NULL, '2026-12-05 04:30:00', '2026-12-06 18:01:23.847');
INSERT INTO public.lab_bookings VALUES (7, 5, 5, 1, 9, '2026-12-06', 'BOOKED', NULL, NULL, '2026-12-05 04:30:00', '2026-12-06 18:01:23.849');
INSERT INTO public.lab_bookings VALUES (8, 5, 7, NULL, NULL, '2026-12-04', 'SAMPLE_COLLECTED', NULL, NULL, '2026-12-03 04:30:00', '2026-12-06 18:01:23.852');


--
-- Data for Name: medicines; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.medicines VALUES (1, 'Paracetamol 650mg', 'Analgesic', 'Fever and mild-to-moderate pain relief.', 'Micro Labs', 32.00, 120, '2028-05-29', true, '2026-12-06 18:01:23.521', '2026-12-06 18:01:23.521');
INSERT INTO public.medicines VALUES (2, 'Cetirizine 10mg', 'Antihistamine', 'Allergy, sneezing and itching.', 'Cipla', 18.00, 8, '2028-01-10', true, '2026-12-06 18:01:23.525', '2026-12-06 18:01:23.525');
INSERT INTO public.medicines VALUES (3, 'Azithromycin 250mg', 'Antibiotic', 'Macrolide antibiotic for respiratory infections.', 'Alembic', 145.00, 0, '2027-10-02', true, '2026-12-06 18:01:23.527', '2026-12-06 18:01:23.527');
INSERT INTO public.medicines VALUES (4, 'Vitamin C 500mg', 'Supplement', 'Immunity support.', 'Abbott', 25.00, 200, '2028-07-28', true, '2026-12-06 18:01:23.53', '2026-12-06 18:01:23.53');
INSERT INTO public.medicines VALUES (5, 'Omeprazole 20mg', 'Antacid', 'Acidity and GERD.', 'Dr. Reddy''s', 48.00, 90, '2028-04-19', true, '2026-12-06 18:01:23.532', '2026-12-06 18:01:23.532');
INSERT INTO public.medicines VALUES (6, 'Amoxicillin 500mg', 'Antibiotic', 'Broad-spectrum penicillin antibiotic.', 'GSK', 85.00, 60, '2026-12-26', true, '2026-12-06 18:01:23.535', '2026-12-06 18:01:23.535');
INSERT INTO public.medicines VALUES (7, 'Ibuprofen 400mg', 'Analgesic', 'Pain and inflammation.', 'Abbott', 28.00, 75, '2028-02-29', true, '2026-12-06 18:01:23.537', '2026-12-06 18:01:23.537');
INSERT INTO public.medicines VALUES (8, 'Metformin 500mg', 'Antidiabetic', 'Type 2 diabetes.', 'USV', 35.00, 150, '2028-11-05', true, '2026-12-06 18:01:23.54', '2026-12-06 18:01:23.54');
INSERT INTO public.medicines VALUES (9, 'Amlodipine 5mg', 'Antihypertensive', 'High blood pressure.', 'Pfizer', 40.00, 80, '2028-09-16', true, '2026-12-06 18:01:23.542', '2026-12-06 18:01:23.542');
INSERT INTO public.medicines VALUES (10, 'Atorvastatin 10mg', 'Cardiac', 'Cholesterol control.', 'Ranbaxy', 95.00, 70, '2028-07-28', true, '2026-12-06 18:01:23.544', '2026-12-06 18:01:23.544');
INSERT INTO public.medicines VALUES (11, 'Pantoprazole 40mg', 'Antacid', 'Acid reflux and ulcers.', 'Sun Pharma', 55.00, 5, '2028-03-30', true, '2026-12-06 18:01:23.546', '2026-12-06 18:01:23.546');
INSERT INTO public.medicines VALUES (12, 'ORS Sachet', 'Rehydration', 'Oral rehydration salts.', 'FDC', 20.00, 100, '2027-12-06', true, '2026-12-06 18:01:23.549', '2026-12-06 18:01:23.549');
INSERT INTO public.medicines VALUES (13, 'Cough Syrup 100ml', 'Respiratory', 'Dry and wet cough relief.', 'Glenmark', 110.00, 40, '2027-11-01', true, '2026-12-06 18:01:23.551', '2026-12-06 18:01:23.551');
INSERT INTO public.medicines VALUES (14, 'Montelukast 10mg', 'Respiratory', 'Asthma and allergic rhinitis.', 'Cipla', 120.00, 55, '2028-05-09', true, '2026-12-06 18:01:23.553', '2026-12-06 18:01:23.553');
INSERT INTO public.medicines VALUES (15, 'Vitamin D3 60000 IU', 'Supplement', 'Weekly vitamin D supplement.', 'Mankind', 130.00, 30, '2028-06-18', true, '2026-12-06 18:01:23.555', '2026-12-06 18:01:23.555');
INSERT INTO public.medicines VALUES (16, 'Calcium + D3', 'Supplement', 'Bone health.', 'Torrent', 90.00, 45, '2028-08-07', true, '2026-12-06 18:01:23.557', '2026-12-06 18:01:23.557');
INSERT INTO public.medicines VALUES (17, 'Losartan 50mg', 'Antihypertensive', 'Hypertension, kidney protection.', 'Lupin', 65.00, 65, '2028-07-18', true, '2026-12-06 18:01:23.559', '2026-12-06 18:01:23.559');
INSERT INTO public.medicines VALUES (18, 'Ciprofloxacin 500mg', 'Antibiotic', 'Expired batch - blocked from ordering (R8 demo).', 'Bayer', 70.00, 25, '2026-11-26', true, '2026-12-06 18:01:23.56', '2026-12-06 18:01:23.56');
INSERT INTO public.medicines VALUES (19, 'Clopidogrel 75mg', 'Cardiac', 'Antiplatelet after heart events.', 'Sanofi', 105.00, 3, '2028-03-30', true, '2026-12-06 18:01:23.562', '2026-12-06 18:01:23.562');


--
-- Data for Name: prescriptions; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.prescriptions VALUES (1, 1, 1, 1, 'Stage 1 hypertension', 'Low-salt diet, 30 min brisk walk daily. Review after 1 week with BP chart.', '2026-11-28 06:30:00', '2026-12-06 18:01:23.752');
INSERT INTO public.prescriptions VALUES (2, 2, 2, 1, 'Contact dermatitis', 'Avoid harsh soaps. Use fragrance-free moisturiser.', '2026-11-14 06:30:00', '2026-12-06 18:01:23.765');
INSERT INTO public.prescriptions VALUES (3, 3, 5, 1, 'Viral fever with URTI', 'Drink warm water. Review after 3 days if fever persists.', '2026-12-02 06:30:00', '2026-12-06 18:01:23.77');
INSERT INTO public.prescriptions VALUES (4, 9, 1, 5, 'Sinus tachycardia - rule out thyroid', 'Avoid caffeine. Get thyroid profile done.', '2026-12-06 06:30:00', '2026-12-06 18:01:23.775');
INSERT INTO public.prescriptions VALUES (5, 14, 5, 2, 'Acute pharyngitis', 'Salt-water gargles thrice daily.', '2026-12-05 06:30:00', '2026-12-06 18:01:23.78');


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.orders VALUES (1, 1, 3, 532.00, 'DELIVERED', '12 MG Road, Pune', '2026-12-02 09:30:00', '2026-12-06 18:01:23.785');
INSERT INTO public.orders VALUES (2, 1, 1, 4050.00, 'DELIVERED', '12 MG Road, Pune', '2026-11-29 09:30:00', '2026-12-06 18:01:23.796');
INSERT INTO public.orders VALUES (3, 2, NULL, 1443.00, 'PENDING', '45 Park Street, Kolkata', '2026-12-05 09:30:00', '2026-12-06 18:01:23.801');
INSERT INTO public.orders VALUES (4, 3, NULL, 4050.00, 'DELIVERED', '8 Marine Drive, Mumbai', '2026-12-03 09:30:00', '2026-12-06 18:01:23.805');
INSERT INTO public.orders VALUES (5, 4, NULL, 1200.00, 'CANCELLED', '21 Banjara Hills, Hyderabad', '2026-12-01 09:30:00', '2026-12-06 18:01:23.81');
INSERT INTO public.orders VALUES (6, 5, NULL, 4650.00, 'PENDING', '3 Civil Lines, Jaipur', '2026-12-06 09:30:00', '2026-12-06 18:01:23.815');
INSERT INTO public.orders VALUES (7, 7, NULL, 792.00, 'DELIVERED', '77 Koramangala, Bengaluru', '2026-12-04 09:30:00', '2026-12-06 18:01:23.819');


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.order_items VALUES (1, 1, 1, 6, 32.00);
INSERT INTO public.order_items VALUES (2, 1, 2, 5, 18.00);
INSERT INTO public.order_items VALUES (3, 1, 4, 10, 25.00);
INSERT INTO public.order_items VALUES (4, 2, 9, 30, 40.00);
INSERT INTO public.order_items VALUES (5, 2, 10, 30, 95.00);
INSERT INTO public.order_items VALUES (6, 3, 6, 15, 85.00);
INSERT INTO public.order_items VALUES (7, 3, 7, 6, 28.00);
INSERT INTO public.order_items VALUES (8, 4, 8, 60, 35.00);
INSERT INTO public.order_items VALUES (9, 4, 17, 30, 65.00);
INSERT INTO public.order_items VALUES (10, 5, 14, 10, 120.00);
INSERT INTO public.order_items VALUES (11, 6, 17, 30, 65.00);
INSERT INTO public.order_items VALUES (12, 6, 16, 30, 90.00);
INSERT INTO public.order_items VALUES (13, 7, 5, 14, 48.00);
INSERT INTO public.order_items VALUES (14, 7, 12, 6, 20.00);


--
-- Data for Name: prescription_items; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.prescription_items VALUES (1, 1, 9, '1 tab', 'Once daily', '30 days', 30);
INSERT INTO public.prescription_items VALUES (2, 1, 10, '1 tab', 'Once at night', '30 days', 30);
INSERT INTO public.prescription_items VALUES (3, 1, 19, '1 tab', 'Once daily', '10 days', 10);
INSERT INTO public.prescription_items VALUES (4, 2, 2, '1 tab', 'Once at night', '5 days', 5);
INSERT INTO public.prescription_items VALUES (5, 2, 4, '1 tab', 'Once daily', '15 days', 15);
INSERT INTO public.prescription_items VALUES (6, 3, 1, '1 tab', 'Twice daily', '3 days', 6);
INSERT INTO public.prescription_items VALUES (7, 3, 2, '1 tab', 'Once at night', '5 days', 5);
INSERT INTO public.prescription_items VALUES (8, 3, 4, '1 tab', 'Once daily', '10 days', 10);
INSERT INTO public.prescription_items VALUES (9, 3, 3, '1 tab', 'Once daily', '3 days', 3);
INSERT INTO public.prescription_items VALUES (10, 4, 17, '1 tab', 'Once daily', '30 days', 30);
INSERT INTO public.prescription_items VALUES (11, 4, 16, '1 tab', 'Once daily', '30 days', 30);
INSERT INTO public.prescription_items VALUES (12, 5, 6, '1 cap', 'Thrice daily', '5 days', 15);
INSERT INTO public.prescription_items VALUES (13, 5, 7, '1 tab', 'Twice daily after food', '3 days', 6);


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.reviews VALUES (1, 1, 2, 31, 5, 'Very thorough, explained my ECG clearly.', '2026-11-22 04:30:00');
INSERT INTO public.reviews VALUES (2, 1, 4, 32, 5, 'Calm and reassuring. Highly recommended.', '2026-11-12 04:30:00');
INSERT INTO public.reviews VALUES (3, 1, 3, 33, 4, 'Good consultation, slight wait at the clinic.', '2026-11-05 04:30:00');
INSERT INTO public.reviews VALUES (4, 2, 4, 34, 5, 'My skin cleared up in two weeks!', '2026-11-19 04:30:00');
INSERT INTO public.reviews VALUES (5, 2, 7, 35, 4, 'Helpful advice on skincare routine.', '2026-11-09 04:30:00');
INSERT INTO public.reviews VALUES (6, 3, 6, 36, 5, 'Wonderful with kids. My daughter loved her.', '2026-11-23 04:30:00');
INSERT INTO public.reviews VALUES (7, 3, 6, 37, 4, 'Patient and kind.', '2026-10-28 04:30:00');
INSERT INTO public.reviews VALUES (8, 4, 3, 38, 4, 'Back pain much better after physiotherapy plan.', '2026-11-21 04:30:00');
INSERT INTO public.reviews VALUES (9, 4, 2, 39, 5, 'Excellent diagnosis of my knee injury.', '2026-11-02 04:30:00');
INSERT INTO public.reviews VALUES (10, 5, 2, 40, 5, 'Quick and to the point. Fever gone in 3 days.', '2026-11-25 04:30:00');
INSERT INTO public.reviews VALUES (11, 5, 5, 41, 5, 'Takes time to listen.', '2026-11-15 04:30:00');
INSERT INTO public.reviews VALUES (12, 6, 5, 42, 5, 'Finally found the cause of my headaches.', '2026-11-18 04:30:00');
INSERT INTO public.reviews VALUES (13, 6, 7, 43, 4, 'Very knowledgeable.', '2026-11-07 04:30:00');
INSERT INTO public.reviews VALUES (14, 7, 3, 44, 4, 'Clear explanation of my echo report.', '2026-11-13 04:30:00');
INSERT INTO public.reviews VALUES (15, 12, 5, 45, 5, 'Experienced and practical.', '2026-11-11 04:30:00');


--
-- Name: appointments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.appointments_id_seq', 45, true);


--
-- Name: doctors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctors_id_seq', 13, true);


--
-- Name: lab_bookings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.lab_bookings_id_seq', 8, true);


--
-- Name: lab_tests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.lab_tests_id_seq', 7, true);


--
-- Name: medicines_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.medicines_id_seq', 19, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_items_id_seq', 14, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orders_id_seq', 7, true);


--
-- Name: patients_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.patients_id_seq', 7, true);


--
-- Name: prescription_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.prescription_items_id_seq', 13, true);


--
-- Name: prescriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.prescriptions_id_seq', 5, true);


--
-- Name: reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reviews_id_seq', 15, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 22, true);


--
-- PostgreSQL database dump complete
--


