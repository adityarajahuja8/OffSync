import { useState, useEffect } from 'react';
import { useToast } from '../components/Toast';
import api from '../utils/api';
import { HiOutlineCurrencyRupee, HiOutlineSearch, HiOutlineCheckCircle } from 'react-icons/hi';

const ManageReimbursements = () => {
    const toast = useToast();
    const [reimbursements, setReimbursements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('/reimbursements/all');
            setReimbursements(res.data.reimbursements);
        } catch (error) {
            toast.error('Failed to load reimbursements');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, status, remarks = '') => {
        try {
            await api.put(`/reimbursements/${id}`, { status, remarks });
            toast.success(`Reimbursement ${status}!`);
            setReimbursements((prev) => prev.filter((r) => r._id !== id));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Action failed');
        }
    };

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const pending = reimbursements.filter((r) => r.status === 'pending');
    const processed = reimbursements.filter((r) => r.status !== 'pending');

    const filtered = pending.filter(
        (r) =>
            r.employee?.name?.toLowerCase().includes(search.toLowerCase()) ||
            r.description?.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map((i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-slide-up">
            <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manage Reimbursements</h1>
                <p className="text-gray-500 text-sm mt-1">Review and process expense claims</p>
            </div>

            {/* Pending Requests */}
            <div className="card">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Pending ({filtered.length})</h3>
                    <div className="relative w-full sm:w-64">
                        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input type="text" placeholder="Search..."
                            value={search} onChange={(e) => setSearch(e.target.value)}
                            className="input-field pl-10 py-2 text-sm" />
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="text-center py-12">
                        <HiOutlineCheckCircle className="w-12 h-12 text-emerald-500/50 mx-auto mb-3" />
                        <p className="text-gray-500 dark:text-gray-400">No pending reimbursements</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filtered.map((r) => (
                            <div key={r._id} className="bg-gray-50 dark:bg-navy-800 border border-gray-200 dark:border-surface-border rounded-xl p-5 
                                              hover:border-zenith-500/20 transition-all">
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-11 h-11 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full
                                            flex items-center justify-center flex-shrink-0">
                                            <HiOutlineCurrencyRupee className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800 dark:text-gray-200">{r.employee?.name}</p>
                                            <p className="text-xs text-gray-500">{r.employee?.department} {r.employee?.role ? r.employee.role.charAt(0).toUpperCase() + r.employee.role.slice(1) : ''} • {r.employee?.email}</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">₹{r.amount} — {r.description}</p>
                                            <p className="text-xs text-gray-400 mt-1">{formatDate(r.createdAt)}</p>
                                            {r.billUrl && (
                                                <a href={`http://localhost:5000${r.billUrl}`} target="_blank" rel="noreferrer"
                                                    className="text-zenith-500 hover:text-zenith-400 text-xs font-medium mt-1 inline-block">
                                                    View Bill →
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 lg:flex-shrink-0">
                                        <button onClick={() => handleAction(r._id, 'approved')} className="btn-success text-sm py-2 px-4">
                                            Approve
                                        </button>
                                        <button onClick={() => {
                                            const remarks = prompt('Reason for rejection (optional):');
                                            handleAction(r._id, 'rejected', remarks || '');
                                        }} className="btn-danger text-sm py-2 px-4">
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Processed */}
            {processed.length > 0 && (
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Processed ({processed.length})</h3>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Amount</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {processed.map((r) => (
                                    <tr key={r._id}>
                                        <td className="font-medium text-gray-800 dark:text-gray-200">{r.employee?.name}</td>
                                        <td>₹{r.amount}</td>
                                        <td className="max-w-xs truncate">{r.description}</td>
                                        <td><span className={`badge-${r.status}`}>{r.status}</span></td>
                                        <td>{formatDate(r.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageReimbursements;
