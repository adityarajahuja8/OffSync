import { useState, useEffect } from 'react';
import { useToast } from '../components/Toast';
import LoadingSkeleton from '../components/LoadingSkeleton';
import api from '../utils/api';
import { HiOutlineCalendar, HiOutlineTrash } from 'react-icons/hi';

const MyLeaves = () => {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const toast = useToast();

    useEffect(() => { fetchLeaves(); }, []);

    const fetchLeaves = async () => {
        try {
            const res = await api.get('/leaves');
            setLeaves(res.data.leaves);
        } catch (error) {
            toast.error('Failed to load leaves');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this leave request?')) return;
        try {
            await api.delete(`/leaves/${id}`);
            toast.success('Leave request deleted');
            setLeaves(leaves.filter((l) => l._id !== id));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete');
        }
    };

    const filteredLeaves = filter === 'all' ? leaves : leaves.filter((l) => l.status === filter);
    const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    if (loading) return <LoadingSkeleton type="table" />;

    return (
        <div className="space-y-6 animate-slide-up">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">My Leave History</h1>
                    <p className="text-gray-500 text-sm mt-1">{leaves.length} total requests</p>
                </div>
                <div className="flex gap-2">
                    {['all', 'pending', 'approved', 'rejected'].map((f) => (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 capitalize
                ${filter === f
                                    ? 'bg-zenith-100 dark:bg-zenith-600/20 text-zenith-600 dark:text-zenith-400 border border-zenith-300 dark:border-zenith-500/30'
                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-surface-light/50 border border-transparent'
                                }`}>
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {filteredLeaves.length === 0 ? (
                <div className="card text-center py-16">
                    <HiOutlineCalendar className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 text-lg">No {filter !== 'all' ? filter : ''} leave requests</p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>From</th>
                                <th>To</th>
                                <th>Days</th>
                                <th>Reason</th>
                                <th>Status</th>
                                <th>Remarks</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLeaves.map((leave) => (
                                <tr key={leave._id}>
                                    <td className="capitalize font-medium text-gray-700 dark:text-gray-200">{leave.leaveType}</td>
                                    <td>{formatDate(leave.startDate)}</td>
                                    <td>{formatDate(leave.endDate)}</td>
                                    <td>{leave.days}</td>
                                    <td className="max-w-[200px] truncate">{leave.reason}</td>
                                    <td><span className={`badge-${leave.status}`}>{leave.status}</span></td>
                                    <td className="max-w-[150px] truncate text-gray-500">{leave.remarks || '—'}</td>
                                    <td>
                                        {leave.status === 'pending' && (
                                            <button onClick={() => handleDelete(leave._id)}
                                                className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
                                                <HiOutlineTrash className="w-4 h-4" />
                                            </button>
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

export default MyLeaves;
