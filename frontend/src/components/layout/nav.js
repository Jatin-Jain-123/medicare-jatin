import {
  CalendarDays,
  ClipboardList,
  FlaskConical,
  LayoutDashboard,
  Package,
  Pill,
  ShoppingCart,
  Stethoscope,
  UserRound,
  Users,
} from 'lucide-react';

/** Sidebar entries per role. Route access itself is enforced by <RequireRole> + the API. */
export const NAV = {
  PATIENT: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/doctors', label: 'Find Doctors', icon: Stethoscope },
    { to: '/appointments', label: 'My Appointments', icon: CalendarDays },
    { to: '/prescriptions', label: 'Prescriptions', icon: ClipboardList },
    { to: '/pharmacy', label: 'Pharmacy', icon: Pill },
    { to: '/orders', label: 'My Orders', icon: ShoppingCart },
    { to: '/lab-tests', label: 'Lab Tests', icon: FlaskConical },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ],
  DOCTOR: [
    { to: '/dashboard', label: "Today's Queue", icon: LayoutDashboard },
    { to: '/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/prescriptions', label: 'Prescriptions', icon: ClipboardList },
    { to: '/lab-tests', label: 'Lab Orders', icon: FlaskConical },
    { to: '/profile', label: 'Profile & Timings', icon: UserRound },
  ],
  PHARMACIST: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/medicines', label: 'Medicine Stock', icon: Package },
    { to: '/orders', label: 'Orders', icon: ShoppingCart },
    { to: '/prescriptions', label: 'Prescriptions', icon: ClipboardList },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ],
  ADMIN: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
    { to: '/admin/patients', label: 'Patients', icon: Users },
    { to: '/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/prescriptions', label: 'Prescriptions', icon: ClipboardList },
    { to: '/medicines', label: 'Medicines', icon: Package },
    { to: '/orders', label: 'Orders', icon: ShoppingCart },
    { to: '/lab-tests', label: 'Lab Tests', icon: FlaskConical },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ],
};

export const ROLE_LABEL = { PATIENT: 'Patient', DOCTOR: 'Doctor', PHARMACIST: 'Pharmacist', ADMIN: 'Admin' };
