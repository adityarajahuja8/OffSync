import { useState, useEffect } from 'react';
import { useToast } from '../components/Toast';
import LoadingSkeleton from '../components/LoadingSkeleton';
import api from '../utils/api';
import { HiOutlineSearch, HiOutlineTrash, HiOutlineCheck } from 'react-icons/hi';

const ManageUsers = () => {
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
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        try {
            await api.put(`/users/${userId}/role`, { role: newRole });
            toast.success(`Role updated to ${newRole}`);
            setUsers(users.map((u) => (u._id === userId ? { ...u, role: newRole } : u)));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update role');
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

    const handleDelete = async (userId, name) => {
        if (!window.confirm(`Delete user "${name}" and all their records?`)) return;
        try {
            await api.delete(`/users/${userId}`);
            toast.success('User deleted');
            setUsers(users.filter((u) => u._id !== userId));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete user');
        }
    };

    const filtered = users.filter(
        (u) =>
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase()) ||
            u.department.toLowerCase().includes(search.toLowerCase())
    );

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    if (loading) return <LoadingSkeleton type="table" />;

    return (
        <div className="space-y-6 animate-slide-up">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">User Management</h1>
                    <p className="text-gray-500 text-sm mt-1">{users.length} total users</p>
                </div>
                <div className="relative w-full sm:w-72">
                    <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input type="text" placeholder="Search users..."
                        value={search} onChange={(e) => setSearch(e.target.value)}
                        className="input-field pl-10 py-2 text-sm" />
                </div>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Department</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Leave Balance</th>
                            <th>Joined</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((user) => (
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
                                            <p className="text-xs text-gray-500">{user.department} {user.role.charAt(0).toUpperCase() + user.role.slice(1)} • {user.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td>{user.department}</td>
                                <td>
                                    <select
                                        value={user.role}
                                        onChange={(e) => handleRoleChange(user._id, e.target.value)}
                                        className="bg-gray-50 dark:bg-navy-800 border border-gray-200 dark:border-surface-border rounded-lg px-3 py-1.5 text-sm
                                                   text-gray-700 dark:text-gray-200 focus:outline-none focus:border-zenith-500 cursor-pointer"
                                    >
                                        <option value="employee">Employee</option>
                                        <option value="manager">Manager</option>
                                    </select>
                                </td>
                                <td>
                                    {user.isApproved ? (
                                        <span className="badge-approved">Approved</span>
                                    ) : (
                                        <span className="badge-pending">Pending</span>
                                    )}
                                </td>
                                <td>
                                    <div className="flex gap-2 text-xs">
                                        <span className="bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 px-2 py-0.5 rounded">S:{user.leaveBalance?.sick ?? 0}</span>
                                        <span className="bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded">C:{user.leaveBalance?.casual ?? 0}</span>
                                        <span className="bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded">E:{user.leaveBalance?.earned ?? 0}</span>
                                    </div>
                                </td>
                                <td className="text-xs">{formatDate(user.createdAt)}</td>
                                <td>
                                    <div className="flex items-center gap-1">
                                        {!user.isApproved && (
                                            <button onClick={() => handleApprove(user._id, user.name)}
                                                className="p-2 rounded-lg text-gray-400 hover:text-emerald-500 hover:bg-emerald-500/10 transition-all"
                                                title="Approve">
                                                <HiOutlineCheck className="w-4 h-4" />
                                            </button>
                                        )}
                                        <button onClick={() => handleDelete(user._id, user.name)}
                                            className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-500/10 transition-all"
                                            title="Delete">
                                            <HiOutlineTrash className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageUsers;
