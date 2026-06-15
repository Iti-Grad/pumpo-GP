import { Navigate, useLocation } from 'react-router-dom';
import { useIsAuthenticated, useUserRole } from '../../store/auth/authSelectors';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const location = useLocation();
  const isAuthenticated = useIsAuthenticated();
  const role = useUserRole();

  // not logged in → redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Admin belongs in the Angular admin app, not here
  if (role === 'Admin') {
    window.location.href = import.meta.env.VITE_ADMIN_URL || 'http://localhost:4200';
    return null;
  }

  // role not allowed → redirect to unauthorized
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;