import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineClock, HiOutlineLogout } from 'react-icons/hi';

const PendingApproval = () => {
    const { user, logout, refreshUser, isApproved } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // Poll every 10 seconds to check if approved
        const interval = setInterval(async () => {
            await refreshUser();
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (isApproved) {
            const dashboardMap = { admin: '/admin', manager: '/manager', employee: '/dashboard' };
            navigate(dashboardMap[user?.role] || '/dashboard', { replace: true });
        }
    }, [isApproved, user, navigate]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-navy-900 flex items-center justify-center p-6">
            <div className="max-w-md w-full text-center">
                <div className="bg-white dark:bg-surface rounded-2xl border border-gray-200 dark:border-surface-border p-10 shadow-lg">
                    <div className="w-20 h-20 bg-amber-100 dark:bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <HiOutlineClock className="w-10 h-10 text-amber-500" />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">Account Pending Approval</h1>

                    <p className="text-gray-500 dark:text-gray-400 mb-2">
                        Welcome, <span className="font-semibold text-gray-700 dark:text-gray-200">{user?.name}</span>!
                    </p>

                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
                        Your account is awaiting approval from {user?.role === 'manager' ? 'an Admin' : 'a Manager'}.
                        You'll be automatically redirected once approved.
                    </p>

                    <div className="flex items-center justify-center gap-2 text-xs text-gray-400 dark:text-gray-500 mb-8">
                        <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
                        Checking approval status...
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-medium
                                 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 
                                 bg-gray-100 dark:bg-navy-800 hover:bg-red-50 dark:hover:bg-red-500/10 
                                 border border-gray-200 dark:border-surface-border transition-all duration-200"
                    >
                        <HiOutlineLogout className="w-4 h-4" />
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PendingApproval;
