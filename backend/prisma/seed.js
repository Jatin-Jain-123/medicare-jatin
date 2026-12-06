/**
 * MediCare seed - realistic demo data, generated relative to "today" so that
 * dashboards, today's queue and the 7-day charts always look alive.
 *
 *   npm run db:seed    (wipes all tables first, then inserts)
 *   npm run db:reset   (drops DB, re-applies migrations, then runs this seed)
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { addDays, fromDbDate, todayStr, toDbDate, toDbTime } from '../src/utils/date.js';
import { generateSlots, worksOn } from '../src/utils/slots.js';

const prisma = new PrismaClient();
const TODAY = todayStr();
const hash = (password) => bcrypt.hashSync(password, 10);

/** Timestamp `days` from today at a given hour (IST-ish wall clock, stored UTC). */
const at = (days, hour = 10) => new Date(`${addDays(TODAY, days)}T${String(hour).padStart(2, '0')}:00:00+05:30`);

const shift = (workingDays, start = '10:00', end = '17:00') => ({
  workingDays,
  start,
  end,
  slotMinutes: 30,
  breakStart: '13:00',
  breakEnd: '14:00',
});

// 0=Sun ... 6=Sat
const DOCTORS = [
  { name: 'Dr. Ananya Rao', email: 'dr.rao@medicare.in', phone: '9876500001', specialization: 'Cardiologist', qualifications: 'MBBS, MD (Medicine), DM (Cardiology)', experienceYears: 14, fee: 800, timings: shift([0, 1, 2, 3, 5, 6], '10:00', '18:00'), bio: 'Senior interventional cardiologist focused on preventive heart care, hypertension and post-angioplasty rehabilitation.' },
  { name: 'Dr. Vikram Khan', email: 'dr.khan@medicare.in', phone: '9876500002', specialization: 'Dermatologist', qualifications: 'MBBS, MD (Dermatology)', experienceYears: 9, fee: 600, timings: shift([1, 2, 3, 4, 5, 6]), bio: 'Treats acne, eczema, psoriasis, hair fall and pigmentation with an evidence-first approach.' },
  { name: 'Dr. Meera Iyer', email: 'dr.iyer@medicare.in', phone: '9876500003', specialization: 'Pediatrician', qualifications: 'MBBS, MD (Pediatrics)', experienceYears: 12, fee: 700, timings: shift([1, 2, 3, 4, 5, 6], '09:00', '15:00'), bio: 'Child health, vaccinations, growth monitoring and newborn care.' },
  { name: 'Dr. Arjun Nair', email: 'dr.nair@medicare.in', phone: '9876500004', specialization: 'Orthopedic', qualifications: 'MBBS, MS (Orthopaedics)', experienceYears: 11, fee: 900, timings: shift([0, 1, 2, 4, 5, 6]), bio: 'Sports injuries, joint pain, fractures and arthroscopic knee surgery.' },
  { name: 'Dr. Kavya Shah', email: 'dr.shah@medicare.in', phone: '9876500005', specialization: 'General Physician', qualifications: 'MBBS, DNB (Family Medicine)', experienceYears: 7, fee: 500, timings: shift([0, 1, 2, 3, 4, 6], '09:00', '19:00'), bio: 'First point of care for fever, infections, diabetes and lifestyle conditions.' },
  { name: 'Dr. Rohit Das', email: 'dr.das@medicare.in', phone: '9876500006', specialization: 'Neurologist', qualifications: 'MBBS, MD, DM (Neurology)', experienceYears: 15, fee: 1000, timings: shift([1, 2, 3, 4, 5]), bio: 'Migraine, epilepsy, stroke follow-up and nerve disorders.' },
  { name: 'Dr. Rahul Verma', email: 'dr.verma@medicare.in', phone: '9876500007', specialization: 'Cardiologist', qualifications: 'MBBS, MD, DNB (Cardiology)', experienceYears: 8, fee: 750, timings: shift([1, 2, 3, 4, 5, 6]), bio: 'Echocardiography, heart failure clinic and cardiac risk assessment.' },
  { name: 'Dr. Neha Kapoor', email: 'dr.kapoor@medicare.in', phone: '9876500008', specialization: 'Gynecologist', qualifications: 'MBBS, MS (Obstetrics & Gynaecology)', experienceYears: 13, fee: 850, timings: shift([1, 2, 3, 4, 5, 6]), bio: "Pregnancy care, PCOS, menstrual disorders and women's wellness." },
  { name: 'Dr. Suresh Menon', email: 'dr.menon@medicare.in', phone: '9876500009', specialization: 'ENT Specialist', qualifications: 'MBBS, MS (ENT)', experienceYears: 10, fee: 650, timings: shift([0, 1, 3, 5, 6]), bio: 'Sinusitis, hearing loss, tonsillitis and voice disorders.' },
  { name: 'Dr. Farah Ali', email: 'dr.ali@medicare.in', phone: '9876500010', specialization: 'Psychiatrist', qualifications: 'MBBS, MD (Psychiatry)', experienceYears: 6, fee: 900, timings: shift([1, 2, 3, 4, 5], '11:00', '18:00'), bio: 'Anxiety, depression, sleep problems and stress management.' },
  { name: 'Dr. Pooja Desai', email: 'dr.desai@medicare.in', phone: '9876500011', specialization: 'Dermatologist', qualifications: 'MBBS, DDVL', experienceYears: 5, fee: 550, timings: shift([0, 2, 4, 6]), bio: 'Cosmetic dermatology, allergies and skin infections.' },
  { name: 'Dr. Imran Sheikh', email: 'dr.sheikh@medicare.in', phone: '9876500012', specialization: 'General Physician', qualifications: 'MBBS, MD (General Medicine)', experienceYears: 18, fee: 600, timings: shift([0, 1, 2, 3, 4, 5, 6], '08:00', '14:00'), bio: 'Chronic disease management, elderly care and preventive health check-ups.' },
  // Deactivated doctor (R9): hidden from search, cannot be booked.
  { name: 'Dr. Sameer Gupta', email: 'dr.gupta@medicare.in', phone: '9876500013', specialization: 'ENT Specialist', qualifications: 'MBBS, DLO', experienceYears: 20, fee: 700, timings: shift([1, 2, 3, 4, 5]), bio: 'Currently on sabbatical.', isAvailable: false },
];

