import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import RequireAuth from './components/RequireAuth';
import { FullPageSpinner } from './components/ui/Feedback';
import { useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import NotFound from './pages/NotFound';

// Route-level code splitting keeps the first load small.
const PatientDashboard = lazy(() => import('./pages/patient/PatientDashboard'));
const DoctorDashboard = lazy(() => import('./pages/doctor/DoctorDashboard'));
const PharmacistDashboard = lazy(() => import('./pages/pharmacist/PharmacistDashboard'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const FindDoctors = lazy(() => import('./pages/patient/FindDoctors'));
const DoctorProfile = lazy(() => import('./pages/patient/DoctorProfile'));
const BookAppointment = lazy(() => import('./pages/patient/BookAppointment'));
const Appointments = lazy(() => import('./pages/shared/Appointments'));
const WritePrescription = lazy(() => import('./pages/doctor/WritePrescription'));
const Prescriptions = lazy(() => import('./pages/shared/Prescriptions'));
const PrescriptionView = lazy(() => import('./pages/shared/PrescriptionView'));
const Pharmacy = lazy(() => import('./pages/patient/Pharmacy'));
const Orders = lazy(() => import('./pages/shared/Orders'));
const Medicines = lazy(() => import('./pages/pharmacist/Medicines'));
const LabTests = lazy(() => import('./pages/shared/LabTests'));
const ManageDoctors = lazy(() => import('./pages/admin/ManageDoctors'));
const ManagePatients = lazy(() => import('./pages/admin/ManagePatients'));
const Profile = lazy(() => import('./pages/shared/Profile'));

const DASHBOARDS = {
  PATIENT: PatientDashboard,
  DOCTOR: DoctorDashboard,
  PHARMACIST: PharmacistDashboard,
  ADMIN: AdminDashboard,
};

/** Role-based landing: each role gets its own dashboard at /dashboard. */
function RoleDashboard() {
  const { user } = useAuth();
  const Dashboard = DASHBOARDS[user.role];
  return <Dashboard />;
}

function PublicOnly({ children }) {
  const { user, booting } = useAuth();
  if (booting) return <FullPageSpinner />;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Routes>
        <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />

        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<RoleDashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="prescriptions" element={<Prescriptions />} />
            <Route path="prescriptions/:id" element={<PrescriptionView />} />

            <Route element={<RequireAuth roles={['PATIENT', 'ADMIN']} />}>
              <Route path="doctors" element={<FindDoctors />} />
              <Route path="doctors/:id" element={<DoctorProfile />} />
              <Route path="appointments/:id/reschedule" element={<BookAppointment mode="reschedule" />} />
            </Route>
            <Route element={<RequireAuth roles={['PATIENT']} />}>
              <Route path="doctors/:id/book" element={<BookAppointment mode="book" />} />
              <Route path="pharmacy" element={<Pharmacy />} />
            </Route>
            <Route element={<RequireAuth roles={['PATIENT', 'DOCTOR', 'ADMIN']} />}>
              <Route path="appointments" element={<Appointments />} />
              <Route path="lab-tests" element={<LabTests />} />
            </Route>
            <Route element={<RequireAuth roles={['DOCTOR', 'ADMIN']} />}>
              <Route path="appointments/:id/prescription" element={<WritePrescription />} />
            </Route>
            <Route element={<RequireAuth roles={['PATIENT', 'PHARMACIST', 'ADMIN']} />}>
              <Route path="orders" element={<Orders />} />
            </Route>
            <Route element={<RequireAuth roles={['PHARMACIST', 'ADMIN']} />}>
              <Route path="medicines" element={<Medicines />} />
            </Route>
            <Route element={<RequireAuth roles={['ADMIN']} />}>
              <Route path="admin/doctors" element={<ManageDoctors />} />
              <Route path="admin/patients" element={<ManagePatients />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
