/**
 * End-to-end API test of the core flows and business rules (R1–R10).
 * Runs against a live server with freshly seeded data:
 *
 *   npm run db:seed && npm run test:api        (server must be running on API_URL)
 */
import assert from 'node:assert/strict';

const API = process.env.API_URL || 'http://localhost:4000/api';
let passed = 0;
let failed = 0;

async function call(method, path, { token, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const type = res.headers.get('content-type') || '';
  const data = type.includes('json') ? await res.json() : await res.text();
  return { status: res.status, data, type };
}

async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  ✔ ${name}`);
  } catch (e) {
    failed += 1;
    console.log(`  ✘ ${name}\n      ${e.message.split('\n').join('\n      ')}`);
  }
}

const login = async (email, password) => (await call('POST', '/auth/login', { body: { email, password } })).data.token;

async function firstFreeSlot(token, doctorId, fromOffsetDays = 1) {
  for (let i = fromOffsetDays; i < 20; i += 1) {
    const date = new Date(Date.now() + i * 864e5).toISOString().slice(0, 10);
    const { data } = await call('GET', `/doctors/${doctorId}/slots?date=${date}`, { token });
    const free = data.slots?.filter((s) => s.status === 'available') ?? [];
    if (free.length >= 3) return { date, times: free.map((s) => s.time) };
  }
  throw new Error('no free slot found');
}

async function main() {
  console.log(`MediCare API tests → ${API}\n`);
  const admin = await login('admin@medicare.in', 'admin123');
  const doctor = await login('dr.rao@medicare.in', 'doctor123');
  const patient = await login('priya@medicare.in', 'patient123');
  const pharma = await login('pharma@medicare.in', 'pharma123');
  const other = await login('aarav@medicare.in', 'patient123');

  console.log('Auth & RBAC');
  await test('wrong password → 401', async () => {
    assert.equal((await call('POST', '/auth/login', { body: { email: 'priya@medicare.in', password: 'nope' } })).status, 401);
  });
  await test('no token → 401', async () => assert.equal((await call('GET', '/appointments')).status, 401));
  await test('patient on admin dashboard → 403', async () => {
    assert.equal((await call('GET', '/dashboard/admin', { token: patient })).status, 403);
  });
  await test('pharmacist cannot book appointments → 403', async () => {
    assert.equal((await call('POST', '/appointments', { token: pharma, body: {} })).status, 403);
  });
  await test('register validates email/phone/password (400) and unique email (409)', async () => {
    const bad = await call('POST', '/auth/register', { body: { name: 'X', email: 'bad', password: '1', phone: '12' } });
    assert.equal(bad.status, 400);
    const dup = await call('POST', '/auth/register', {
      body: { name: 'Priya Again', email: 'PRIYA@medicare.in', password: 'abc123', phone: '9876543210' },
    });
    assert.equal(dup.status, 409);
  });

  console.log('Doctor search');
  const doctors = await call('GET', '/doctors?q=fever', { token: patient });
  await test('symptom search "fever" returns General Physicians', async () => {
    assert.ok(doctors.data.items.length > 0);
    assert.ok(doctors.data.items.every((d) => /General Physician|ENT/.test(d.specialization)));
  });
  await test('pagination metadata present (R10)', async () => {
    const { data } = await call('GET', '/doctors?limit=5&page=2', { token: patient });
    assert.equal(data.pagination.page, 2);
    assert.ok(data.items.length <= 5);
  });
  await test('deactivated doctor hidden from search (R9)', async () => {
    const { data } = await call('GET', '/doctors?q=gupta', { token: patient });
    assert.equal(data.items.length, 0);
  });

  console.log('Appointments');
  const { data: raoList } = await call('GET', '/doctors?q=ananya', { token: patient });
  const rao = raoList.items[0];
  const slot = await firstFreeSlot(patient, rao.id);
  let booked;
  await test('patient books a free slot → 201', async () => {
    const r = await call('POST', '/appointments', {
      token: patient,
      body: { doctorId: rao.id, date: slot.date, time: slot.times[0], reason: 'API test booking' },
    });
    assert.equal(r.status, 201, JSON.stringify(r.data));
    booked = r.data;
  });
  await test('same slot by another patient → 409 (R1)', async () => {
    const r = await call('POST', '/appointments', {
      token: other,
      body: { doctorId: rao.id, date: slot.date, time: slot.times[0], reason: 'Clash' },
    });
    assert.equal(r.status, 409);
    assert.match(r.data.message, /already booked/i);
  });
  await test('concurrent booking of one slot → exactly one succeeds', async () => {
    const body = { doctorId: rao.id, date: slot.date, time: slot.times[2], reason: 'Race' };
    const results = await Promise.all([
      call('POST', '/appointments', { token: patient, body }),
      call('POST', '/appointments', { token: other, body }),
    ]);
    const codes = results.map((r) => r.status).sort();
    assert.deepEqual(codes, [201, 409]);
  });
  await test('patient double-books same time with another doctor → 409 (R3)', async () => {
    const { data: gp } = await call('GET', '/doctors?specialization=General%20Physician', { token: patient });
    const gpDoc = gp.items.find((d) => d.timings.workingDays.includes(new Date(`${slot.date}T00:00:00Z`).getUTCDay()));
    const r = await call('POST', '/appointments', {
      token: patient,
      body: { doctorId: gpDoc.id, date: slot.date, time: slot.times[0], reason: 'Clash' },
    });
    assert.ok([409, 400].includes(r.status), JSON.stringify(r.data));
  });
  await test('past date → 400 (R2)', async () => {
    const r = await call('POST', '/appointments', {
      token: patient,
      body: { doctorId: rao.id, date: '2020-01-06', time: '10:00', reason: 'Past' },
    });
    assert.equal(r.status, 400);
  });
  await test('outside timings → 400 (R2)', async () => {
    const r = await call('POST', '/appointments', {
      token: patient,
      body: { doctorId: rao.id, date: slot.date, time: '23:30', reason: 'Late' },
    });
    assert.equal(r.status, 400);
  });
  await test("other patient cannot see this appointment (R6) → 404", async () => {
    assert.equal((await call('GET', `/appointments/${booked.id}`, { token: other })).status, 404);
  });
  await test('reschedule to a free slot → 200', async () => {
    const r = await call('PATCH', `/appointments/${booked.id}/reschedule`, {
      token: patient,
      body: { date: slot.date, time: slot.times[1] },
    });
    assert.equal(r.status, 200, JSON.stringify(r.data));
    assert.equal(r.data.time, slot.times[1]);
  });
  await test('cancel → 200, cancelling again → 400', async () => {
    assert.equal((await call('PATCH', `/appointments/${booked.id}/cancel`, { token: patient })).status, 200);
    assert.equal((await call('PATCH', `/appointments/${booked.id}/cancel`, { token: patient })).status, 400);
  });

  console.log('Doctor queue → complete → prescription');
  const { data: q } = await call('GET', '/appointments/queue', { token: doctor });
  const pending = q.items.find((a) => a.status === 'CONFIRMED');
  await test("today's queue is in slot order", async () => {
    const times = q.items.map((a) => a.time);
    assert.deepEqual(times, [...times].sort());
  });
  if (pending) {
    await test('prescription before completion → 400', async () => {
      const r = await call('POST', '/prescriptions', {
        token: doctor,
        body: { appointmentId: pending.id, items: [{ medicineId: 1, dose: '1 tab', frequency: 'BD', duration: '3 days', quantity: 6 }] },
      });
      assert.equal(r.status, 400);
    });
    await test('doctor marks Complete → 200', async () => {
      const r = await call('PATCH', `/appointments/${pending.id}/status`, { token: doctor, body: { status: 'COMPLETED' } });
      assert.equal(r.status, 200, JSON.stringify(r.data));
    });
    await test('doctor writes prescription → 201; duplicate → 409', async () => {
      const body = {
        appointmentId: pending.id,
        diagnosis: 'Test',
        notes: 'Rest',
        items: [{ medicineId: 1, dose: '1 tab', frequency: 'Twice daily', duration: '3 days', quantity: 6 }],
      };
      assert.equal((await call('POST', '/prescriptions', { token: doctor, body })).status, 201);
      assert.equal((await call('POST', '/prescriptions', { token: doctor, body })).status, 409);
    });
  }
  await test("doctor cannot prescribe for another doctor's appointment → 403 (R5)", async () => {
    const { data } = await call('GET', '/appointments?status=COMPLETED&limit=50', { token: admin });
    const foreign = data.items.find((a) => a.doctor.id !== rao.id && !a.prescriptionId);
    const r = await call('POST', '/prescriptions', {
      token: doctor,
      body: { appointmentId: foreign.id, items: [{ medicineId: 1, dose: '1', frequency: '1', duration: '1', quantity: 1 }] },
    });
    assert.equal(r.status, 403);
  });

  console.log('Pharmacy & stock');
  const meds = (await call('GET', '/medicines?limit=50', { token: patient })).data.items;
  const para = meds.find((m) => m.name.startsWith('Paracetamol'));
  const azi = meds.find((m) => m.name.startsWith('Azithromycin'));
  const clop = meds.find((m) => m.name.startsWith('Clopidogrel'));
  const cipro = meds.find((m) => m.name.startsWith('Ciprofloxacin'));
  await test('order decrements stock', async () => {
    const r = await call('POST', '/orders', { token: patient, body: { items: [{ medicineId: para.id, quantity: 2 }] } });
    assert.equal(r.status, 201, JSON.stringify(r.data));
    const after = (await call('GET', `/medicines/${para.id}`, { token: patient })).data;
    assert.equal(after.stock, para.stock - 2);
  });
  await test('out-of-stock medicine → 400', async () => {
    const r = await call('POST', '/orders', { token: patient, body: { items: [{ medicineId: azi.id, quantity: 1 }] } });
    assert.equal(r.status, 400);
    assert.match(r.data.message, /out of stock/i);
  });
  await test('ordering more than stock → 400 "Only X left" (R4), nothing decremented', async () => {
    const r = await call('POST', '/orders', {
      token: patient,
      body: { items: [{ medicineId: para.id, quantity: 1 }, { medicineId: clop.id, quantity: clop.stock + 2 }] },
    });
    assert.equal(r.status, 400);
    assert.match(r.data.message, new RegExp(`Only ${clop.stock} left`));
    const after = (await call('GET', `/medicines/${para.id}`, { token: patient })).data;
    assert.equal(after.stock, para.stock - 2, 'transaction must roll back the paracetamol line');
  });
  await test('expired medicine → 400 (R8)', async () => {
    const r = await call('POST', '/orders', { token: patient, body: { items: [{ medicineId: cipro.id, quantity: 1 }] } });
    assert.equal(r.status, 400);
    assert.match(r.data.message, /expired/i);
  });
  await test('patient cannot create medicines → 403', async () => {
    assert.equal((await call('POST', '/medicines', { token: patient, body: {} })).status, 403);
  });
  await test('pharmacist fulfils a pending order', async () => {
    const { data } = await call('GET', '/orders?status=PENDING', { token: pharma });
    const r = await call('PATCH', `/orders/${data.items[0].id}/status`, { token: pharma, body: { status: 'DELIVERED' } });
    assert.equal(r.status, 200);
    assert.equal(r.data.status, 'DELIVERED');
  });
  await test("patient sees only own orders (R6)", async () => {
    const { data } = await call('GET', '/orders?limit=100', { token: other });
    assert.ok(data.items.every((o) => o.patient.name === 'Aarav Sharma'));
  });

  console.log('Lab tests');
  await test('book → sample collected → report ready → PDF', async () => {
    const tests = (await call('GET', '/lab-tests', { token: patient })).data;
    const today = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    const b = await call('POST', '/lab-bookings', { token: patient, body: { labTestId: tests[0].id, bookingDate: today } });
    assert.equal(b.status, 201, JSON.stringify(b.data));
    const skip = await call('PATCH', `/lab-bookings/${b.data.id}/status`, { token: admin, body: { status: 'REPORT_READY' } });
    assert.equal(skip.status, 400, 'cannot skip a status step');
    await call('PATCH', `/lab-bookings/${b.data.id}/status`, { token: admin, body: { status: 'SAMPLE_COLLECTED' } });
    const ready = await call('PATCH', `/lab-bookings/${b.data.id}/status`, { token: admin, body: { status: 'REPORT_READY' } });
    assert.equal(ready.status, 200);
    const pdf = await call('GET', `/lab-bookings/${b.data.id}/report`, { token: patient });
    assert.equal(pdf.status, 200);
    assert.match(pdf.type, /pdf/);
  });

  console.log('Admin dashboard');
  await test('KPIs and 7-day chart come from the database', async () => {
    const { data } = await call('GET', '/dashboard/admin', { token: admin });
    assert.ok(data.stats.totalPatients >= 5);
    assert.equal(data.charts.appointmentsLast7Days.length, 7);
    assert.ok(data.charts.patientsByDepartment.length > 0);
  });
  await test('CSV export', async () => {
    const r = await call('GET', '/admin/export?type=appointments', { token: admin });
    assert.equal(r.status, 200);
    assert.match(r.type, /csv/);
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
