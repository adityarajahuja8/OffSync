import { useState, useEffect } from 'react';
import { useToast } from '../components/Toast';
import LoadingSkeleton from '../components/LoadingSkeleton';
import api from '../utils/api';
import { HiOutlineSearch, HiOutlineCheck, HiOutlineUsers, HiOutlineXCircle } from 'react-icons/hi';

const ManagerUsers = () => {
    const toast = useToast();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => { fetchUsers(); }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/users');
            setUsers(res.data.users);
        } catch (error) {
            toast.error('Failed to load employees');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (userId, name) => {
        try {
            await api.put(`/users/${userId}/approve`);
            toast.success(`${name}'s account approved!`);
            setUsers(users.map((u) => (u._id === userId ? { ...u, isApproved: true } : u)));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to approve');
        }
    };

    const handleReject = async (userId, name) => {
        if (!window.confirm(`Reject and delete "${name}"'s account?`)) return;
        try {
            await api.delete(`/users/${userId}`);
            toast.success(`${name}'s account rejected and removed`);
            setUsers(users.filter((u) => u._id !== userId));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to reject');
        }
    };

    const filtered = users.filter(
        (u) =>
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase()) ||
            u.department.toLowerCase().includes(search.toLowerCase())
    );

    const pendingUsers = filtered.filter((u) => !u.isApproved);
    const approvedUsers = filtered.filter((u) => u.isApproved);

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const getRoleLabel = (user) => {
        const dept = user.department || '';
        const role = user.role || '';
        return `${dept} ${role.charAt(0).toUpperCase() + role.slice(1)}`;
    };

    if (loading) return <LoadingSkeleton type="table" />;

    return (
        <div className="space-y-8 animate-slide-up">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manage Employees</h1>
                    <p className="text-gray-500 text-sm mt-1">{users.length} employees in your team</p>
                </div>
                <div className="relative w-full sm:w-72">
                    <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input type="text" placeholder="Search employees..."
                        value={search} onChange={(e) => setSearch(e.target.value)}
                        className="input-field pl-10 py-2 text-sm" />
                </div>
            </div>

            {/* Pending Approval */}
            {pendingUsers.length > 0 && (
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                        Pending Approval ({pendingUsers.length})
                    </h3>
                    <div className="space-y-3">
                        {pendingUsers.map((user) => (
                            <div key={user._id}
                                className="flex items-center justify-between p-4 rounded-xl bg-amber-50 dark:bg-amber-500/5 
                                         border border-amber-200 dark:border-amber-500/20 hover:border-amber-300 dark:hover:border-amber-500/40 transition-all">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full
                                        flex items-center justify-center flex-shrink-0">
                                        <span className="text-white font-semibold text-sm">
                                            {user.name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-800 dark:text-gray-200">{user.name}</p>
                                        <p className="text-xs text-gray-500">{getRoleLabel(user)} • {user.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => handleApprove(user._id, user.name)}
                                        className="btn-success text-sm py-2 px-4 flex items-center gap-1.5">
                                        <HiOutlineCheck className="w-4 h-4" /> Approve
                                    </button>
                                    <button onClick={() => handleReject(user._id, user.name)}
                                        className="btn-danger text-sm py-2 px-4 flex items-center gap-1.5">
                                        <HiOutlineXCircle className="w-4 h-4" /> Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* All Employees */}
            <div className="card">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                    All Employees ({approvedUsers.length})
                </h3>
                {approvedUsers.length === 0 ? (
                    <div className="text-center py-12">
                        <HiOutlineUsers className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-500 dark:text-gray-400">No employees found</p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Department</th>
                                    <th>Status</th>
                                    <th>Leave Balance</th>
                                    <th>Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {approvedUsers.map((user) => (
                                    <tr key={user._id}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 bg-gradient-to-br from-zenith-500 to-accent-violet rounded-full
                                                    flex items-center justify-center flex-shrink-0">
                                                    <span className="text-white text-xs font-semibold">
                                                        {user.name.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800 dark:text-gray-200">{user.name}</p>
                                                    <p className="text-xs text-gray-500">{getRoleLabel(user)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{user.department}</td>
                                        <td><span className="badge-approved">Active</span></td>
                                        <td>
                                            <div className="flex gap-2 text-xs">
                                                <span className="bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 px-2 py-0.5 rounded">S:{user.leaveBalance?.sick ?? 0}</span>
                                                <span className="bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded">C:{user.leaveBalance?.casual ?? 0}</span>
                                                <span className="bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded">E:{user.leaveBalance?.earned ?? 0}</span>
                                            </div>
                                        </td>
                                        <td className="text-xs">{formatDate(user.createdAt)}</td>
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

export default ManagerUsers;
