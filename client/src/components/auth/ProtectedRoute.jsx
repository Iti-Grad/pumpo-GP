import { Navigate, useLocation } from 'react-router-dom';
import { useIsAuthenticated, useUserRole } from '../../store/auth/authSelectors';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const location = useLocation();
  const isAuthenticated = useIsAuthenticated();
  const role = useUserRole();

  // no token → redirect to login and remember the page they tried to visit
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // token exists but role not allowed → redirect to unauthorized
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;