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

ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_patient_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_doctor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_appointment_id_fkey;
ALTER TABLE IF EXISTS ONLY public.prescriptions DROP CONSTRAINT IF EXISTS prescriptions_patient_id_fkey;
ALTER TABLE IF EXISTS ONLY public.prescriptions DROP CONSTRAINT IF EXISTS prescriptions_doctor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.prescriptions DROP CONSTRAINT IF EXISTS prescriptions_appointment_id_fkey;
ALTER TABLE IF EXISTS ONLY public.prescription_items DROP CONSTRAINT IF EXISTS prescription_items_prescription_id_fkey;
ALTER TABLE IF EXISTS ONLY public.prescription_items DROP CONSTRAINT IF EXISTS prescription_items_medicine_id_fkey;
ALTER TABLE IF EXISTS ONLY public.patients DROP CONSTRAINT IF EXISTS patients_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_prescription_id_fkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_patient_id_fkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_medicine_id_fkey;
ALTER TABLE IF EXISTS ONLY public.lab_bookings DROP CONSTRAINT IF EXISTS lab_bookings_patient_id_fkey;
ALTER TABLE IF EXISTS ONLY public.lab_bookings DROP CONSTRAINT IF EXISTS lab_bookings_ordered_by_doctor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.lab_bookings DROP CONSTRAINT IF EXISTS lab_bookings_lab_test_id_fkey;
ALTER TABLE IF EXISTS ONLY public.lab_bookings DROP CONSTRAINT IF EXISTS lab_bookings_appointment_id_fkey;
ALTER TABLE IF EXISTS ONLY public.doctors DROP CONSTRAINT IF EXISTS doctors_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS appointments_patient_id_fkey;
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS appointments_doctor_id_fkey;
DROP INDEX IF EXISTS public.users_role_idx;
DROP INDEX IF EXISTS public.users_email_key;
DROP INDEX IF EXISTS public.uq_appt_patient_slot;
DROP INDEX IF EXISTS public.uq_appt_doctor_slot;
DROP INDEX IF EXISTS public.reviews_doctor_id_idx;
DROP INDEX IF EXISTS public.reviews_appointment_id_key;
DROP INDEX IF EXISTS public.prescriptions_patient_id_idx;
DROP INDEX IF EXISTS public.prescriptions_doctor_id_idx;
DROP INDEX IF EXISTS public.prescriptions_appointment_id_key;
DROP INDEX IF EXISTS public.prescription_items_prescription_id_idx;
DROP INDEX IF EXISTS public.patients_user_id_key;
DROP INDEX IF EXISTS public.orders_status_idx;
DROP INDEX IF EXISTS public.orders_patient_id_idx;
DROP INDEX IF EXISTS public.orders_created_at_idx;
DROP INDEX IF EXISTS public.order_items_order_id_idx;
DROP INDEX IF EXISTS public.medicines_name_idx;
DROP INDEX IF EXISTS public.medicines_category_idx;
DROP INDEX IF EXISTS public.lab_tests_name_key;
DROP INDEX IF EXISTS public.lab_bookings_status_idx;
DROP INDEX IF EXISTS public.lab_bookings_patient_id_idx;
DROP INDEX IF EXISTS public.idx_users_name_lower;
DROP INDEX IF EXISTS public.idx_medicines_name_lower;
DROP INDEX IF EXISTS public.doctors_user_id_key;
DROP INDEX IF EXISTS public.doctors_specialization_idx;
DROP INDEX IF EXISTS public.appointments_patient_id_appointment_date_idx;
DROP INDEX IF EXISTS public.appointments_doctor_id_appointment_date_idx;
DROP INDEX IF EXISTS public.appointments_appointment_date_idx;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_pkey;
ALTER TABLE IF EXISTS ONLY public.prescriptions DROP CONSTRAINT IF EXISTS prescriptions_pkey;
ALTER TABLE IF EXISTS ONLY public.prescription_items DROP CONSTRAINT IF EXISTS prescription_items_pkey;
ALTER TABLE IF EXISTS ONLY public.patients DROP CONSTRAINT IF EXISTS patients_pkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_pkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_pkey;
ALTER TABLE IF EXISTS ONLY public.medicines DROP CONSTRAINT IF EXISTS medicines_pkey;
ALTER TABLE IF EXISTS ONLY public.lab_tests DROP CONSTRAINT IF EXISTS lab_tests_pkey;
ALTER TABLE IF EXISTS ONLY public.lab_bookings DROP CONSTRAINT IF EXISTS lab_bookings_pkey;
ALTER TABLE IF EXISTS ONLY public.doctors DROP CONSTRAINT IF EXISTS doctors_pkey;
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS appointments_pkey;
ALTER TABLE IF EXISTS ONLY public._prisma_migrations DROP CONSTRAINT IF EXISTS _prisma_migrations_pkey;
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.reviews ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.prescriptions ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.prescription_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.patients ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.orders ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.order_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.medicines ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.lab_tests ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.lab_bookings ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.doctors ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.appointments ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP SEQUENCE IF EXISTS public.reviews_id_seq;
DROP TABLE IF EXISTS public.reviews;
DROP SEQUENCE IF EXISTS public.prescriptions_id_seq;
DROP TABLE IF EXISTS public.prescriptions;
DROP SEQUENCE IF EXISTS public.prescription_items_id_seq;
DROP TABLE IF EXISTS public.prescription_items;
DROP SEQUENCE IF EXISTS public.patients_id_seq;
DROP TABLE IF EXISTS public.patients;
DROP SEQUENCE IF EXISTS public.orders_id_seq;
DROP TABLE IF EXISTS public.orders;
DROP SEQUENCE IF EXISTS public.order_items_id_seq;
DROP TABLE IF EXISTS public.order_items;
DROP SEQUENCE IF EXISTS public.medicines_id_seq;
DROP TABLE IF EXISTS public.medicines;
DROP SEQUENCE IF EXISTS public.lab_tests_id_seq;
DROP TABLE IF EXISTS public.lab_tests;
DROP SEQUENCE IF EXISTS public.lab_bookings_id_seq;
DROP TABLE IF EXISTS public.lab_bookings;
DROP SEQUENCE IF EXISTS public.doctors_id_seq;
DROP TABLE IF EXISTS public.doctors;
DROP SEQUENCE IF EXISTS public.appointments_id_seq;
DROP TABLE IF EXISTS public.appointments;
DROP TABLE IF EXISTS public._prisma_migrations;
DROP TYPE IF EXISTS public."Role";
DROP TYPE IF EXISTS public."OrderStatus";
DROP TYPE IF EXISTS public."LabBookingStatus";
DROP TYPE IF EXISTS public."Gender";
DROP TYPE IF EXISTS public."AppointmentStatus";
--
-- Name: AppointmentStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."AppointmentStatus" AS ENUM (
    'CONFIRMED',
    'COMPLETED',
    'CANCELLED',
    'NO_SHOW'
);


