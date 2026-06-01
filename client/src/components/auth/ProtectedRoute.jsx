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

  // Admin bypasses all role checks
  if (role === 'Admin') {
    return children;
  }

  // role not allowed → redirect to unauthorized
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;