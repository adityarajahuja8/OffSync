import { useState, useEffect } from 'react';
import { useToast } from '../components/Toast';
import LoadingSkeleton from '../components/LoadingSkeleton';
import api from '../utils/api';
import { HiOutlineSearch, HiOutlineCheckCircle } from 'react-icons/hi';

const ManagerRequests = () => {
    const toast = useToast();
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    useEffect(() => { fetchLeaves(); }, []);

    const fetchLeaves = async () => {
        try {
            const res = await api.get('/leaves/all');
            setLeaves(res.data.leaves);
        } catch (error) {
            toast.error('Failed to load leave requests');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, status, remarks = '') => {
        try {
            await api.put(`/leaves/${id}`, { status, remarks });
            toast.success(`Leave ${status}`);
            setLeaves(leaves.map((l) => (l._id === id ? { ...l, status } : l)));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Action failed');
        }
    };

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const filtered = leaves
        .filter((l) => filter === 'all' || l.status === filter)
        .filter(
            (l) =>
                l.employee?.name?.toLowerCase().includes(search.toLowerCase()) ||
                l.employee?.department?.toLowerCase().includes(search.toLowerCase())
        );

    if (loading) return <LoadingSkeleton type="table" />;

    return (
        <div className="space-y-6 animate-slide-up">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Leave Requests</h1>
                    <p className="text-gray-500 text-sm mt-1">Review all team leave requests</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative w-full sm:w-60">
                        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                        <input type="text" placeholder="Search..."
                            value={search} onChange={(e) => setSearch(e.target.value)}
                            className="input-field pl-10 py-2 text-sm" />
                    </div>
                    <div className="flex gap-2">
                        {['all', 'pending', 'approved', 'rejected'].map((f) => (
                            <button key={f} onClick={() => setFilter(f)}
                                className={`px-3 py-2 rounded-xl text-xs font-medium capitalize transition-all
                  ${filter === f
                                        ? 'bg-zenith-600/20 text-zenith-400 border border-zenith-500/30'
                                        : 'text-gray-400 hover:text-gray-200 border border-transparent'
                                    }`}>
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="card text-center py-16">
                    <HiOutlineCheckCircle className="w-16 h-16 text-emerald-500/30 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 text-lg">No {filter !== 'all' ? filter : ''} requests found</p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Type</th>
                                <th>From</th>
                                <th>To</th>
                                <th>Days</th>
                                <th>Reason</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((leave) => (
                                <tr key={leave._id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-gradient-to-br from-zenith-500 to-accent-violet rounded-full
                                      flex items-center justify-center flex-shrink-0">
                                                <span className="text-white text-xs font-semibold">
                                                    {leave.employee?.name?.charAt(0)?.toUpperCase()}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-700 dark:text-gray-200 text-sm">{leave.employee?.name}</p>
                                                <p className="text-xs text-gray-500">{leave.employee?.department} {leave.employee?.role ? leave.employee.role.charAt(0).toUpperCase() + leave.employee.role.slice(1) : ''}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="capitalize">{leave.leaveType}</td>
                                    <td>{formatDate(leave.startDate)}</td>
                                    <td>{formatDate(leave.endDate)}</td>
                                    <td>{leave.days}</td>
                                    <td className="max-w-[150px] truncate">{leave.reason}</td>
                                    <td><span className={`badge-${leave.status}`}>{leave.status}</span></td>
                                    <td>
                                        {leave.status === 'pending' && (
                                            <div className="flex gap-1">
                                                <button onClick={() => handleAction(leave._id, 'approved')}
                                                    className="text-xs btn-success py-1 px-2.5">Approve</button>
                                                <button onClick={() => {
                                                    const remarks = prompt('Remarks (optional):');
                                                    handleAction(leave._id, 'rejected', remarks || '');
                                                }} className="text-xs btn-danger py-1 px-2.5">Reject</button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ManagerRequests;
