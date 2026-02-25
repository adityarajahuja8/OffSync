import { useState, useEffect } from 'react';
import { useToast } from '../components/Toast';
import LoadingSkeleton from '../components/LoadingSkeleton';
import api from '../utils/api';
import {
    HiOutlineClock, HiOutlineCheckCircle, HiOutlineXCircle,
    HiOutlineClipboardList, HiOutlineSearch,
} from 'react-icons/hi';

const ManagerDashboard = () => {
    const toast = useToast();
    const [leaves, setLeaves] = useState([]);
    const [reimbursements, setReimbursements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [leavesRes, statsRes, reimbRes] = await Promise.all([
                api.get('/leaves/all?status=pending'),
                api.get('/users/stats'),
                api.get('/reimbursements/all'),
            ]);
            setLeaves(leavesRes.data.leaves);
            setStats(statsRes.data.stats);
            setReimbursements(reimbRes.data.reimbursements.filter(r => r.status === 'pending'));
        } catch (error) {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleLeaveAction = async (id, status, remarks = '') => {
        try {
            await api.put(`/leaves/${id}`, { status, remarks });
            toast.success(`Leave ${status}!`);
            setLeaves(leaves.filter((l) => l._id !== id));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Action failed');
        }
    };

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const filtered = leaves.filter(
        (l) =>
            l.employee?.name?.toLowerCase().includes(search.toLowerCase()) ||
            l.employee?.department?.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <LoadingSkeleton type="cards" />;

    return (
        <div className="space-y-8 animate-slide-up">
            <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manager Dashboard</h1>
                <p className="text-gray-500 text-sm mt-1">Review and manage requests</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Pending Leaves', value: stats?.leaves?.pending || 0, icon: HiOutlineClock, color: 'text-amber-500 dark:text-amber-400', bg: 'from-amber-500 to-amber-600' },
                    { label: 'Approved', value: stats?.leaves?.approved || 0, icon: HiOutlineCheckCircle, color: 'text-emerald-500 dark:text-emerald-400', bg: 'from-emerald-500 to-emerald-600' },
                    { label: 'Rejected', value: stats?.leaves?.rejected || 0, icon: HiOutlineXCircle, color: 'text-red-500 dark:text-red-400', bg: 'from-red-500 to-red-600' },
                    { label: 'Pending Reimb.', value: reimbursements.length, icon: HiOutlineClipboardList, color: 'text-zenith-500 dark:text-zenith-400', bg: 'from-zenith-500 to-zenith-600' },
                ].map((s, i) => (
                    <div key={i} className="card-glow group">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
                            <div className={`w-10 h-10 bg-gradient-to-br ${s.bg} rounded-xl flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity shadow-lg`}>
                                <s.icon className="w-5 h-5 text-white" />
                            </div>
                        </div>
                        <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
                    </div>
                ))}
            </div>

            {/* Pending Leave Requests */}
            <div className="card">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Pending Leave Requests ({filtered.length})</h3>
                    <div className="relative w-full sm:w-64">
                        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input type="text" placeholder="Search by name or dept..."
                            value={search} onChange={(e) => setSearch(e.target.value)}
                            className="input-field pl-10 py-2 text-sm" />
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="text-center py-12">
                        <HiOutlineCheckCircle className="w-12 h-12 text-emerald-500/50 mx-auto mb-3" />
                        <p className="text-gray-500 dark:text-gray-400">All caught up! No pending requests.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filtered.map((leave) => (
                            <div key={leave._id}
                                className="bg-gray-50 dark:bg-navy-800 border border-gray-200 dark:border-surface-border rounded-xl p-5 hover:border-zenith-500/20 transition-all">
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-11 h-11 bg-gradient-to-br from-zenith-500 to-accent-violet rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-white font-semibold">{leave.employee?.name?.charAt(0)?.toUpperCase()}</span>
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800 dark:text-gray-200">{leave.employee?.name}</p>
                                            <p className="text-xs text-gray-500">{leave.employee?.department} {leave.employee?.role ? leave.employee.role.charAt(0).toUpperCase() + leave.employee.role.slice(1) : ''} • {leave.employee?.email}</p>
                                            <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                                <span className="capitalize">📋 {leave.leaveType}</span>
                                                <span>📅 {formatDate(leave.startDate)} – {formatDate(leave.endDate)}</span>
                                                <span>⏱️ {leave.days} day{leave.days > 1 ? 's' : ''}</span>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">"{leave.reason}"</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 lg:flex-shrink-0">
                                        <button onClick={() => handleLeaveAction(leave._id, 'approved')} className="btn-success text-sm py-2 px-4">Approve</button>
                                        <button onClick={() => {
                                            const remarks = prompt('Reason for rejection (optional):');
                                            handleLeaveAction(leave._id, 'rejected', remarks || '');
                                        }} className="btn-danger text-sm py-2 px-4">Reject</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManagerDashboard;
