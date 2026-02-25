import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import LoadingSkeleton from '../components/LoadingSkeleton';
import api from '../utils/api';
import {
    HiOutlineCalendar, HiOutlineCheckCircle, HiOutlineClock,
    HiOutlineXCircle, HiOutlinePlusCircle,
} from 'react-icons/hi';

const EmployeeDashboard = () => {
    const { user } = useAuth();
    const toast = useToast();
    const [leaves, setLeaves] = useState([]);
    const [reimbursements, setReimbursements] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [leavesRes, reimbRes] = await Promise.all([
                    api.get('/leaves'),
                    api.get('/reimbursements'),
                ]);
                setLeaves(leavesRes.data.leaves);
                setReimbursements(reimbRes.data.reimbursements);
            } catch (error) {
                toast.error('Failed to load data');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const leaveStats = {
        total: leaves.length,
        approved: leaves.filter((l) => l.status === 'approved').length,
        pending: leaves.filter((l) => l.status === 'pending').length,
        rejected: leaves.filter((l) => l.status === 'rejected').length,
    };

    const statsCards = [
        { label: 'Total Requests', value: leaveStats.total, icon: HiOutlineCalendar, color: 'from-zenith-500 to-zenith-600', textColor: 'text-zenith-500 dark:text-zenith-400' },
        { label: 'Approved', value: leaveStats.approved, icon: HiOutlineCheckCircle, color: 'from-emerald-500 to-emerald-600', textColor: 'text-emerald-500 dark:text-emerald-400' },
        { label: 'Pending', value: leaveStats.pending, icon: HiOutlineClock, color: 'from-amber-500 to-amber-600', textColor: 'text-amber-500 dark:text-amber-400' },
        { label: 'Rejected', value: leaveStats.rejected, icon: HiOutlineXCircle, color: 'from-red-500 to-red-600', textColor: 'text-red-500 dark:text-red-400' },
    ];

    const recentLeaves = leaves.slice(0, 5);
    const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    if (loading) return <LoadingSkeleton type="cards" />;

    return (
        <div className="space-y-8 animate-slide-up">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Employee Dashboard</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage your leave applications</p>
                </div>
                <Link to="/apply-leave" className="btn-primary flex items-center gap-2 w-fit">
                    <HiOutlinePlusCircle className="w-5 h-5" /> Apply Leave
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {statsCards.map((card, i) => (
                    <div key={i} className="card-glow group">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
                            <div className={`w-10 h-10 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity shadow-lg`}>
                                <card.icon className="w-5 h-5 text-white" />
                            </div>
                        </div>
                        <p className={`text-3xl font-bold ${card.textColor}`}>{card.value}</p>
                    </div>
                ))}
            </div>

            {/* Leave Balance */}
            <div className="card">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Leave Balance</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { type: 'Sick Leave', balance: user?.leaveBalance?.sick ?? 10, total: 10, color: 'bg-red-500' },
                        { type: 'Casual Leave', balance: user?.leaveBalance?.casual ?? 12, total: 12, color: 'bg-amber-500' },
                        { type: 'Earned Leave', balance: user?.leaveBalance?.earned ?? 15, total: 15, color: 'bg-emerald-500' },
                    ].map((item, i) => (
                        <div key={i} className="bg-gray-50 dark:bg-navy-800 rounded-xl p-4 border border-gray-200 dark:border-surface-border">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-sm text-gray-500 dark:text-gray-400">{item.type}</p>
                                <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{item.balance}/{item.total}</p>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-navy-900 rounded-full h-2">
                                <div className={`${item.color} rounded-full h-2 transition-all duration-500`}
                                    style={{ width: `${(item.balance / item.total) * 100}%` }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Reimbursement Summary */}
            <div className="card">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Reimbursements</h3>
                    <Link to="/my-reimbursements" className="text-sm text-zenith-500 hover:text-zenith-400 font-medium">View All →</Link>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gray-50 dark:bg-navy-800 rounded-xl border border-gray-200 dark:border-surface-border">
                        <p className="text-2xl font-bold text-amber-500">{reimbursements.filter(r => r.status === 'pending').length}</p>
                        <p className="text-xs text-gray-500 mt-1">Pending</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 dark:bg-navy-800 rounded-xl border border-gray-200 dark:border-surface-border">
                        <p className="text-2xl font-bold text-emerald-500">{reimbursements.filter(r => r.status === 'approved').length}</p>
                        <p className="text-xs text-gray-500 mt-1">Approved</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 dark:bg-navy-800 rounded-xl border border-gray-200 dark:border-surface-border">
                        <p className="text-2xl font-bold text-red-500">{reimbursements.filter(r => r.status === 'rejected').length}</p>
                        <p className="text-xs text-gray-500 mt-1">Rejected</p>
                    </div>
                </div>
            </div>

            {/* Recent Leave Requests */}
            <div className="card">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Recent Requests</h3>
                    <Link to="/my-leaves" className="text-sm text-zenith-500 hover:text-zenith-400 font-medium">View All →</Link>
                </div>
                {recentLeaves.length === 0 ? (
                    <div className="text-center py-12">
                        <HiOutlineCalendar className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-500 dark:text-gray-400">No leave requests yet</p>
                        <Link to="/apply-leave" className="text-zenith-500 text-sm font-medium hover:text-zenith-400 mt-2 inline-block">Apply for your first leave →</Link>
                    </div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th></tr></thead>
                            <tbody>
                                {recentLeaves.map((leave) => (
                                    <tr key={leave._id}>
                                        <td className="capitalize font-medium text-gray-700 dark:text-gray-200">{leave.leaveType}</td>
                                        <td>{formatDate(leave.startDate)}</td>
                                        <td>{formatDate(leave.endDate)}</td>
                                        <td>{leave.days}</td>
                                        <td><span className={`badge-${leave.status}`}>{leave.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EmployeeDashboard;