const PATIENTS = [
  { name: 'Priya Patel', email: 'priya@medicare.in', password: 'patient123', phone: '9812345601', age: 28, gender: 'FEMALE', bloodGroup: 'B+', address: '12 MG Road, Pune', allergies: 'Penicillin', emergencyContact: '9812345699', joined: -60 },
  { name: 'Aarav Sharma', email: 'aarav@medicare.in', phone: '9812345602', age: 41, gender: 'MALE', bloodGroup: 'O+', address: '45 Park Street, Kolkata', allergies: null, emergencyContact: '9812345698', joined: -45 },
  { name: 'Rohan Mehta', email: 'rohan@medicare.in', phone: '9812345603', age: 55, gender: 'MALE', bloodGroup: 'A+', address: '8 Marine Drive, Mumbai', allergies: 'Sulfa drugs', emergencyContact: '9812345697', joined: -30 },
  { name: 'Sneha Reddy', email: 'sneha@medicare.in', phone: '9812345604', age: 34, gender: 'FEMALE', bloodGroup: 'AB+', address: '21 Banjara Hills, Hyderabad', allergies: null, emergencyContact: '9812345696', joined: -20 },
  { name: 'Karan Singh', email: 'karan@medicare.in', phone: '9812345605', age: 62, gender: 'MALE', bloodGroup: 'B-', address: '3 Civil Lines, Jaipur', allergies: 'Aspirin', emergencyContact: '9812345695', joined: -12 },
  { name: 'Ishita Bose', email: 'ishita@medicare.in', phone: '9812345606', age: 7, gender: 'FEMALE', bloodGroup: 'O-', address: '9 Salt Lake, Kolkata', allergies: null, emergencyContact: '9812345694', joined: -5 },
  { name: 'Vivek Joshi', email: 'vivek@medicare.in', phone: '9812345607', age: 37, gender: 'MALE', bloodGroup: 'A-', address: '77 Koramangala, Bengaluru', allergies: null, emergencyContact: '9812345693', joined: -2 },
];

