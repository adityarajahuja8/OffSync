import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    HiOutlineHome,
    HiOutlineDocumentText,
    HiOutlinePlusCircle,
    HiOutlineClipboardList,
    HiOutlineUsers,
    HiOutlineChartBar,
    HiOutlineLogout,
    HiOutlineX,
    HiOutlineCurrencyRupee,
    HiOutlineReceiptRefund,
} from 'react-icons/hi';

const Sidebar = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const employeeLinks = [
        { to: '/dashboard', label: 'Dashboard', icon: HiOutlineHome },
        { to: '/apply-leave', label: 'Apply Leave', icon: HiOutlinePlusCircle },
        { to: '/my-leaves', label: 'My Leaves', icon: HiOutlineDocumentText },
        { to: '/apply-reimbursement', label: 'Apply Reimbursement', icon: HiOutlineCurrencyRupee },
        { to: '/my-reimbursements', label: 'My Reimbursements', icon: HiOutlineReceiptRefund },
    ];

    const managerLinks = [
        { to: '/manager', label: 'Dashboard', icon: HiOutlineHome },
        { to: '/manager/employees', label: 'Manage Employees', icon: HiOutlineUsers },
        { to: '/manager/requests', label: 'Leave Requests', icon: HiOutlineClipboardList },
        { to: '/manager/reimbursements', label: 'Reimbursements', icon: HiOutlineReceiptRefund },
        { to: '/apply-leave', label: 'Apply Leave', icon: HiOutlinePlusCircle },
        { to: '/my-leaves', label: 'My Leaves', icon: HiOutlineDocumentText },
        { to: '/apply-reimbursement', label: 'Apply Reimbursement', icon: HiOutlineCurrencyRupee },
        { to: '/my-reimbursements', label: 'My Reimbursements', icon: HiOutlineReceiptRefund },
    ];

    const adminLinks = [
        { to: '/admin', label: 'Dashboard', icon: HiOutlineHome },
        { to: '/admin/users', label: 'Manage Users', icon: HiOutlineUsers },
        { to: '/admin/leaves', label: 'All Leaves', icon: HiOutlineClipboardList },
        { to: '/admin/reimbursements', label: 'Reimbursements', icon: HiOutlineReceiptRefund },
        { to: '/admin/analytics', label: 'Analytics', icon: HiOutlineChartBar },
    ];

    const getLinks = () => {
        switch (user?.role) {
            case 'admin': return adminLinks;
            case 'manager': return managerLinks;
            default: return employeeLinks;
        }
    };

    const links = getLinks();

    return (
        <>
            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={`fixed top-0 left-0 h-full w-72 bg-white dark:bg-navy-850 border-r border-gray-200 dark:border-surface-border
          z-50 flex flex-col transition-transform duration-300 lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                {/* Logo */}
                <div className="flex items-center justify-between px-6 py-6 border-b border-gray-200 dark:border-surface-border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-zenith-500 to-accent-teal rounded-xl
                            flex items-center justify-center shadow-glow">
                            <span className="text-white font-black text-lg">O</span>
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-gray-800 dark:text-white">Off<span className="text-zenith-500 dark:text-zenith-400">Sync</span></h1>
                            <p className="text-xs text-gray-500">Leave Management</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors">
                        <HiOutlineX className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            onClick={onClose}
                            end={link.to === '/dashboard' || link.to === '/manager' || link.to === '/admin'}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive
                                    ? 'bg-zenith-50 dark:bg-zenith-600/20 text-zenith-600 dark:text-zenith-400 border border-zenith-200 dark:border-zenith-500/30 shadow-glow'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-surface-light/50'}`
                            }
                        >
                            <link.icon className="w-5 h-5 flex-shrink-0" />
                            {link.label}
                        </NavLink>
                    ))}
                </nav>

                {/* User Info & Logout */}
                <div className="px-4 py-4 border-t border-gray-200 dark:border-surface-border">
                    <div className="flex items-center gap-3 px-4 py-3 mb-2">
                        <div className="w-9 h-9 bg-gradient-to-br from-zenith-500 to-accent-violet rounded-full
                            flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-semibold text-sm">
                                {user?.name?.charAt(0)?.toUpperCase()}
                            </span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">{user?.name}</p>
                            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium
                       text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 
                       hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-200"
                    >
                        <HiOutlineLogout className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