--
-- Name: Gender; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Gender" AS ENUM (
    'MALE',
    'FEMALE',
    'OTHER'
);


--
-- Name: LabBookingStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."LabBookingStatus" AS ENUM (
    'BOOKED',
    'SAMPLE_COLLECTED',
    'REPORT_READY'
);


--
-- Name: OrderStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."OrderStatus" AS ENUM (
    'PENDING',
    'DELIVERED',
    'CANCELLED'
);


--
-- Name: Role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Role" AS ENUM (
    'ADMIN',
    'DOCTOR',
    'PATIENT',
    'PHARMACIST'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- Name: appointments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointments (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    doctor_id integer NOT NULL,
    appointment_date date NOT NULL,
    slot_time time(0) without time zone NOT NULL,
    reason text,
    status public."AppointmentStatus" DEFAULT 'CONFIRMED'::public."AppointmentStatus" NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: appointments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.appointments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: appointments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.appointments_id_seq OWNED BY public.appointments.id;


--
-- Name: doctors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctors (
    id integer NOT NULL,
    user_id integer NOT NULL,
    specialization character varying(80) NOT NULL,
    qualifications character varying(200) NOT NULL,
    experience_years integer NOT NULL,
    consultation_fee numeric(10,2) NOT NULL,
    rating numeric(2,1) DEFAULT 0 NOT NULL,
    bio text,
    timings jsonb NOT NULL,
    is_available boolean DEFAULT true NOT NULL,
    CONSTRAINT chk_doctors_experience_non_negative CHECK ((experience_years >= 0)),
    CONSTRAINT chk_doctors_fee_non_negative CHECK ((consultation_fee >= (0)::numeric)),
    CONSTRAINT chk_doctors_rating_range CHECK (((rating >= (0)::numeric) AND (rating <= (5)::numeric)))
);


--
-- Name: doctors_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctors_id_seq OWNED BY public.doctors.id;


--
-- Name: lab_bookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lab_bookings (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    lab_test_id integer NOT NULL,
    ordered_by_doctor_id integer,
    appointment_id integer,
    booking_date date NOT NULL,
    status public."LabBookingStatus" DEFAULT 'BOOKED'::public."LabBookingStatus" NOT NULL,
    report_url text,
    result_summary text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: lab_bookings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.lab_bookings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: lab_bookings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.lab_bookings_id_seq OWNED BY public.lab_bookings.id;


--
-- Name: lab_tests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lab_tests (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    turnaround_hours integer NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    CONSTRAINT chk_lab_tests_price_non_negative CHECK ((price >= (0)::numeric)),
    CONSTRAINT chk_lab_tests_turnaround_positive CHECK ((turnaround_hours > 0))
);


--
-- Name: lab_tests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.lab_tests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: lab_tests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.lab_tests_id_seq OWNED BY public.lab_tests.id;


--
-- Name: medicines; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medicines (
    id integer NOT NULL,
    name character varying(120) NOT NULL,
    category character varying(60) NOT NULL,
    description text,
    manufacturer character varying(120),
    price numeric(10,2) NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    expiry_date date NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    CONSTRAINT chk_medicines_price_non_negative CHECK ((price >= (0)::numeric)),
    CONSTRAINT chk_medicines_stock_non_negative CHECK ((stock >= 0))
);


--
-- Name: medicines_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.medicines_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: medicines_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.medicines_id_seq OWNED BY public.medicines.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    id integer NOT NULL,
    order_id integer NOT NULL,
    medicine_id integer NOT NULL,
    quantity integer NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    CONSTRAINT chk_order_items_price_non_negative CHECK ((unit_price >= (0)::numeric)),
    CONSTRAINT chk_order_items_quantity CHECK ((quantity >= 1))
);


--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    prescription_id integer,
    total_amount numeric(10,2) NOT NULL,
    status public."OrderStatus" DEFAULT 'PENDING'::public."OrderStatus" NOT NULL,
    delivery_address text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    CONSTRAINT chk_orders_total_non_negative CHECK ((total_amount >= (0)::numeric))
);