const MEDICINES = [
  { name: 'Paracetamol 650mg', category: 'Analgesic', price: 32, stock: 120, expiry: 540, manufacturer: 'Micro Labs', description: 'Fever and mild-to-moderate pain relief.' },
  { name: 'Cetirizine 10mg', category: 'Antihistamine', price: 18, stock: 8, expiry: 400, manufacturer: 'Cipla', description: 'Allergy, sneezing and itching.' },
  { name: 'Azithromycin 250mg', category: 'Antibiotic', price: 145, stock: 0, expiry: 300, manufacturer: 'Alembic', description: 'Macrolide antibiotic for respiratory infections.' },
  { name: 'Vitamin C 500mg', category: 'Supplement', price: 25, stock: 200, expiry: 600, manufacturer: 'Abbott', description: 'Immunity support.' },
  { name: 'Omeprazole 20mg', category: 'Antacid', price: 48, stock: 90, expiry: 500, manufacturer: "Dr. Reddy's", description: 'Acidity and GERD.' },
  { name: 'Amoxicillin 500mg', category: 'Antibiotic', price: 85, stock: 60, expiry: 20, manufacturer: 'GSK', description: 'Broad-spectrum penicillin antibiotic.' },
  { name: 'Ibuprofen 400mg', category: 'Analgesic', price: 28, stock: 75, expiry: 450, manufacturer: 'Abbott', description: 'Pain and inflammation.' },
  { name: 'Metformin 500mg', category: 'Antidiabetic', price: 35, stock: 150, expiry: 700, manufacturer: 'USV', description: 'Type 2 diabetes.' },
  { name: 'Amlodipine 5mg', category: 'Antihypertensive', price: 40, stock: 80, expiry: 650, manufacturer: 'Pfizer', description: 'High blood pressure.' },
  { name: 'Atorvastatin 10mg', category: 'Cardiac', price: 95, stock: 70, expiry: 600, manufacturer: 'Ranbaxy', description: 'Cholesterol control.' },
  { name: 'Pantoprazole 40mg', category: 'Antacid', price: 55, stock: 5, expiry: 480, manufacturer: 'Sun Pharma', description: 'Acid reflux and ulcers.' },
  { name: 'ORS Sachet', category: 'Rehydration', price: 20, stock: 100, expiry: 365, manufacturer: 'FDC', description: 'Oral rehydration salts.' },
  { name: 'Cough Syrup 100ml', category: 'Respiratory', price: 110, stock: 40, expiry: 330, manufacturer: 'Glenmark', description: 'Dry and wet cough relief.' },
  { name: 'Montelukast 10mg', category: 'Respiratory', price: 120, stock: 55, expiry: 520, manufacturer: 'Cipla', description: 'Asthma and allergic rhinitis.' },
  { name: 'Vitamin D3 60000 IU', category: 'Supplement', price: 130, stock: 30, expiry: 560, manufacturer: 'Mankind', description: 'Weekly vitamin D supplement.' },
  { name: 'Calcium + D3', category: 'Supplement', price: 90, stock: 45, expiry: 610, manufacturer: 'Torrent', description: 'Bone health.' },
  { name: 'Losartan 50mg', category: 'Antihypertensive', price: 65, stock: 65, expiry: 590, manufacturer: 'Lupin', description: 'Hypertension, kidney protection.' },
  { name: 'Ciprofloxacin 500mg', category: 'Antibiotic', price: 70, stock: 25, expiry: -10, manufacturer: 'Bayer', description: 'Expired batch - blocked from ordering (R8 demo).' },
  { name: 'Clopidogrel 75mg', category: 'Cardiac', price: 105, stock: 3, expiry: 480, manufacturer: 'Sanofi', description: 'Antiplatelet after heart events.' },
];

const LAB_TESTS = [
  { name: 'Complete Blood Count (CBC)', price: 350, turnaroundHours: 12, description: 'Haemoglobin, WBC, platelets and RBC indices.' },
  { name: 'Lipid Profile', price: 600, turnaroundHours: 24, description: 'Total cholesterol, HDL, LDL and triglycerides.' },
  { name: 'HbA1c', price: 450, turnaroundHours: 24, description: '3-month average blood sugar.' },
  { name: 'Liver Function Test (LFT)', price: 700, turnaroundHours: 24, description: 'Bilirubin, SGOT, SGPT, ALP and proteins.' },
  { name: 'Thyroid Profile (T3, T4, TSH)', price: 550, turnaroundHours: 24, description: 'Thyroid hormone levels.' },
  { name: 'Vitamin D (25-OH)', price: 1200, turnaroundHours: 48, description: 'Vitamin D deficiency screening.' },
  { name: 'Kidney Function Test (KFT)', price: 650, turnaroundHours: 24, description: 'Urea, creatinine, uric acid and electrolytes.' },
];

