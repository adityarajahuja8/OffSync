import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../components/Toast';
import LoadingSkeleton from '../components/LoadingSkeleton';
import api from '../utils/api';
import {
    HiOutlineUsers, HiOutlineClipboardList, HiOutlineChartBar,
    HiOutlineClock, HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineReceiptRefund,
} from 'react-icons/hi';

const AdminDashboard = () => {
    const toast = useToast();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/users/stats');
                setStats(res.data.stats);
            } catch (error) {
                toast.error('Failed to load stats');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    if (loading) return <LoadingSkeleton type="cards" />;

    return (
        <div className="space-y-8 animate-slide-up">
            <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Admin Dashboard</h1>
                <p className="text-gray-500 text-sm mt-1">System overview and management</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {[
                    { label: 'Total Users', value: stats?.users?.total || 0, icon: HiOutlineUsers, color: 'text-zenith-500 dark:text-zenith-400', bg: 'from-zenith-500 to-zenith-600' },
                    { label: 'Pending Approval', value: stats?.users?.pendingApprovals || 0, icon: HiOutlineClock, color: 'text-violet-500 dark:text-violet-400', bg: 'from-violet-500 to-violet-600' },
                    { label: 'Employees', value: stats?.users?.employees || 0, icon: HiOutlineUsers, color: 'text-cyan-500 dark:text-cyan-400', bg: 'from-cyan-500 to-cyan-600' },
                    { label: 'Pending Leaves', value: stats?.leaves?.pending || 0, icon: HiOutlineClock, color: 'text-amber-500 dark:text-amber-400', bg: 'from-amber-500 to-amber-600' },
                    { label: 'Approved', value: stats?.leaves?.approved || 0, icon: HiOutlineCheckCircle, color: 'text-emerald-500 dark:text-emerald-400', bg: 'from-emerald-500 to-emerald-600' },
                    { label: 'Pending Reimb.', value: stats?.reimbursements?.pending || 0, icon: HiOutlineReceiptRefund, color: 'text-orange-500 dark:text-orange-400', bg: 'from-orange-500 to-orange-600' },
                ].map((s, i) => (
                    <div key={i} className="card-glow group">
                        <div className="flex items-center justify-between mb-3">
                            <div className={`w-9 h-9 bg-gradient-to-br ${s.bg} rounded-lg flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity shadow-lg`}>
                                <s.icon className="w-4 h-4 text-white" />
                            </div>
                        </div>
                        <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                        <p className="text-xs text-gray-500 mt-1">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Quick Actions + Recent */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                            { to: '/admin/users', label: 'Manage Users', icon: HiOutlineUsers, desc: 'Add, edit, approve users' },
                            { to: '/admin/leaves', label: 'All Leaves', icon: HiOutlineClipboardList, desc: 'View all leave requests' },
                            { to: '/admin/reimbursements', label: 'Reimbursements', icon: HiOutlineReceiptRefund, desc: 'Process expense claims' },
                            { to: '/admin/analytics', label: 'Analytics', icon: HiOutlineChartBar, desc: 'Charts & insights' },
                        ].map((action, i) => (
                            <Link key={i} to={action.to}
                                className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-navy-800 border border-gray-200 dark:border-surface-border
                                         hover:border-zenith-500/30 hover:bg-gray-100 dark:hover:bg-surface-light/50 transition-all group">
                                <action.icon className="w-8 h-8 text-gray-400 group-hover:text-zenith-500 dark:group-hover:text-zenith-400 transition-colors" />
                                <div>
                                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{action.label}</p>
                                    <p className="text-xs text-gray-500">{action.desc}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Recent Leaves */}
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Recent Leave Requests</h3>
                    {stats?.recentLeaves?.length === 0 ? (
                        <p className="text-gray-500 text-sm text-center py-8">No recent leaves</p>
                    ) : (
                        <div className="space-y-3">
                            {stats?.recentLeaves?.map((leave) => (
                                <div key={leave._id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-navy-800 border border-gray-200 dark:border-surface-border">
                                    <div className="w-9 h-9 bg-gradient-to-br from-zenith-500 to-accent-violet rounded-full flex items-center justify-center flex-shrink-0">
                                        <span className="text-white text-xs font-semibold">
                                            {leave.employee?.name?.charAt(0)?.toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">{leave.employee?.name}</p>
                                        <p className="text-xs text-gray-500 capitalize">
                                            {leave.leaveType} • {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                                        </p>
                                    </div>
                                    <span className={`badge-${leave.status}`}>{leave.status}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Leave Type Distribution */}
            <div className="card">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Leave Type Distribution</h3>
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { type: 'Sick', count: stats?.leaveTypes?.sick || 0, color: 'bg-red-500', tColor: 'text-red-500 dark:text-red-400' },
                        { type: 'Casual', count: stats?.leaveTypes?.casual || 0, color: 'bg-amber-500', tColor: 'text-amber-500 dark:text-amber-400' },
                        { type: 'Earned', count: stats?.leaveTypes?.earned || 0, color: 'bg-emerald-500', tColor: 'text-emerald-500 dark:text-emerald-400' },
                    ].map((item, i) => (
                        <div key={i} className="text-center p-4 bg-gray-50 dark:bg-navy-800 rounded-xl border border-gray-200 dark:border-surface-border">
                            <p className={`text-2xl font-bold ${item.tColor}`}>{item.count}</p>
                            <p className="text-xs text-gray-500 mt-1">{item.type} Leave</p>
                            <div className={`w-full h-1 ${item.color} rounded-full mt-3 opacity-60`} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
