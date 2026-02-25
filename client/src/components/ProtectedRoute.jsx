import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSkeleton from './LoadingSkeleton';

const ProtectedRoute = ({ children, roles }) => {
    const { isAuthenticated, isApproved, user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-navy-900">
                <LoadingSkeleton type="cards" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // If authenticated but not approved, redirect to pending page
    if (!isApproved) {
        return <Navigate to="/pending-approval" replace />;
    }

    // Check role-based access
    if (roles && !roles.includes(user?.role)) {
        const dashboardMap = { admin: '/admin', manager: '/manager', employee: '/dashboard' };
        return <Navigate to={dashboardMap[user?.role] || '/dashboard'} replace />;
    }

    return children;
};

export default ProtectedRoute;
