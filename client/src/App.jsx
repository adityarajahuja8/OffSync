import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PendingApproval from './pages/PendingApproval';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ApplyLeave from './pages/ApplyLeave';
import MyLeaves from './pages/MyLeaves';
import ManagerDashboard from './pages/ManagerDashboard';
import ManagerRequests from './pages/ManagerRequests';
import ManagerUsers from './pages/ManagerUsers';
import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import AdminLeaves from './pages/AdminLeaves';
import Analytics from './pages/Analytics';
import ApplyReimbursement from './pages/ApplyReimbursement';
import MyReimbursements from './pages/MyReimbursements';
import ManageReimbursements from './pages/ManageReimbursements';

const App = () => {
    const { isAuthenticated, isApproved, user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-navy-900">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-zenith-500/30 border-t-zenith-500 rounded-full animate-spin" />
                    <p className="text-gray-400">Loading OffSync...</p>
                </div>
            </div>
        );
    }

    const getDefaultRoute = () => {
        if (!isAuthenticated) return '/login';
        if (!isApproved) return '/pending-approval';
        switch (user?.role) {
            case 'admin': return '/admin';
            case 'manager': return '/manager';
            default: return '/dashboard';
        }
    };

    return (
        <ToastProvider>
            <Routes>
                {/* Public Routes */}
                <Route
                    path="/login"
                    element={isAuthenticated ? <Navigate to={getDefaultRoute()} replace /> : <LoginPage />}
                />
                <Route
                    path="/register"
                    element={isAuthenticated ? <Navigate to={getDefaultRoute()} replace /> : <RegisterPage />}
                />

                {/* Pending Approval Route */}
                <Route
                    path="/pending-approval"
                    element={
                        !isAuthenticated ? <Navigate to="/login" replace /> :
                            isApproved ? <Navigate to={getDefaultRoute()} replace /> :
                                <PendingApproval />
                    }
                />

                {/* Protected Routes with Dashboard Layout */}
                <Route
                    element={
                        <ProtectedRoute>
                            <DashboardLayout />
                        </ProtectedRoute>
                    }
                >
                    {/* Employee Routes */}
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute roles={['employee']}>
                                <EmployeeDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/apply-leave"
                        element={
                            <ProtectedRoute roles={['employee', 'manager']}>
                                <ApplyLeave />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/my-leaves"
                        element={
                            <ProtectedRoute roles={['employee', 'manager']}>
                                <MyLeaves />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/apply-reimbursement"
                        element={
                            <ProtectedRoute roles={['employee', 'manager']}>
                                <ApplyReimbursement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/my-reimbursements"
                        element={
                            <ProtectedRoute roles={['employee', 'manager']}>
                                <MyReimbursements />
                            </ProtectedRoute>
                        }
                    />

                    {/* Manager Routes */}
                    <Route
                        path="/manager"
                        element={
                            <ProtectedRoute roles={['manager']}>
                                <ManagerDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/manager/requests"
                        element={
                            <ProtectedRoute roles={['manager']}>
                                <ManagerRequests />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/manager/reimbursements"
                        element={
                            <ProtectedRoute roles={['manager']}>
                                <ManageReimbursements />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/manager/employees"
                        element={
                            <ProtectedRoute roles={['manager']}>
                                <ManagerUsers />
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Routes */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/users"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <ManageUsers />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/leaves"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminLeaves />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/reimbursements"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <ManageReimbursements />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/analytics"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <Analytics />
                            </ProtectedRoute>
                        }
                    />
                </Route>

                {/* Catch-all redirect */}
                <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
            </Routes>
        </ToastProvider>
    );
};

export default App;
