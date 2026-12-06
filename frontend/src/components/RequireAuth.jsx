import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FullPageSpinner } from './ui/Feedback';
import Forbidden from '../pages/Forbidden';

/** Blocks unauthenticated users (→ /login) and wrong roles (→ 403 page). The API enforces the same rules. */
export default function RequireAuth({ roles }) {
  const { user, booting } = useAuth();
  const location = useLocation();
  if (booting) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (roles && !roles.includes(user.role)) return <Forbidden />;
  return <Outlet />;
}
