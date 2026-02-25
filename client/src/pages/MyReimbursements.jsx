import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../components/Toast';
import api from '../utils/api';
import { HiOutlineCurrencyRupee, HiOutlinePlusCircle } from 'react-icons/hi';

const MyReimbursements = () => {
    const toast = useToast();
    const [reimbursements, setReimbursements] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetch = async () => {
            try {
                const res = await api.get('/reimbursements');
                setReimbursements(res.data.reimbursements);
            } catch (error) {
                toast.error('Failed to load reimbursements');
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, []);

    const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map((i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-slide-up">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">My Reimbursements</h1>
                    <p className="text-gray-500 text-sm mt-1">Track your expense claims</p>
                </div>
                <Link to="/apply-reimbursement" className="btn-primary flex items-center gap-2 w-fit">
                    <HiOutlinePlusCircle className="w-5 h-5" /> New Claim
                </Link>
            </div>

            {reimbursements.length === 0 ? (
                <div className="card text-center py-12">
                    <HiOutlineCurrencyRupee className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400">No reimbursement claims yet</p>
                    <Link to="/apply-reimbursement" className="text-zenith-500 text-sm font-medium hover:text-zenith-400 mt-2 inline-block">
                        Submit your first claim →
                    </Link>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Amount</th>
                                <th>Description</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Bill</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reimbursements.map((r) => (
                                <tr key={r._id}>
                                    <td className="font-semibold text-gray-800 dark:text-gray-200">₹{r.amount}</td>
                                    <td className="max-w-xs truncate">{r.description}</td>
                                    <td>{formatDate(r.createdAt)}</td>
                                    <td><span className={`badge-${r.status}`}>{r.status}</span></td>
                                    <td>
                                        {r.billUrl ? (
                                            <a href={`http://localhost:5000${r.billUrl}`} target="_blank" rel="noreferrer"
                                                className="text-zenith-500 hover:text-zenith-400 text-sm font-medium">View</a>
                                        ) : (
                                            <span className="text-gray-400 text-sm">—</span>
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

export default MyReimbursements;