--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: patients; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.patients (
    id integer NOT NULL,
    user_id integer NOT NULL,
    age integer,
    gender public."Gender",
    blood_group character varying(5),
    address text,
    allergies text,
    emergency_contact character varying(15),
    CONSTRAINT chk_patients_age_range CHECK (((age IS NULL) OR ((age >= 0) AND (age <= 130))))
);


--
-- Name: patients_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.patients_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: patients_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.patients_id_seq OWNED BY public.patients.id;


--
-- Name: prescription_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.prescription_items (
    id integer NOT NULL,
    prescription_id integer NOT NULL,
    medicine_id integer NOT NULL,
    dose character varying(50) NOT NULL,
    frequency character varying(50) NOT NULL,
    duration character varying(50) NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    CONSTRAINT chk_prescription_items_quantity CHECK ((quantity >= 1))
);


--
-- Name: prescription_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.prescription_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: prescription_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.prescription_items_id_seq OWNED BY public.prescription_items.id;


--
-- Name: prescriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.prescriptions (
    id integer NOT NULL,
    appointment_id integer NOT NULL,
    doctor_id integer NOT NULL,
    patient_id integer NOT NULL,
    diagnosis character varying(200),
    notes text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: prescriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.prescriptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: prescriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.prescriptions_id_seq OWNED BY public.prescriptions.id;


--
-- Name: reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reviews (
    id integer NOT NULL,
    doctor_id integer NOT NULL,
    patient_id integer NOT NULL,
    appointment_id integer NOT NULL,
    rating integer NOT NULL,
    comment text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_reviews_rating_range CHECK (((rating >= 1) AND (rating <= 5)))
);


--
-- Name: reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reviews_id_seq OWNED BY public.reviews.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    password_hash character varying(100) NOT NULL,
    phone character varying(15),
    role public."Role" NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: appointments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments ALTER COLUMN id SET DEFAULT nextval('public.appointments_id_seq'::regclass);


--
-- Name: doctors id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors ALTER COLUMN id SET DEFAULT nextval('public.doctors_id_seq'::regclass);


--
-- Name: lab_bookings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_bookings ALTER COLUMN id SET DEFAULT nextval('public.lab_bookings_id_seq'::regclass);


--
-- Name: lab_tests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_tests ALTER COLUMN id SET DEFAULT nextval('public.lab_tests_id_seq'::regclass);


--
-- Name: medicines id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medicines ALTER COLUMN id SET DEFAULT nextval('public.medicines_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: patients id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients ALTER COLUMN id SET DEFAULT nextval('public.patients_id_seq'::regclass);


--
-- Name: prescription_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_items ALTER COLUMN id SET DEFAULT nextval('public.prescription_items_id_seq'::regclass);


--
-- Name: prescriptions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions ALTER COLUMN id SET DEFAULT nextval('public.prescriptions_id_seq'::regclass);


--
-- Name: reviews id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews ALTER COLUMN id SET DEFAULT nextval('public.reviews_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
67424d62-fa12-4ddb-b4cc-e2d27c333e4c	b9c03a417cab6fef2f7afbed96e725ee91d2344ef93688cae9fb5b5879ba85ed	2026-12-06 23:00:18.669174+05:30	20261206173018_init	\N	\N	2026-12-06 23:00:18.261169+05:30	1
e341b39c-4d27-4e98-a882-0d988f137c59	0c59671a7ff088bfa9ced0281393416441801ba49563d144e574cb8188822968	2026-12-06 23:03:25.685443+05:30	20261206173032_constraints	\N	\N	2026-12-06 23:03:25.629605+05:30	1
\.


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appointments (id, patient_id, doctor_id, appointment_date, slot_time, reason, status, created_at, updated_at) FROM stdin;
1	1	1	2026-11-28	11:00:00	Chest discomfort and breathlessness on climbing stairs	COMPLETED	2026-11-26 04:30:00	2026-12-06 18:01:23.579
2	1	2	2026-11-14	11:30:00	Itchy rash on forearms	COMPLETED	2026-11-13 04:30:00	2026-12-06 18:01:23.584
3	1	5	2026-12-02	11:00:00	Fever & cold for 3 days	COMPLETED	2026-11-30 04:30:00	2026-12-06 18:01:23.587
4	1	4	2026-12-04	10:30:00	Knee pain while running	CANCELLED	2026-12-02 04:30:00	2026-12-06 18:01:23.589
5	1	1	2026-12-07	10:00:00	Follow-up: BP and ECG review	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.592
6	1	6	2026-12-09	11:00:00	Recurring migraine	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.594
7	2	1	2026-12-06	10:00:00	Chest pain since 2 days	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.597
8	3	1	2026-12-06	10:30:00	BP review	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.599
9	5	1	2026-12-06	11:30:00	Palpitations at night	COMPLETED	2026-12-04 04:30:00	2026-12-06 18:01:23.601
10	4	1	2026-12-06	12:00:00	Lab report discussion	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.603
11	7	1	2026-12-06	15:00:00	Routine heart check-up	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.605
12	6	5	2026-12-06	09:30:00	Cough and mild fever	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.607
13	3	12	2026-12-06	09:00:00	Diabetes follow-up	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.609
14	2	5	2026-12-05	10:00:00	Throat infection	COMPLETED	2026-12-03 04:30:00	2026-12-06 18:01:23.611
15	6	3	2026-12-05	09:00:00	Vaccination (MMR booster)	COMPLETED	2026-12-03 04:30:00	2026-12-06 18:01:23.614
16	3	4	2026-12-04	11:30:00	Lower back pain	COMPLETED	2026-12-02 04:30:00	2026-12-06 18:01:23.616
17	5	7	2026-12-04	10:30:00	ECG review	NO_SHOW	2026-12-02 04:30:00	2026-12-06 18:01:23.618
18	4	8	2026-12-03	11:00:00	Irregular periods	COMPLETED	2026-12-01 04:30:00	2026-12-06 18:01:23.62
19	2	9	2026-12-02	12:00:00	Blocked nose and sinus pain	COMPLETED	2026-12-01 04:30:00	2026-12-06 18:01:23.622
20	7	10	2026-12-03	11:30:00	Trouble sleeping	COMPLETED	2026-12-01 04:30:00	2026-12-06 18:01:23.624
21	5	6	2026-12-02	10:00:00	Numbness in left hand	COMPLETED	2026-11-30 04:30:00	2026-12-06 18:01:23.626
22	4	12	2026-12-01	08:30:00	Annual health check-up	COMPLETED	2026-11-29 04:30:00	2026-12-06 18:01:23.628
23	2	11	2026-12-01	11:00:00	Hair fall	CANCELLED	2026-11-29 04:30:00	2026-12-06 18:01:23.631
24	3	1	2026-11-30	12:30:00	Hypertension review	COMPLETED	2026-11-28 04:30:00	2026-12-06 18:01:23.633
25	7	5	2026-11-30	10:30:00	Stomach ache	COMPLETED	2026-11-28 04:30:00	2026-12-06 18:01:23.635
26	2	2	2026-12-08	11:00:00	Eczema follow-up	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.637
27	6	3	2026-12-08	11:00:00	Growth monitoring	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.639
28	5	4	2026-12-10	10:00:00	Knee replacement consult	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.641
29	4	8	2026-12-11	10:30:00	Pregnancy planning consult	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.643
30	3	7	2026-12-12	11:00:00	Echo report review	CONFIRMED	2026-12-04 04:30:00	2026-12-06 18:01:23.645
31	2	1	2026-11-21	14:00:00	Consultation	COMPLETED	2026-11-19 04:30:00	2026-12-06 18:01:23.648
32	4	1	2026-11-11	14:00:00	Consultation	COMPLETED	2026-11-09 04:30:00	2026-12-06 18:01:23.654
33	3	1	2026-11-04	14:00:00	Consultation	COMPLETED	2026-11-02 04:30:00	2026-12-06 18:01:23.658
34	4	2	2026-11-18	14:00:00	Consultation	COMPLETED	2026-11-16 04:30:00	2026-12-06 18:01:23.664
35	7	2	2026-11-07	14:00:00	Consultation	COMPLETED	2026-11-06 04:30:00	2026-12-06 18:01:23.669
36	6	3	2026-11-21	12:00:00	Consultation	COMPLETED	2026-11-20 04:30:00	2026-12-06 18:01:23.673
37	6	3	2026-10-27	12:00:00	Consultation	COMPLETED	2026-10-25 04:30:00	2026-12-06 18:01:23.678
38	3	4	2026-11-20	14:00:00	Consultation	COMPLETED	2026-11-18 04:30:00	2026-12-06 18:01:23.682
39	2	4	2026-11-01	14:00:00	Consultation	COMPLETED	2026-10-30 04:30:00	2026-12-06 18:01:23.686
40	2	5	2026-11-24	12:00:00	Consultation	COMPLETED	2026-11-22 04:30:00	2026-12-06 18:01:23.69
41	5	5	2026-11-14	12:00:00	Consultation	COMPLETED	2026-11-12 04:30:00	2026-12-06 18:01:23.694
42	5	6	2026-11-17	14:00:00	Consultation	COMPLETED	2026-11-15 04:30:00	2026-12-06 18:01:23.699
43	7	6	2026-11-06	14:00:00	Consultation	COMPLETED	2026-11-04 04:30:00	2026-12-06 18:01:23.704
44	3	7	2026-11-12	14:00:00	Consultation	COMPLETED	2026-11-10 04:30:00	2026-12-06 18:01:23.709
45	5	12	2026-11-10	11:00:00	Consultation	COMPLETED	2026-11-08 04:30:00	2026-12-06 18:01:23.714
\.


--
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctors (id, user_id, specialization, qualifications, experience_years, consultation_fee, rating, bio, timings, is_available) FROM stdin;
8	10	Gynecologist	MBBS, MS (Obstetrics & Gynaecology)	13	850.00	0.0	Pregnancy care, PCOS, menstrual disorders and women's wellness.	{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5, 6]}	t
9	11	ENT Specialist	MBBS, MS (ENT)	10	650.00	0.0	Sinusitis, hearing loss, tonsillitis and voice disorders.	{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 1, 3, 5, 6]}	t
10	12	Psychiatrist	MBBS, MD (Psychiatry)	6	900.00	0.0	Anxiety, depression, sleep problems and stress management.	{"end": "18:00", "start": "11:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5]}	t
11	13	Dermatologist	MBBS, DDVL	5	550.00	0.0	Cosmetic dermatology, allergies and skin infections.	{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 2, 4, 6]}	t
13	15	ENT Specialist	MBBS, DLO	20	700.00	0.0	Currently on sabbatical.	{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5]}	f
3	5	Pediatrician	MBBS, MD (Pediatrics)	12	700.00	4.5	Child health, vaccinations, growth monitoring and newborn care.	{"end": "15:00", "start": "09:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5, 6]}	t
5	7	General Physician	MBBS, DNB (Family Medicine)	7	500.00	5.0	First point of care for fever, infections, diabetes and lifestyle conditions.	{"end": "19:00", "start": "09:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 1, 2, 3, 4, 6]}	t
4	6	Orthopedic	MBBS, MS (Orthopaedics)	11	900.00	4.5	Sports injuries, joint pain, fractures and arthroscopic knee surgery.	{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 1, 2, 4, 5, 6]}	t
6	8	Neurologist	MBBS, MD, DM (Neurology)	15	1000.00	4.5	Migraine, epilepsy, stroke follow-up and nerve disorders.	{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5]}	t
2	4	Dermatologist	MBBS, MD (Dermatology)	9	600.00	4.5	Treats acne, eczema, psoriasis, hair fall and pigmentation with an evidence-first approach.	{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5, 6]}	t
7	9	Cardiologist	MBBS, MD, DNB (Cardiology)	8	750.00	4.0	Echocardiography, heart failure clinic and cardiac risk assessment.	{"end": "17:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [1, 2, 3, 4, 5, 6]}	t
12	14	General Physician	MBBS, MD (General Medicine)	18	600.00	5.0	Chronic disease management, elderly care and preventive health check-ups.	{"end": "14:00", "start": "08:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 1, 2, 3, 4, 5, 6]}	t
1	3	Cardiologist	MBBS, MD (Medicine), DM (Cardiology)	14	800.00	4.7	Senior interventional cardiologist focused on preventive heart care, hypertension and post-angioplasty rehabilitation.	{"end": "18:00", "start": "10:00", "breakEnd": "14:00", "breakStart": "13:00", "slotMinutes": 30, "workingDays": [0, 1, 2, 3, 5, 6]}	t
\.


--
-- Data for Name: lab_bookings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.lab_bookings (id, patient_id, lab_test_id, ordered_by_doctor_id, appointment_id, booking_date, status, report_url, result_summary, created_at, updated_at) FROM stdin;
1	1	2	1	1	2026-11-29	REPORT_READY	/api/lab-bookings/1/report	LDL mildly elevated (142 mg/dL). Other values within range.	2026-11-28 04:30:00	2026-12-06 18:01:23.829
2	1	1	\N	\N	2026-12-05	SAMPLE_COLLECTED	\N	\N	2026-12-04 04:30:00	2026-12-06 18:01:23.832
3	1	3	\N	\N	2026-11-16	REPORT_READY	/api/lab-bookings/3/report	HbA1c 5.4% - normal.	2026-11-15 04:30:00	2026-12-06 18:01:23.838
4	2	5	\N	\N	2026-12-07	BOOKED	\N	\N	2026-12-05 04:30:00	2026-12-06 18:01:23.84
5	3	6	\N	\N	2026-12-03	REPORT_READY	/api/lab-bookings/5/report	Vitamin D 18 ng/mL - insufficient.	2026-12-02 04:30:00	2026-12-06 18:01:23.845
6	4	4	\N	\N	2026-12-08	BOOKED	\N	\N	2026-12-05 04:30:00	2026-12-06 18:01:23.847
7	5	5	1	9	2026-12-06	BOOKED	\N	\N	2026-12-05 04:30:00	2026-12-06 18:01:23.849
8	5	7	\N	\N	2026-12-04	SAMPLE_COLLECTED	\N	\N	2026-12-03 04:30:00	2026-12-06 18:01:23.852
\.


--
-- Data for Name: lab_tests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.lab_tests (id, name, description, price, turnaround_hours, is_active) FROM stdin;
1	Complete Blood Count (CBC)	Haemoglobin, WBC, platelets and RBC indices.	350.00	12	t
2	Lipid Profile	Total cholesterol, HDL, LDL and triglycerides.	600.00	24	t
3	HbA1c	3-month average blood sugar.	450.00	24	t
4	Liver Function Test (LFT)	Bilirubin, SGOT, SGPT, ALP and proteins.	700.00	24	t
5	Thyroid Profile (T3, T4, TSH)	Thyroid hormone levels.	550.00	24	t
6	Vitamin D (25-OH)	Vitamin D deficiency screening.	1200.00	48	t
7	Kidney Function Test (KFT)	Urea, creatinine, uric acid and electrolytes.	650.00	24	t
\.


--
-- Data for Name: medicines; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medicines (id, name, category, description, manufacturer, price, stock, expiry_date, is_active, created_at, updated_at) FROM stdin;
1	Paracetamol 650mg	Analgesic	Fever and mild-to-moderate pain relief.	Micro Labs	32.00	120	2028-05-29	t	2026-12-06 18:01:23.521	2026-12-06 18:01:23.521
2	Cetirizine 10mg	Antihistamine	Allergy, sneezing and itching.	Cipla	18.00	8	2028-01-10	t	2026-12-06 18:01:23.525	2026-12-06 18:01:23.525
3	Azithromycin 250mg	Antibiotic	Macrolide antibiotic for respiratory infections.	Alembic	145.00	0	2027-10-02	t	2026-12-06 18:01:23.527	2026-12-06 18:01:23.527
4	Vitamin C 500mg	Supplement	Immunity support.	Abbott	25.00	200	2028-07-28	t	2026-12-06 18:01:23.53	2026-12-06 18:01:23.53
5	Omeprazole 20mg	Antacid	Acidity and GERD.	Dr. Reddy's	48.00	90	2028-04-19	t	2026-12-06 18:01:23.532	2026-12-06 18:01:23.532
6	Amoxicillin 500mg	Antibiotic	Broad-spectrum penicillin antibiotic.	GSK	85.00	60	2026-12-26	t	2026-12-06 18:01:23.535	2026-12-06 18:01:23.535
7	Ibuprofen 400mg	Analgesic	Pain and inflammation.	Abbott	28.00	75	2028-02-29	t	2026-12-06 18:01:23.537	2026-12-06 18:01:23.537
8	Metformin 500mg	Antidiabetic	Type 2 diabetes.	USV	35.00	150	2028-11-05	t	2026-12-06 18:01:23.54	2026-12-06 18:01:23.54
9	Amlodipine 5mg	Antihypertensive	High blood pressure.	Pfizer	40.00	80	2028-09-16	t	2026-12-06 18:01:23.542	2026-12-06 18:01:23.542
10	Atorvastatin 10mg	Cardiac	Cholesterol control.	Ranbaxy	95.00	70	2028-07-28	t	2026-12-06 18:01:23.544	2026-12-06 18:01:23.544
11	Pantoprazole 40mg	Antacid	Acid reflux and ulcers.	Sun Pharma	55.00	5	2028-03-30	t	2026-12-06 18:01:23.546	2026-12-06 18:01:23.546
12	ORS Sachet	Rehydration	Oral rehydration salts.	FDC	20.00	100	2027-12-06	t	2026-12-06 18:01:23.549	2026-12-06 18:01:23.549
13	Cough Syrup 100ml	Respiratory	Dry and wet cough relief.	Glenmark	110.00	40	2027-11-01	t	2026-12-06 18:01:23.551	2026-12-06 18:01:23.551
14	Montelukast 10mg	Respiratory	Asthma and allergic rhinitis.	Cipla	120.00	55	2028-05-09	t	2026-12-06 18:01:23.553	2026-12-06 18:01:23.553
15	Vitamin D3 60000 IU	Supplement	Weekly vitamin D supplement.	Mankind	130.00	30	2028-06-18	t	2026-12-06 18:01:23.555	2026-12-06 18:01:23.555
16	Calcium + D3	Supplement	Bone health.	Torrent	90.00	45	2028-08-07	t	2026-12-06 18:01:23.557	2026-12-06 18:01:23.557
17	Losartan 50mg	Antihypertensive	Hypertension, kidney protection.	Lupin	65.00	65	2028-07-18	t	2026-12-06 18:01:23.559	2026-12-06 18:01:23.559
18	Ciprofloxacin 500mg	Antibiotic	Expired batch - blocked from ordering (R8 demo).	Bayer	70.00	25	2026-11-26	t	2026-12-06 18:01:23.56	2026-12-06 18:01:23.56
19	Clopidogrel 75mg	Cardiac	Antiplatelet after heart events.	Sanofi	105.00	3	2028-03-30	t	2026-12-06 18:01:23.562	2026-12-06 18:01:23.562
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_items (id, order_id, medicine_id, quantity, unit_price) FROM stdin;
1	1	1	6	32.00
2	1	2	5	18.00
3	1	4	10	25.00
4	2	9	30	40.00
5	2	10	30	95.00
6	3	6	15	85.00
7	3	7	6	28.00
8	4	8	60	35.00
9	4	17	30	65.00
10	5	14	10	120.00
11	6	17	30	65.00
12	6	16	30	90.00
13	7	5	14	48.00
14	7	12	6	20.00
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (id, patient_id, prescription_id, total_amount, status, delivery_address, created_at, updated_at) FROM stdin;
1	1	3	532.00	DELIVERED	12 MG Road, Pune	2026-12-02 09:30:00	2026-12-06 18:01:23.785
2	1	1	4050.00	DELIVERED	12 MG Road, Pune	2026-11-29 09:30:00	2026-12-06 18:01:23.796
3	2	\N	1443.00	PENDING	45 Park Street, Kolkata	2026-12-05 09:30:00	2026-12-06 18:01:23.801
4	3	\N	4050.00	DELIVERED	8 Marine Drive, Mumbai	2026-12-03 09:30:00	2026-12-06 18:01:23.805
5	4	\N	1200.00	CANCELLED	21 Banjara Hills, Hyderabad	2026-12-01 09:30:00	2026-12-06 18:01:23.81
6	5	\N	4650.00	PENDING	3 Civil Lines, Jaipur	2026-12-06 09:30:00	2026-12-06 18:01:23.815
7	7	\N	792.00	DELIVERED	77 Koramangala, Bengaluru	2026-12-04 09:30:00	2026-12-06 18:01:23.819
\.


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.patients (id, user_id, age, gender, blood_group, address, allergies, emergency_contact) FROM stdin;
1	16	28	FEMALE	B+	12 MG Road, Pune	Penicillin	9812345699
2	17	41	MALE	O+	45 Park Street, Kolkata	\N	9812345698
3	18	55	MALE	A+	8 Marine Drive, Mumbai	Sulfa drugs	9812345697
4	19	34	FEMALE	AB+	21 Banjara Hills, Hyderabad	\N	9812345696
5	20	62	MALE	B-	3 Civil Lines, Jaipur	Aspirin	9812345695
6	21	7	FEMALE	O-	9 Salt Lake, Kolkata	\N	9812345694
7	22	37	MALE	A-	77 Koramangala, Bengaluru	\N	9812345693
\.


--
-- Data for Name: prescription_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.prescription_items (id, prescription_id, medicine_id, dose, frequency, duration, quantity) FROM stdin;
1	1	9	1 tab	Once daily	30 days	30
2	1	10	1 tab	Once at night	30 days	30
3	1	19	1 tab	Once daily	10 days	10
4	2	2	1 tab	Once at night	5 days	5
5	2	4	1 tab	Once daily	15 days	15
6	3	1	1 tab	Twice daily	3 days	6
7	3	2	1 tab	Once at night	5 days	5
8	3	4	1 tab	Once daily	10 days	10
9	3	3	1 tab	Once daily	3 days	3
10	4	17	1 tab	Once daily	30 days	30
11	4	16	1 tab	Once daily	30 days	30
12	5	6	1 cap	Thrice daily	5 days	15
13	5	7	1 tab	Twice daily after food	3 days	6
\.


--
-- Data for Name: prescriptions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.prescriptions (id, appointment_id, doctor_id, patient_id, diagnosis, notes, created_at, updated_at) FROM stdin;
1	1	1	1	Stage 1 hypertension	Low-salt diet, 30 min brisk walk daily. Review after 1 week with BP chart.	2026-11-28 06:30:00	2026-12-06 18:01:23.752
2	2	2	1	Contact dermatitis	Avoid harsh soaps. Use fragrance-free moisturiser.	2026-11-14 06:30:00	2026-12-06 18:01:23.765
3	3	5	1	Viral fever with URTI	Drink warm water. Review after 3 days if fever persists.	2026-12-02 06:30:00	2026-12-06 18:01:23.77
4	9	1	5	Sinus tachycardia - rule out thyroid	Avoid caffeine. Get thyroid profile done.	2026-12-06 06:30:00	2026-12-06 18:01:23.775
5	14	5	2	Acute pharyngitis	Salt-water gargles thrice daily.	2026-12-05 06:30:00	2026-12-06 18:01:23.78
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reviews (id, doctor_id, patient_id, appointment_id, rating, comment, created_at) FROM stdin;
1	1	2	31	5	Very thorough, explained my ECG clearly.	2026-11-22 04:30:00
2	1	4	32	5	Calm and reassuring. Highly recommended.	2026-11-12 04:30:00
3	1	3	33	4	Good consultation, slight wait at the clinic.	2026-11-05 04:30:00
4	2	4	34	5	My skin cleared up in two weeks!	2026-11-19 04:30:00
5	2	7	35	4	Helpful advice on skincare routine.	2026-11-09 04:30:00
6	3	6	36	5	Wonderful with kids. My daughter loved her.	2026-11-23 04:30:00
7	3	6	37	4	Patient and kind.	2026-10-28 04:30:00
8	4	3	38	4	Back pain much better after physiotherapy plan.	2026-11-21 04:30:00
9	4	2	39	5	Excellent diagnosis of my knee injury.	2026-11-02 04:30:00
10	5	2	40	5	Quick and to the point. Fever gone in 3 days.	2026-11-25 04:30:00
11	5	5	41	5	Takes time to listen.	2026-11-15 04:30:00
12	6	5	42	5	Finally found the cause of my headaches.	2026-11-18 04:30:00
13	6	7	43	4	Very knowledgeable.	2026-11-07 04:30:00
14	7	3	44	4	Clear explanation of my echo report.	2026-11-13 04:30:00
15	12	5	45	5	Experienced and practical.	2026-11-11 04:30:00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, name, email, password_hash, phone, role, is_active, created_at, updated_at) FROM stdin;
1	Hospital Admin	admin@medicare.in	$2b$10$47ES8/re2UQn08wzwTvaiuAOZIYovwWKl2TZNAEe3.tDVSNEbsPqS	9800000001	ADMIN	t	2026-09-07 04:30:00	2026-12-06 18:01:23.111
2	Ramesh Kumar	pharma@medicare.in	$2b$10$tWhrc5jZW3tFM9xiKrxmDui668HpqvdL3DBdz3emPvyNUZBWXFMF6	9800000002	PHARMACIST	t	2026-09-07 04:30:00	2026-12-06 18:01:23.188
3	Dr. Ananya Rao	dr.rao@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500001	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.264
4	Dr. Vikram Khan	dr.khan@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500002	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.276
5	Dr. Meera Iyer	dr.iyer@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500003	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.282
6	Dr. Arjun Nair	dr.nair@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500004	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.288
7	Dr. Kavya Shah	dr.shah@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500005	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.293
8	Dr. Rohit Das	dr.das@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500006	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.298
9	Dr. Rahul Verma	dr.verma@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500007	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.303
10	Dr. Neha Kapoor	dr.kapoor@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500008	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.308
11	Dr. Suresh Menon	dr.menon@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500009	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.312
12	Dr. Farah Ali	dr.ali@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500010	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.317
13	Dr. Pooja Desai	dr.desai@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500011	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.322
14	Dr. Imran Sheikh	dr.sheikh@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500012	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.327
15	Dr. Sameer Gupta	dr.gupta@medicare.in	$2b$10$nYcdKaLh36qZJc18/JDpxugM4DCUDR2jqcrAI6L0Iy0N0NWeXJH3K	9876500013	DOCTOR	t	2026-09-07 04:30:00	2026-12-06 18:01:23.333
16	Priya Patel	priya@medicare.in	$2b$10$e125lJqbvGkH4KBqKNXWpehoDLOS6e2Wv0MDtu5o8Zgs6yok6.M/.	9812345601	PATIENT	t	2026-10-07 04:30:00	2026-12-06 18:01:23.482
17	Aarav Sharma	aarav@medicare.in	$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC	9812345602	PATIENT	t	2026-10-22 04:30:00	2026-12-06 18:01:23.491
18	Rohan Mehta	rohan@medicare.in	$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC	9812345603	PATIENT	t	2026-11-06 04:30:00	2026-12-06 18:01:23.498
19	Sneha Reddy	sneha@medicare.in	$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC	9812345604	PATIENT	t	2026-11-16 04:30:00	2026-12-06 18:01:23.502
20	Karan Singh	karan@medicare.in	$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC	9812345605	PATIENT	t	2026-11-24 04:30:00	2026-12-06 18:01:23.507
21	Ishita Bose	ishita@medicare.in	$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC	9812345606	PATIENT	t	2026-12-01 04:30:00	2026-12-06 18:01:23.512
22	Vivek Joshi	vivek@medicare.in	$2b$10$SL4l8lwxRqtYzvo.ju3sk.6/MbytAuERX4RRzvOcbZTXUfMsdWShC	9812345607	PATIENT	t	2026-12-04 04:30:00	2026-12-06 18:01:23.517
\.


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
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- Name: lab_bookings lab_bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_pkey PRIMARY KEY (id);


--
-- Name: lab_tests lab_tests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_tests
    ADD CONSTRAINT lab_tests_pkey PRIMARY KEY (id);


--
-- Name: medicines medicines_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medicines
    ADD CONSTRAINT medicines_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: patients patients_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_pkey PRIMARY KEY (id);


--
-- Name: prescription_items prescription_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_pkey PRIMARY KEY (id);


--
-- Name: prescriptions prescriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_pkey PRIMARY KEY (id);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: appointments_appointment_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX appointments_appointment_date_idx ON public.appointments USING btree (appointment_date);


--
-- Name: appointments_doctor_id_appointment_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX appointments_doctor_id_appointment_date_idx ON public.appointments USING btree (doctor_id, appointment_date);


--
-- Name: appointments_patient_id_appointment_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX appointments_patient_id_appointment_date_idx ON public.appointments USING btree (patient_id, appointment_date);


--
-- Name: doctors_specialization_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX doctors_specialization_idx ON public.doctors USING btree (specialization);


--
-- Name: doctors_user_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX doctors_user_id_key ON public.doctors USING btree (user_id);


--
-- Name: idx_medicines_name_lower; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_medicines_name_lower ON public.medicines USING btree (lower((name)::text));


--
-- Name: idx_users_name_lower; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_name_lower ON public.users USING btree (lower((name)::text));


--
-- Name: lab_bookings_patient_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX lab_bookings_patient_id_idx ON public.lab_bookings USING btree (patient_id);


--
-- Name: lab_bookings_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX lab_bookings_status_idx ON public.lab_bookings USING btree (status);


--
-- Name: lab_tests_name_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX lab_tests_name_key ON public.lab_tests USING btree (name);


--
-- Name: medicines_category_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medicines_category_idx ON public.medicines USING btree (category);


--
-- Name: medicines_name_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medicines_name_idx ON public.medicines USING btree (name);


--
-- Name: order_items_order_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX order_items_order_id_idx ON public.order_items USING btree (order_id);


--
-- Name: orders_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_created_at_idx ON public.orders USING btree (created_at);


--
-- Name: orders_patient_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_patient_id_idx ON public.orders USING btree (patient_id);


--
-- Name: orders_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_status_idx ON public.orders USING btree (status);


--
-- Name: patients_user_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX patients_user_id_key ON public.patients USING btree (user_id);


--
-- Name: prescription_items_prescription_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX prescription_items_prescription_id_idx ON public.prescription_items USING btree (prescription_id);


--
-- Name: prescriptions_appointment_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX prescriptions_appointment_id_key ON public.prescriptions USING btree (appointment_id);


--
-- Name: prescriptions_doctor_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX prescriptions_doctor_id_idx ON public.prescriptions USING btree (doctor_id);


--
-- Name: prescriptions_patient_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX prescriptions_patient_id_idx ON public.prescriptions USING btree (patient_id);


--
-- Name: reviews_appointment_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX reviews_appointment_id_key ON public.reviews USING btree (appointment_id);


--
-- Name: reviews_doctor_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX reviews_doctor_id_idx ON public.reviews USING btree (doctor_id);


--
-- Name: uq_appt_doctor_slot; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_appt_doctor_slot ON public.appointments USING btree (doctor_id, appointment_date, slot_time) WHERE (status <> 'CANCELLED'::public."AppointmentStatus");


--
-- Name: uq_appt_patient_slot; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_appt_patient_slot ON public.appointments USING btree (patient_id, appointment_date, slot_time) WHERE (status <> 'CANCELLED'::public."AppointmentStatus");


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: users_role_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_role_idx ON public.users USING btree (role);


--
-- Name: appointments appointments_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: appointments appointments_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: doctors doctors_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: lab_bookings lab_bookings_appointment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: lab_bookings lab_bookings_lab_test_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_lab_test_id_fkey FOREIGN KEY (lab_test_id) REFERENCES public.lab_tests(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: lab_bookings lab_bookings_ordered_by_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_ordered_by_doctor_id_fkey FOREIGN KEY (ordered_by_doctor_id) REFERENCES public.doctors(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: lab_bookings lab_bookings_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: order_items order_items_medicine_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_medicine_id_fkey FOREIGN KEY (medicine_id) REFERENCES public.medicines(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: orders orders_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: orders orders_prescription_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_prescription_id_fkey FOREIGN KEY (prescription_id) REFERENCES public.prescriptions(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: patients patients_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: prescription_items prescription_items_medicine_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_medicine_id_fkey FOREIGN KEY (medicine_id) REFERENCES public.medicines(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: prescription_items prescription_items_prescription_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_prescription_id_fkey FOREIGN KEY (prescription_id) REFERENCES public.prescriptions(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: prescriptions prescriptions_appointment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: prescriptions prescriptions_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: prescriptions prescriptions_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: reviews reviews_appointment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: reviews reviews_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: reviews reviews_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--


