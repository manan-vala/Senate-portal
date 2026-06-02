import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getAuthToken, getCurrentUser, hasAllowedRole } from '../utils/auth';

const ProtectedRoute = ({ allowedRoles = [], redirectTo = '/login', children }) => {
  const location = useLocation();
  const token = getAuthToken();
  const currentUser = getCurrentUser();

  if (!token || !currentUser) {
    return <Navigate to={redirectTo} replace state={{ from: location }} />;
  }

  if (!hasAllowedRole(allowedRoles)) {
    return <Navigate to={redirectTo} replace state={{ from: location }} />;
  }

  return children || <Outlet />;
};

export default ProtectedRoute;