async function wipe() {
  const tables = ['reviews', 'lab_bookings', 'order_items', 'orders', 'prescription_items', 'prescriptions', 'appointments', 'lab_tests', 'medicines', 'patients', 'doctors', 'users'];
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${tables.map((t) => `"${t}"`).join(', ')} RESTART IDENTITY CASCADE`);
}

async function main() {
  console.log(`Seeding MediCare (today = ${TODAY}) ...`);
  await wipe();

  // ---- Users ---------------------------------------------------------------
  await prisma.user.create({
    data: { name: 'Hospital Admin', email: 'admin@medicare.in', passwordHash: hash('admin123'), phone: '9800000001', role: 'ADMIN', createdAt: at(-90) },
  });
  await prisma.user.create({
    data: { name: 'Ramesh Kumar', email: 'pharma@medicare.in', passwordHash: hash('pharma123'), phone: '9800000002', role: 'PHARMACIST', createdAt: at(-90) },
  });

  const doctorPassword = hash('doctor123');
  const doctors = [];
  for (const d of DOCTORS) {
    const user = await prisma.user.create({
      data: {
        name: d.name,
        email: d.email,
        passwordHash: doctorPassword,
        phone: d.phone,
        role: 'DOCTOR',
        createdAt: at(-90),
        doctor: {
          create: {
            specialization: d.specialization,
            qualifications: d.qualifications,
            experienceYears: d.experienceYears,
            consultationFee: d.fee,
            bio: d.bio,
            timings: d.timings,
            isAvailable: d.isAvailable ?? true,
          },
        },
      },
      include: { doctor: true },
    });
    doctors.push(user.doctor);
  }

  const patientPassword = hash('patient123');
  const patients = [];
  for (const p of PATIENTS) {
    const user = await prisma.user.create({
      data: {
        name: p.name,
        email: p.email,
        passwordHash: p.password ? hash(p.password) : patientPassword,
        phone: p.phone,
        role: 'PATIENT',
        createdAt: at(p.joined),
        patient: {
          create: {
            age: p.age,
            gender: p.gender,
            bloodGroup: p.bloodGroup,
            address: p.address,
            allergies: p.allergies,
            emergencyContact: p.emergencyContact,
          },
        },
      },
      include: { patient: true },
    });
    patients.push(user.patient);
  }

  // ---- Masters -------------------------------------------------------------
  const medicines = [];
  for (const m of MEDICINES) {
    medicines.push(
      await prisma.medicine.create({
        data: {
          name: m.name,
          category: m.category,
          description: m.description,
          manufacturer: m.manufacturer,
          price: m.price,
          stock: m.stock,
          expiryDate: toDbDate(addDays(TODAY, m.expiry)),
        },
      }),
    );
  }
  const med = (prefix) => medicines.find((m) => m.name.startsWith(prefix));

  const labTests = [];
  for (const t of LAB_TESTS) labTests.push(await prisma.labTest.create({ data: t }));
  const lab = (prefix) => labTests.find((t) => t.name.startsWith(prefix));

  // ---- Appointments --------------------------------------------------------
  const taken = new Set();
  /**
   * Book a slot for doctor/patient on `today + offset` (moved to the doctor's nearest
   * working day in the same direction unless exactDay), preferring slot index `slotIdx`.
   */
  async function appt(docIdx, patIdx, offset, slotIdx, status, reason, { exactDay = false } = {}) {
    const doctor = doctors[docIdx];
    const patient = patients[patIdx];
    let date = addDays(TODAY, offset);
    if (!worksOn(doctor.timings, date)) {
      if (exactDay) return null;
      const step = offset > 0 ? 1 : -1;
      while (!worksOn(doctor.timings, date)) date = addDays(date, step);
    }
    const slots = generateSlots(doctor.timings);
    for (let i = 0; i < slots.length; i += 1) {
      const time = slots[(slotIdx + i) % slots.length];
      const dKey = `d${doctor.id}|${date}|${time}`;
      const pKey = `p${patient.id}|${date}|${time}`;
      if (taken.has(dKey) || taken.has(pKey)) continue;
      if (status !== 'CANCELLED') {
        taken.add(dKey);
        taken.add(pKey);
      }
      return prisma.appointment.create({
        data: {
          doctorId: doctor.id,
          patientId: patient.id,
          appointmentDate: toDbDate(date),
          slotTime: toDbTime(time),
          reason,
          status,
          createdAt: at(Math.min(offset, 0) - 2),
        },
      });
    }
    throw new Error(`No free slot for doctor ${docIdx} on ${date}`);
  }

  // Doctor indexes: 0 Rao, 1 Khan, 2 Iyer, 3 Nair, 4 Shah, 5 Das, 6 Verma, 7 Kapoor, 8 Menon, 9 Ali, 10 Desai, 11 Sheikh
  // Patient indexes: 0 Priya, 1 Aarav, 2 Rohan, 3 Sneha, 4 Karan, 5 Ishita, 6 Vivek

  // Priya's story
  const priyaCardio = await appt(0, 0, -8, 2, 'COMPLETED', 'Chest discomfort and breathlessness on climbing stairs');
  const priyaSkin = await appt(1, 0, -21, 3, 'COMPLETED', 'Itchy rash on forearms');
  const priyaFever = await appt(4, 0, -4, 4, 'COMPLETED', 'Fever & cold for 3 days');
  await appt(3, 0, -2, 1, 'CANCELLED', 'Knee pain while running');
  await appt(0, 0, 1, 0, 'CONFIRMED', 'Follow-up: BP and ECG review');
  await appt(5, 0, 3, 2, 'CONFIRMED', 'Recurring migraine');

  // Dr. Rao's queue for today (only if Rao works today)
  await appt(0, 1, 0, 0, 'CONFIRMED', 'Chest pain since 2 days', { exactDay: true });
  await appt(0, 2, 0, 1, 'CONFIRMED', 'BP review', { exactDay: true });
  const karanToday = await appt(0, 4, 0, 3, 'COMPLETED', 'Palpitations at night', { exactDay: true });
  await appt(0, 3, 0, 4, 'CONFIRMED', 'Lab report discussion', { exactDay: true });
  await appt(0, 6, 0, 8, 'CONFIRMED', 'Routine heart check-up', { exactDay: true });

  // Other doctors today
  await appt(4, 5, 0, 1, 'CONFIRMED', 'Cough and mild fever', { exactDay: true });
  await appt(11, 2, 0, 2, 'CONFIRMED', 'Diabetes follow-up', { exactDay: true });
  await appt(1, 3, 0, 5, 'CONFIRMED', 'Acne flare-up', { exactDay: true });

  // Last 7 days (mixed statuses) - feeds the admin bar chart
  const aaravGp = await appt(4, 1, -1, 2, 'COMPLETED', 'Throat infection');
  await appt(2, 5, -1, 0, 'COMPLETED', 'Vaccination (MMR booster)');
  await appt(3, 2, -2, 3, 'COMPLETED', 'Lower back pain');
  await appt(6, 4, -2, 1, 'NO_SHOW', 'ECG review');
  await appt(7, 3, -3, 2, 'COMPLETED', 'Irregular periods');
  await appt(8, 1, -3, 4, 'COMPLETED', 'Blocked nose and sinus pain');
  await appt(9, 6, -3, 1, 'COMPLETED', 'Trouble sleeping');
  await appt(5, 4, -4, 0, 'COMPLETED', 'Numbness in left hand');
  await appt(11, 3, -5, 1, 'COMPLETED', 'Annual health check-up');
  await appt(10, 1, -5, 2, 'CANCELLED', 'Hair fall');
  await appt(0, 2, -6, 5, 'COMPLETED', 'Hypertension review');
  await appt(4, 6, -6, 3, 'COMPLETED', 'Stomach ache');

  // Upcoming week
  await appt(1, 1, 2, 2, 'CONFIRMED', 'Eczema follow-up');
  await appt(2, 5, 2, 4, 'CONFIRMED', 'Growth monitoring');
  await appt(3, 4, 4, 0, 'CONFIRMED', 'Knee replacement consult');
  await appt(7, 3, 5, 1, 'CONFIRMED', 'Pregnancy planning consult');
  await appt(6, 2, 6, 2, 'CONFIRMED', 'Echo report review');

  // Older completed visits that carry patient reviews
  const REVIEWS = [
    [0, 1, -15, 5, 'Very thorough, explained my ECG clearly.'],
    [0, 3, -25, 5, 'Calm and reassuring. Highly recommended.'],
    [0, 2, -32, 4, 'Good consultation, slight wait at the clinic.'],
    [1, 3, -18, 5, 'My skin cleared up in two weeks!'],
    [1, 6, -28, 4, 'Helpful advice on skincare routine.'],
    [2, 5, -14, 5, 'Wonderful with kids. My daughter loved her.'],
    [2, 5, -40, 4, 'Patient and kind.'],
    [3, 2, -16, 4, 'Back pain much better after physiotherapy plan.'],
    [3, 1, -35, 5, 'Excellent diagnosis of my knee injury.'],
    [4, 1, -12, 5, 'Quick and to the point. Fever gone in 3 days.'],
    [4, 4, -22, 5, 'Takes time to listen.'],
    [5, 4, -19, 5, 'Finally found the cause of my headaches.'],
    [5, 6, -30, 4, 'Very knowledgeable.'],
    [6, 2, -24, 4, 'Clear explanation of my echo report.'],
    [11, 4, -26, 5, 'Experienced and practical.'],
  ];
  for (const [docIdx, patIdx, offset, rating, comment] of REVIEWS) {
    const a = await appt(docIdx, patIdx, offset, 6, 'COMPLETED', 'Consultation');
    await prisma.review.create({
      data: { doctorId: a.doctorId, patientId: a.patientId, appointmentId: a.id, rating, comment, createdAt: at(offset + 1) },
    });
  }
  // Doctor rating = average of reviews
  const avg = await prisma.review.groupBy({ by: ['doctorId'], _avg: { rating: true } });
  for (const r of avg) {
    await prisma.doctor.update({ where: { id: r.doctorId }, data: { rating: Math.round(r._avg.rating * 10) / 10 } });
  }

  // ---- Prescriptions -------------------------------------------------------
  async function rx(appointment, diagnosis, notes, items) {
    if (!appointment) return null;
    return prisma.prescription.create({
      data: {
        appointmentId: appointment.id,
        doctorId: appointment.doctorId,
        patientId: appointment.patientId,
        diagnosis,
        notes,
        createdAt: new Date(`${fromDbDate(appointment.appointmentDate)}T12:00:00+05:30`),
        items: {
          create: items.map(([medicine, dose, frequency, duration, quantity]) => ({
            medicineId: medicine.id,
            dose,
            frequency,
            duration,
            quantity,
          })),
        },
      },
    });
  }

  const rxCardio = await rx(priyaCardio, 'Stage 1 hypertension', 'Low-salt diet, 30 min brisk walk daily. Review after 1 week with BP chart.', [
    [med('Amlodipine'), '1 tab', 'Once daily', '30 days', 30],
    [med('Atorvastatin'), '1 tab', 'Once at night', '30 days', 30],
    [med('Clopidogrel'), '1 tab', 'Once daily', '10 days', 10],
  ]);
  await rx(priyaSkin, 'Contact dermatitis', 'Avoid harsh soaps. Use fragrance-free moisturiser.', [
    [med('Cetirizine'), '1 tab', 'Once at night', '5 days', 5],
    [med('Vitamin C'), '1 tab', 'Once daily', '15 days', 15],
  ]);
  const rxFever = await rx(priyaFever, 'Viral fever with URTI', 'Drink warm water. Review after 3 days if fever persists.', [
    [med('Paracetamol'), '1 tab', 'Twice daily', '3 days', 6],
    [med('Cetirizine'), '1 tab', 'Once at night', '5 days', 5],
    [med('Vitamin C'), '1 tab', 'Once daily', '10 days', 10],
    [med('Azithromycin'), '1 tab', 'Once daily', '3 days', 3],
  ]);
  await rx(karanToday, 'Sinus tachycardia - rule out thyroid', 'Avoid caffeine. Get thyroid profile done.', [
    [med('Losartan'), '1 tab', 'Once daily', '30 days', 30],
    [med('Calcium'), '1 tab', 'Once daily', '30 days', 30],
  ]);
  await rx(aaravGp, 'Acute pharyngitis', 'Salt-water gargles thrice daily.', [
    [med('Amoxicillin'), '1 cap', 'Thrice daily', '5 days', 15],
    [med('Ibuprofen'), '1 tab', 'Twice daily after food', '3 days', 6],
  ]);

  // ---- Pharmacy orders -----------------------------------------------------
  async function order(patIdx, daysAgo, status, items, prescription = null) {
    const total = items.reduce((s, [m, q]) => s + Number(m.price) * q, 0);
    return prisma.order.create({
      data: {
        patientId: patients[patIdx].id,
        prescriptionId: prescription?.id ?? null,
        totalAmount: total,
        status,
        deliveryAddress: PATIENTS[patIdx].address,
        createdAt: at(daysAgo, 15),
        items: { create: items.map(([m, q]) => ({ medicineId: m.id, quantity: q, unitPrice: m.price })) },
      },
    });
  }
  await order(0, -4, 'DELIVERED', [[med('Paracetamol'), 6], [med('Cetirizine'), 5], [med('Vitamin C'), 10]], rxFever);
  await order(0, -7, 'DELIVERED', [[med('Amlodipine'), 30], [med('Atorvastatin'), 30]], rxCardio);
  await order(1, -1, 'PENDING', [[med('Amoxicillin'), 15], [med('Ibuprofen'), 6]]);
  await order(2, -3, 'DELIVERED', [[med('Metformin'), 60], [med('Losartan'), 30]]);
  await order(3, -5, 'CANCELLED', [[med('Montelukast'), 10]]);
  await order(4, 0, 'PENDING', [[med('Losartan'), 30], [med('Calcium'), 30]]);
  await order(6, -2, 'DELIVERED', [[med('Omeprazole'), 14], [med('ORS'), 6]]);

  // ---- Lab bookings --------------------------------------------------------
  const labBooking = (patIdx, testPrefix, offset, status, extra = {}) =>
    prisma.labBooking.create({
      data: {
        patientId: patients[patIdx].id,
        labTestId: lab(testPrefix).id,
        bookingDate: toDbDate(addDays(TODAY, offset)),
        status,
        createdAt: at(Math.min(offset, 0) - 1),
        ...extra,
      },
    });
  const priyaLipid = await labBooking(0, 'Lipid', -7, 'REPORT_READY', {
    orderedByDoctorId: doctors[0].id,
    appointmentId: priyaCardio.id,
    resultSummary: 'LDL mildly elevated (142 mg/dL). Other values within range.',
  });
  await prisma.labBooking.update({ where: { id: priyaLipid.id }, data: { reportUrl: `/api/lab-bookings/${priyaLipid.id}/report` } });
  await labBooking(0, 'Complete Blood', -1, 'SAMPLE_COLLECTED');
  const priyaHba1c = await labBooking(0, 'HbA1c', -20, 'REPORT_READY', { resultSummary: 'HbA1c 5.4% - normal.' });
  await prisma.labBooking.update({ where: { id: priyaHba1c.id }, data: { reportUrl: `/api/lab-bookings/${priyaHba1c.id}/report` } });
  await labBooking(1, 'Thyroid', 1, 'BOOKED');
  const rohanVitD = await labBooking(2, 'Vitamin D', -3, 'REPORT_READY', { resultSummary: 'Vitamin D 18 ng/mL - insufficient.' });
  await prisma.labBooking.update({ where: { id: rohanVitD.id }, data: { reportUrl: `/api/lab-bookings/${rohanVitD.id}/report` } });
  await labBooking(3, 'Liver', 2, 'BOOKED');
  await labBooking(4, 'Thyroid', 0, 'BOOKED', { orderedByDoctorId: doctors[0].id, appointmentId: karanToday?.id ?? null });
  await labBooking(4, 'Kidney', -2, 'SAMPLE_COLLECTED');

  const counts = {
    users: await prisma.user.count(),
    doctors: await prisma.doctor.count(),
    patients: await prisma.patient.count(),
    medicines: await prisma.medicine.count(),
    appointments: await prisma.appointment.count(),
    prescriptions: await prisma.prescription.count(),
    orders: await prisma.order.count(),
    labTests: await prisma.labTest.count(),
    labBookings: await prisma.labBooking.count(),
    reviews: await prisma.review.count(),
  };
  console.table(counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
